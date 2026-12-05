import {test} from 'node:test';
import assert from 'node:assert/strict';
import {migrateSettings,resolveTheme,THEMES} from '../src/appearance.js';
import {vehicleArt,dockArt} from '../src/vehicle-art.js';

test('legacy appearance migrates to follow device without losing other settings',()=>{
 assert.deepEqual(migrateSettings({dark:true,sound:false,haptic:true,motion:false}),{theme:'system',sound:false,haptic:true,motion:false});
 assert.deepEqual(migrateSettings({theme:'light',sound:false}),{theme:'light',sound:false});
 assert.equal(migrateSettings({theme:'invalid'}).theme,'system');
});
test('device theme changes are honored automatically and explicit override is respected',()=>{
 assert.deepEqual(THEMES,['system','light','dark']);
 assert.equal(resolveTheme('system',false),'light');
 assert.equal(resolveTheme('system',true),'dark');
 assert.equal(resolveTheme('light',true),'light');
 assert.equal(resolveTheme('dark',false),'dark');
});
test('six fleet models are distinct and paint is applied',()=>{
 const graphics=Array.from({length:6},(_,i)=>vehicleArt(i,'#ff0055'));
 assert.equal(new Set(graphics).size,6);
 for(const svg of graphics){assert.match(svg,/viewBox="0 0 220 132"/);assert.match(svg,/#ff0055/);assert.match(svg,/<circle/);assert.doesNotMatch(svg,/undefined|NaN/);}
 assert.doesNotMatch(vehicleArt(0,'<script>'),/<script>/);
});
test('loading bays display all cargo spaces and filled crates, including empty trucks',()=>{
 for(let count=1;count<=6;count++)for(let loaded=0;loaded<=count;loaded++){
  const svg=dockArt({capacity:count,left:count-loaded},'#f8c64f',1);
  assert.equal((svg.match(/fill="#d9ac66"/g)||[]).length,loaded);
  assert.equal((svg.match(/stroke-dasharray="2 2"/g)||[]).length,count-loaded);
  assert.doesNotMatch(svg,/undefined|NaN/);
 }
 assert.match(dockArt(null,'#9baeb8',2),/m50 86/);
});
