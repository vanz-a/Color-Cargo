import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dispatchCycles,cycleDuration} from '../src/dispatch-animation.js';
import {dockArt} from '../src/vehicle-art.js';
import {create,tap,boost,solve,status} from '../src/engine.js';
import {getLevel} from '../src/levels.js';

test('ordinary loading does not trigger an exchange',()=>{
 const previous=create({lanes:['RR','',''],docks:[[['R',2]],[],[]]});
 assert.deepEqual(dispatchCycles(previous,tap(previous,0)),[[],[],[]]);
});
test('buffer cascade animates every actual departure and retains real incoming cargo',()=>{
 const previous=create({lanes:['R','B','G'],docks:[[['R',1],['B',1],['G',2]],[],[]]});
 let state=tap(previous,1);state=tap(state,2);
 const after=tap(state,0);
 assert.deepEqual(dispatchCycles(state,after),[[
 {outgoing:{color:'R',capacity:1,left:0},incoming:{color:'B',capacity:1,left:0}},
 {outgoing:{color:'B',capacity:1,left:0},incoming:{color:'G',capacity:2,left:1}}
 ],[],[]]);
 assert.equal(state.docks[0][0].left,1);
});
test('express booster departure, final truck and undo do not invent trucks',()=>{
 const previous=create({lanes:['RR','',''],docks:[[['R',1],['R',1]],[],[]]});
 const after=boost(previous,'express');
 assert.equal(dispatchCycles(previous,after)[0][0].incoming.left,1);
 assert.deepEqual(dispatchCycles(after,previous),[[],[],[]]);
 const final=tap(after,0);
 assert.equal(status(final),'win');
 assert.equal(dispatchCycles(after,final)[0][0].incoming,null);
});
test('animated scene contains separate truck groups, cargo cover, shutter and distinct paint IDs',()=>{
 const svg=dockArt({capacity:2,left:0},'#ff7768',0,{
 outgoing:{capacity:2,left:0},outColor:'#ff7768',
 incoming:{capacity:4,left:3},inColor:'#4baaf8'});
 for(const item of ['dispatch-scene','departing','arriving','cargo-cover','bay-shutter','vehicleClip','dock0outpaint','dock0inpaint'])assert.ok(svg.includes(item),item);
 assert.equal((svg.match(/fill="#d9ac66"/g)||[]).length,3);
 const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 assert.doesNotMatch(dockArt(null,'#ffffff',0,{outgoing:{capacity:1,left:0},outColor:'#ff7768',incoming:null}),/class="dock-vehicle arriving"/);
});
test('all 30 solved routes produce one visual departure per truck and no rule changes',()=>{
 for(let id=1;id<=30;id++){
  const level=getLevel(id),path=solve(level).path;
  let state=create(level),departures=0;
  for(const lane of path){const next=tap(state,lane);departures+=dispatchCycles(state,next).flat().length;state=next;}
  assert.equal(status(state),'win');
  assert.equal(departures,level.docks.flat().length);
 }
 assert.equal(cycleDuration(1),1600);assert.equal(cycleDuration(2),1600);assert.equal(cycleDuration(4),800);
});
