import {COLORS,colorOf} from './engine.js?v=1.2.0';
export const SAVE_KEY='color-cargo-v1',BACKUP_KEY=SAVE_KEY+'-backups';
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
function validState(s){
 return s&&Array.isArray(s.lanes)&&s.lanes.length===3&&s.lanes.every(l=>Array.isArray(l)&&l.every(c=>typeof c==='string'&&c.length===1&&COLORS[colorOf(c)]))&&
 Array.isArray(s.docks)&&s.docks.length===3&&s.docks.every(d=>Array.isArray(d)&&d.every(t=>COLORS[t.color]&&integer(t.capacity,1)&&integer(t.left,1)&&t.left<=t.capacity))&&
 Array.isArray(s.buffer)&&s.buffer.every(c=>COLORS[c])&&integer(s.limit,1)&&s.limit<=8&&s.buffer.length<=s.limit&&
 integer(s.total,1)&&integer(s.shipped)&&integer(s.moves)&&integer(s.used)&&integer(s.mismatches)&&
 s.lanes.flat().length+s.buffer.length+s.shipped===s.total&&s.docks.flat().reduce((a,t)=>a+t.left,0)+s.shipped===s.total;
}
const validRun=r=>r==null||integer(r.id,1)&&(!r.daily||/^\d{4}-\d{2}-\d{2}$/.test(r.daily))&&validState(r.state)&&(!r.history||Array.isArray(r.history)&&r.history.every(validState));
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
const entries=x=>obj(x)&&Object.values(x).every(v=>obj(v)&&(v.stars==null||integer(v.stars,1)&&v.stars<=3)&&(v.perfect==null||typeof v.perfect==='boolean'));
export function validSave(s){return s?.version===1&&integer(s.coins)&&integer(s.highest,1)&&entries(s.completed)&&validRun(s.run)&&validRun(s.campaignRun)&&
 (s.dailyWins==null||entries(s.dailyWins))&&(s.inventory==null||obj(s.inventory)&&Object.values(s.inventory).every(x=>integer(x)))&&
 (s.settings==null||obj(s.settings))&&(s.stats==null||obj(s.stats)&&Object.values(s.stats).every(x=>integer(x)))&&
 (s.events==null||Array.isArray(s.events))&&(s.objectives==null||obj(s.objectives)&&date(s.objectives.day)&&['wins','shipped','stars'].every(k=>integer(s.objectives[k]))&&obj(s.objectives.claimed))&&
 (s.adDay==null||date(s.adDay))&&(s.company==null||typeof s.company==='string')&&(s.paint==null||typeof s.paint==='string')&&(s.logo==null||typeof s.logo==='string');}
function parse(raw){try{return JSON.parse(raw)}catch{return null}}
export function backups(storage){try{const a=parse(storage.getItem(BACKUP_KEY));return Array.isArray(a)?a.filter(x=>integer(x.at)&&validSave(x.save)).slice(0,5):[];}catch{return []}}
export function readSave(storage){try{const s=parse(storage.getItem(SAVE_KEY));if(validSave(s))return {save:s,recovered:false};}catch{}const backup=backups(storage)[0];return {save:backup?.save||null,recovered:!!backup};}
const lastBackup=new WeakMap();
export function writeSave(storage,save,{force=false,now=Date.now()}={}){
 if(!validSave(save))return false;try{
 storage.setItem(SAVE_KEY,JSON.stringify(save));
 const last=lastBackup.get(storage);
 if(!force&&now>=last&&now-last<300000)return true;
 const existing=backups(storage);
 if(force||!existing.length||now<existing[0].at||now-existing[0].at>=300000){
  try{storage.setItem(BACKUP_KEY,JSON.stringify([{at:now,save},...existing].slice(0,5)));lastBackup.set(storage,now);}catch{return !force}
 }else lastBackup.set(storage,existing[0].at);return true;}catch{return false}
}
export function restoreBackup(storage,index){const b=backups(storage)[index];return b?JSON.parse(JSON.stringify(b.save)):null;}
