import {COLORS,colorOf} from './engine.js?v=1.3.0';
export const SAVE_KEY='color-cargo-v1',BACKUP_KEY=SAVE_KEY+'-backups';
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&
 Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const color=c=>typeof c==='string'&&Object.prototype.hasOwnProperty.call(COLORS,c);
function validState(s){
 if(!obj(s)||!integer(s.total,1)||!integer(s.shipped)||!integer(s.moves)||
    !integer(s.used)||!integer(s.mismatches)||!integer(s.limit,1)||s.limit>8||
    (s.lastLane!=null&&(!integer(s.lastLane)||s.lastLane>2))||
    !Array.isArray(s.buffer)||s.buffer.length>s.limit||!s.buffer.every(color)||
    !Array.isArray(s.lanes)||s.lanes.length!==3||!Array.isArray(s.docks)||s.docks.length!==3)return false;
 // Exact color counts also protect the renderer and solver from broken imports.
 const counts={};
 let total=s.shipped;
 for(const lane of [...s.lanes,s.buffer]){
  if(!Array.isArray(lane))return false;
  total+=lane.length;
  for(const c of lane){
   if(typeof c!=='string'||c.length!==1||!color(colorOf(c)))return false;
   const key=colorOf(c);
   counts[key]=(counts[key]||0)+1;
  }
 }
 if(total!==s.total)return false;
 for(const queue of s.docks){
  if(!Array.isArray(queue))return false;
  for(const t of queue){
   if(!obj(t)||!color(t.color)||!integer(t.capacity,1)||t.capacity>7||
      !integer(t.left,1)||t.left>t.capacity||!(counts[t.color]>=t.left))return false;
   counts[t.color]-=t.left;
  }
 }
 return Object.values(counts).every(n=>n===0);
}
const validRun=r=>r==null||obj(r)&&integer(r.id,1)&&(r.daily==null||date(r.daily))&&validState(r.state)&&
 (r.awarded==null||typeof r.awarded==='boolean'&&(!r.awarded||r.state.total===r.state.shipped))&&
 (r.history==null||Array.isArray(r.history)&&r.history.every(s=>validState(s)&&s.total===r.state.total));
const entries=(x,key)=>obj(x)&&Object.entries(x).every(([k,v])=>key(k)&&obj(v)&&
 (v.stars==null||integer(v.stars,1)&&v.stars<=3)&&(v.perfect==null||typeof v.perfect==='boolean'));
const counters=x=>x==null||obj(x)&&Object.values(x).every(v=>integer(v));
export function validSave(s){
 return obj(s)&&s.version===1&&integer(s.coins)&&integer(s.highest,1)&&
  entries(s.completed,k=>/^[1-9]\d*$/.test(k))&&
  // The route map renders up to highest. Do not allocate an unbounded map for a corrupt counter.
  (s.highest<=10000||s.highest<=Object.keys(s.completed).length+1)&&
  validRun(s.run)&&validRun(s.campaignRun)&&(s.dailyWins==null||entries(s.dailyWins,date))&&
  counters(s.inventory)&&counters(s.stats)&&(s.events==null||Array.isArray(s.events))&&
  (s.settings==null||obj(s.settings)&&['sound','haptic','motion','dark'].every(k=>s.settings[k]==null||typeof s.settings[k]==='boolean'))&&
  (s.objectives==null||obj(s.objectives)&&date(s.objectives.day)&&['wins','shipped','stars'].every(k=>integer(s.objectives[k]))&&
   obj(s.objectives.claimed)&&Object.values(s.objectives.claimed).every(x=>typeof x==='boolean'))&&
  (s.adDay==null||date(s.adDay))&&(s.company==null||typeof s.company==='string')&&
  (s.paint==null||typeof s.paint==='string'&&/^#[0-9a-f]{6}$/i.test(s.paint))&&(s.logo==null||typeof s.logo==='string')&&
  (s.vehicle==null||integer(s.vehicle)&&s.vehicle<=5)&&(s.center==null||integer(s.center)&&s.center<=3);
}
function parse(raw){try{return JSON.parse(raw)}catch{return null}}
function inspectBackups(storage){
 try{
  const raw=storage.getItem(BACKUP_KEY),list=raw==null?[]:parse(raw);
  if(Array.isArray(list)){
   const items=list.filter(x=>obj(x)&&integer(x.at)&&x.at<=8640000000000000&&validSave(x.save)).slice(0,5);
   return {items,unreadable:!!list.length&&!items.length};
  }
 }catch{}
 return {items:[],unreadable:true};
}
export function backups(storage){return inspectBackups(storage).items;}
// Keep the last observed raw value in memory. A second tab or an inaccessible
// first read must never turn an empty session into a destructive autosave.
const observed=new WeakMap(),lastBackup=new WeakMap();
export function readSave(storage){
 let raw;
 try{
  raw=storage.getItem(SAVE_KEY)??null;
  const s=parse(raw);
  if(validSave(s)){
   observed.set(storage,raw);
   return {save:s,recovered:false};
  }
 }catch{}
 const {items,unreadable}=inspectBackups(storage);
 const backup=items[0];
 if(storage&&raw!==undefined){
  if(raw===null&&unreadable)observed.delete(storage);
  else observed.set(storage,raw===null?null:undefined);
 }
 return {save:backup?.save||null,recovered:!!backup};
}
// An explicit, confirmed restore/reset may replace unreadable data. Retrying
// or forcing a backup is never permission to discard an existing save.
export function saveStatus(storage,save,{force=false,replace=false,now=Date.now()}={}){
 try{
  if(!validSave(save))return 'unsaved';
  const current=storage.getItem(SAVE_KEY)??null;
  let archive;
  if(!replace){
   if(observed.has(storage)){
    if(observed.get(storage)===undefined)return 'protected';
    if(current!==observed.get(storage))return 'changed';
   }else{
    if(current!==null)return validSave(parse(current))?'changed':'protected';
    archive=inspectBackups(storage);
    if(archive.unreadable||archive.items.length)return 'protected';
   }
  }
  const raw=JSON.stringify(save);
  storage.setItem(SAVE_KEY,raw);
  // Some storage providers silently ignore a write. Keep the previous value
  // as the retry baseline until the new primary can actually be read.
  if(storage.getItem(SAVE_KEY)!==raw)return 'unsaved';
  observed.set(storage,raw);
  const last=lastBackup.get(storage);
  if(!force&&now>=last&&now-last<300000)return 'saved';
  archive??=inspectBackups(storage);
  if(archive.unreadable&&!replace)return 'backup';
  const existing=archive.items;
  if(force||!existing.length||now<existing[0].at||now-existing[0].at>=300000){
   try{
    const copy=JSON.stringify([{at:now,save},...existing].slice(0,5));
    storage.setItem(BACKUP_KEY,copy);
    if(force&&storage.getItem(BACKUP_KEY)!==copy)return 'backup';
    lastBackup.set(storage,now);
   }catch{return 'backup';}
  }else lastBackup.set(storage,existing[0].at);
  return 'saved';
 }catch{return 'unsaved';}
}
export function writeSave(storage,save,options={}){
 const result=saveStatus(storage,save,options);
 return result==='saved'||(!options.force&&result==='backup');
}
export function restoreBackup(storage,index){const b=backups(storage)[index];return b?JSON.parse(JSON.stringify(b.save)):null;}
