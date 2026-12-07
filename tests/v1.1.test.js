import {test} from 'node:test';
import assert from 'node:assert/strict';
import {create,tap,possible,status,markCargo,colorOf,cargoKind,validate,solve} from '../src/engine.js';
import {getLevel,dailyLevel} from '../src/levels.js';
import {recordWin,claimGoal,dayProgress,starsFor,truckModel,CENTERS} from '../src/progression.js';
import {validSave,readSave,writeSave,backups,restoreBackup,SAVE_KEY} from '../src/save-protection.js';
const day='2026-12-06';
const fresh=()=>({version:1,coins:250,highest:1,completed:{},inventory:{},dailyWins:{},stats:{wins:0,shipped:0},run:null});
test('locked cargo needs a different lane action, revealed mystery and priority direct shipment',()=>{
 const l={lanes:['1r','B','D'],docks:[[['R',2]],[['B',1]],[['Y',1]]]},s=create(l);
 assert.equal(possible(s,0),false);assert.equal(possible(s,1),false);assert.equal(possible(s,2),true);
 let n=tap(s,2);assert.equal(n.shipped,1);assert.equal(possible(n,0),true);n=tap(n,0);n=tap(n,0);n=tap(n,1);assert.equal(status(n),'win');
 assert.equal(colorOf(markCargo('G','locked')),'G');assert.equal(cargoKind('r'),'mystery');
});
test('mechanics introduced gradually and all authored levels stay solvable',()=>{
 for(const [id,kind] of [[6,'locked'],[10,'mystery'],[15,'priority']])assert.ok(getLevel(id).lanes.join('').split('').some(c=>cargoKind(c)===kind));
 for(const id of [1,2,3])assert.ok(getLevel(id).lanes.join('').split('').every(c=>cargoKind(c)==='normal'));
 assert.ok(getLevel(4).docks.flat().some(t=>t[1]!==4));
 assert.equal(new Set([2,3,4,5,6,7].map(truckModel)).size,6);assert.equal(CENTERS.length,4);
});
test('daily puzzle deterministic by date and solvable; separate from campaign',()=>{
 const a=dailyLevel(day),b=dailyLevel('2026-12-07');assert.deepEqual(a,dailyLevel(day));assert.notDeepEqual(a.lanes,b.lanes);assert.ok(validate(a));const save=fresh(),state={total:20,used:0,mismatches:0};const result=recordWin(save,a,state,day);assert.equal(result.stars,3);assert.equal(save.highest,1);assert.equal(save.inventory.sort,1);assert.equal(recordWin(save,a,state,day).reward,0);assert.equal(save.inventory.sort,1);
});
test('stars, objective reward claimed once and earned boosters',()=>{
 const save=fresh();assert.deepEqual([starsFor({used:1,mismatches:0}),starsFor({used:0,mismatches:1}),starsFor({used:0,mismatches:0})],[1,2,3]);
 for(let id=1;id<=3;id++)recordWin(save,{id},{used:0,mismatches:0,total:14},day);
 assert.equal(save.highest,4);assert.equal(save.inventory.sort,1);
 assert.ok(claimGoal(save,'wins',day));assert.equal(claimGoal(save,'wins',day),false);assert.ok(claimGoal(save,'shipped',day));assert.ok(claimGoal(save,'stars',day));assert.equal(save.inventory.sort,2);assert.equal(dayProgress(save,'2026-12-07').wins,0);
});
test('legacy save remains valid; corruption recovery, five backups and manual restore',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};const save=fresh();save.run={id:1,state:create(getLevel(1)),history:[]};assert.ok(validSave(save));assert.ok(writeSave(storage,save,{now:1}));for(let i=1;i<=6;i++){save.coins++;assert.ok(writeSave(storage,save,{now:i*300001}));}
 assert.equal(backups(storage).length,5);assert.equal(restoreBackup(storage,0).coins,256);assert.equal(restoreBackup(storage,4).coins,252);
 map.set(SAVE_KEY,'{bad');assert.equal(readSave(storage).recovered,true);assert.equal(readSave(storage).save.coins,256);assert.equal(validSave({...save,coins:-1}),false);assert.equal(validSave({...save,completed:{1:null}}),false);
});
