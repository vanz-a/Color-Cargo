import test from 'node:test';
import assert from 'node:assert/strict';
import {create,solve,tap} from '../src/engine.js';
import {LEVELS,getLevel,dailyLevel} from '../src/levels.js';
import {recordWin} from '../src/progression.js';
import {SAVE_KEY,BACKUP_KEY,readSave,validSave,saveStatus,backups,writeSave} from '../src/save-protection.js';

const fresh=()=>({
 version:1,coins:250,highest:1,completed:{},dailyWins:{},inventory:{},events:[],
 stats:{attempts:1,wins:0,shipped:0,boosters:0},settings:{dark:true,sound:false},
 run:{id:1,state:create(getLevel(1)),history:[]}
});
function device(){
 const data=new Map();
 return {
  data,
  getItem(key){if(this.denyRead===key)throw Error('denied');return data.get(key)??null;},
  setItem(key,value){
   if(this.denyWrite===key)throw Error('quota');
   if(this.ignoreWrite!==key)data.set(key,value);
  }
 };
}
function move(run,i){
 run.history.push(run.state);
 run.state=tap(run.state,i);
}

test('a failed move can be exported, retried and reloaded with the exact history',()=>{
 const storage=device(),s=fresh();
 assert.equal(SAVE_KEY,'color-cargo-v1');
 assert.equal(BACKUP_KEY,'color-cargo-v1-backups');
 assert.equal(saveStatus(storage,s),'saved');
 const before=storage.getItem(SAVE_KEY);
 move(s.run,0);
 storage.denyWrite=SAVE_KEY;
 assert.equal(saveStatus(storage,s),'unsaved');
 assert.equal(storage.getItem(SAVE_KEY),before);
 const exported=JSON.parse(JSON.stringify(s));
 assert.equal(validSave(exported),true);
 assert.equal(exported.run.state.moves,1);
 storage.denyWrite=null;
 storage.ignoreWrite=SAVE_KEY;
 assert.equal(saveStatus(storage,s),'unsaved');
 storage.ignoreWrite=null;
 assert.equal(saveStatus(storage,s),'saved');
 assert.deepEqual(readSave(storage).save,exported);
});
test('a backup failure is distinct from a primary failure and can be retried',()=>{
 const storage=device(),s=fresh();
 storage.denyWrite=BACKUP_KEY;
 assert.equal(saveStatus(storage,s,{force:true}),'backup');
 assert.deepEqual(readSave(storage).save,s);
 storage.denyWrite=null;
 assert.equal(saveStatus(storage,s,{force:true}),'saved');
 assert.deepEqual(backups(storage)[0].save,s);
});
test('unreadable primary is preserved until a confirmed restore, even with a usable backup',()=>{
 const storage=device(),s=fresh();
 assert.equal(writeSave(storage,s),true);
 storage.data.set(SAVE_KEY,'{broken');
 storage.data.set(BACKUP_KEY,JSON.stringify([null,{at:1,save:s}]));
 const result=readSave(storage);
 assert.equal(result.recovered,true);
 assert.deepEqual(result.save,s);
 assert.equal(saveStatus(storage,fresh(),{force:true}),'protected');
 assert.equal(storage.getItem(SAVE_KEY),'{broken');
 assert.equal(saveStatus(storage,result.save,{force:true,replace:true}),'saved');
 assert.deepEqual(readSave(storage).save,s);
});
test('a damaged or unavailable archive cannot be silently replaced on a fresh launch',()=>{
 const storage=device();
 storage.data.set(BACKUP_KEY,'{bad');
 assert.equal(readSave(storage).save,null);
 assert.equal(saveStatus(storage,fresh()),'protected');
 assert.equal(storage.getItem(SAVE_KEY),null);
 assert.equal(storage.getItem(BACKUP_KEY),'{bad');
 storage.data.delete(BACKUP_KEY);
 storage.denyRead=BACKUP_KEY;
 assert.equal(readSave(storage).save,null);
 assert.equal(saveStatus(storage,fresh()),'protected');
 storage.denyRead=null;
 assert.equal(saveStatus(storage,fresh()),'saved');
});
test('a denied first read or a competing tab cannot overwrite existing progress on retry',()=>{
 const storage=device(),initial=fresh();
 move(initial.run,0);
 const raw=JSON.stringify(initial);
 storage.data.set(SAVE_KEY,raw);
 storage.denyRead=SAVE_KEY;
 assert.equal(readSave(storage).save,null);
 assert.equal(saveStatus(storage,fresh()),'unsaved');
 storage.denyRead=null;
 assert.equal(saveStatus(storage,fresh()),'changed');
 assert.equal(storage.getItem(SAVE_KEY),raw);
 const local=readSave(storage).save;
 const elsewhere=JSON.stringify({...initial,coins:325});
 storage.data.set(SAVE_KEY,elsewhere);
 assert.equal(saveStatus(storage,local,{force:true}),'changed');
 assert.equal(storage.getItem(SAVE_KEY),elsewhere);
});
test('malformed imports cannot write over a valid save or throw during validation',()=>{
 const storage=device(),s=fresh();
 assert.equal(writeSave(storage,s),true);
 const before=storage.getItem(SAVE_KEY);
 for(const damage of [
  s=>s.run.state.docks[0][0]=null,
  s=>s.run.state.docks[0][0].color='constructor',
  s=>s.run.state.docks[0][0].capacity=1e9,
  s=>s.run.state.lanes[0][0]='B',
  s=>s.run.state.lastLane=3,
  s=>s.run.awarded=true,
  s=>s.run.history=[null],
  s=>s.run.daily='2026-02-30',
  s=>s.highest=Number.MAX_SAFE_INTEGER,
  s=>s.settings.motion='yes',
  s=>s.company={},
  s=>s.paint='unknown',
  s=>s.vehicle=6,
  s=>s.completed={1:{stars:4}}
 ]){
  const malformed=fresh();
  damage(malformed);
  assert.equal(validSave(malformed),false,String(damage));
  assert.equal(writeSave(storage,malformed,{replace:true}),false);
  assert.equal(storage.getItem(SAVE_KEY),before);
 }
});
test('all authored routes, a generated route and daily play still round-trip with a win',()=>{
 const day='2026-12-25',s=fresh();
 for(const level of [...LEVELS,getLevel(31),dailyLevel(day)]){
  if(level.daily)s.campaignRun=s.run;
  s.run={id:level.id,daily:level.daily,state:create(level),history:[]};
  for(const i of solve(level).path){
   move(s.run,i);
   assert.equal(validSave(s),true,'valid move on '+level.id);
  }
  recordWin(s,level,s.run.state,day);
  s.run.awarded=true;
  s.run.history=s.run.history.slice(-50);
  assert.equal(validSave(JSON.parse(JSON.stringify(s))),true);
 }
 const storage=device();
 assert.equal(saveStatus(storage,s),'saved');
 assert.deepEqual(readSave(storage).save,JSON.parse(JSON.stringify(s)));
});

test('manual backups verify that a storage provider actually kept the new copy',()=>{
 const storage=device(),s=fresh();
 assert.equal(saveStatus(storage,s,{now:1}),'saved');
 storage.ignoreWrite=BACKUP_KEY;
 move(s.run,0);
 assert.equal(saveStatus(storage,s,{now:2,force:true}),'backup');
 assert.deepEqual(readSave(storage).save,s);
 assert.equal(backups(storage)[0].save.run.state.moves,0);
 storage.ignoreWrite=null;
 assert.equal(saveStatus(storage,s,{now:3,force:true}),'saved');
 assert.deepEqual(backups(storage)[0].save,s);
});
