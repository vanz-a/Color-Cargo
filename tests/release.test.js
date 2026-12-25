import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COLORS,create,tap,status,possible,cargoKind} from '../src/engine.js';
import {getLevel} from '../src/levels.js';
import {mark} from '../src/graphics.js';
const text=p=>readFileSync(p,'utf8');
test('six front-crate stamps are distinct and map to the six sprite cells',()=>{
 const stamps=Object.keys(COLORS).map(mark);
 assert.equal(new Set(stamps).size,6);
 for(const svg of stamps)assert.doesNotMatch(svg,/undefined|NaN/);
 const css=text('depot.css');
 for(const code of ['B','Y','G','P','O'])assert.ok(css.includes('.pic-'+code));
 assert.ok(css.includes('var(--tile,0 0)')); // Coral occupies the origin.
});
test('offline package includes both port scenes, all three atlases and the matching checklist',()=>{
 const sw=text('sw.js'),v=JSON.parse(text('package.json')).version;
 assert.ok(sw.includes("'./iphone-test.html'"));
 assert.ok(text('iphone-test.html').includes('chroma-depot:iphone-checklist:'+v));
 assert.ok(text('index.html').includes('name="game-version" content="'+v+'"'));
 const images=[...text('depot.css').matchAll(/url\("([^"]+\.webp\?v=[^"]+)"\)/g)].map(m=>m[1]);
 assert.equal(new Set(images).size,5);
 for(const url of images){
  assert.ok(url.endsWith('?v='+v));
  assert.ok(sw.includes("'./"+url+"'"));
  const bytes=readFileSync(url.split('?')[0]);
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
});
test('iPhone playtest examples reproduce buffer, lock, priority and mystery behavior',()=>{
 const run=(id,lanes)=>[...lanes].reduce((state,lane)=>tap(state,Number(lane)-1),create(getLevel(id)));
 assert.equal(run(4,'112211').shipped,6);
 const full=run(5,'1111333');
 assert.equal(full.buffer.length,5);
 assert.equal(possible(full,2),false);
 assert.equal(possible(full,0),true);
 assert.equal(status(run(10,'1112222')),'fail');
 const priority=run(16,'3311111');
 assert.equal(cargoKind(priority.lanes[0][0]),'priority');
 assert.deepEqual([0,1,2].filter(i=>possible(priority,i)),[0]);
 assert.equal(status(run(18,'11111')),'fail');
 const metro=run(27,'1222222223333');
 assert.equal(metro.shipped,11);
 assert.equal(metro.buffer.length,2);
});
