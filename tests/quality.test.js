import test from 'node:test';
import assert from 'node:assert/strict';
import {create,solve,tap,boost,status} from '../src/engine.js';
import {LEVELS,dailyLevel,getLevel} from '../src/levels.js';
import {targetFor,starsFor} from '../src/progression.js';
import {writeSave,readSave,BACKUP_KEY} from '../src/save-protection.js';
import {readFileSync,existsSync} from 'node:fs';

test('all campaign targets, sample generated routes and a daily admit a three-star run',()=>{
 const routes=[...LEVELS,...[31,40,55,70,90,131].map(getLevel),dailyLevel('2026-12-20')];
 for(const l of routes){
  const par=targetFor(l);
  const path=solve(l,100000,par).path;
  assert.ok(path,'Missing route '+l.id);
  const outcome=path.reduce(tap,create(l));
  assert.equal(status(outcome),'win');
  assert.equal(starsFor(outcome,par),3);
  assert.equal(starsFor({...outcome,mismatches:par+1},par),2);
  assert.equal(starsFor({...outcome,used:1},par),1);
 }
});
test('level 4 needs two stored crates to earn the third star',()=>{
 assert.equal(solve(getLevel(4),100000,1).path,null);
 assert.equal(targetFor(getLevel(4)),2);
});
test('Smart Sort skips lanes that already lead with a match',()=>{
 const s=create({lanes:['RR','GB','Y'],docks:[[['R',2],['G',1]],[['B',1]],[['Y',1]]]});
 assert.equal(boost(s,'sort').lanes[1].join(''),'BG');
 assert.equal(s.lanes[1].join(''),'GB');
});
test('every move updates the primary save without decoding backups per tap',()=>{
 let reads=0,fail=false;
 const data=new Map(),storage={
  getItem(k){if(k===BACKUP_KEY)reads++;return data.get(k)},
  setItem(k,v){if(fail&&k===BACKUP_KEY)throw Error('quota');data.set(k,v)}
 };
 const save={version:1,coins:40,highest:4,completed:{1:{perfect:true}},run:{id:4,state:create(getLevel(4)),history:[]}};
 for(const [n,i] of solve(getLevel(4)).path.entries()){
  save.run.history.push(save.run.state);
  save.run.state=tap(save.run.state,i);
  assert.ok(writeSave(storage,save,{now:100+n}));
  assert.deepEqual(readSave(storage).save.run,save.run);
 }
 assert.equal(reads,1);
 fail=true;
 assert.equal(writeSave(storage,save,{force:true}),false);
 assert.deepEqual(readSave(storage).save,save);
});
test('all current module, stylesheet and offline cache URLs match',()=>{
 const worker=readFileSync('sw.js','utf8');
 for(const [,asset] of worker.matchAll(/'\.\/([^']+)'/g))assert.ok(existsSync(asset.split('?')[0]),asset);
 for(const file of ['index.html','src/app.js','src/levels.js','src/progression.js','src/save-protection.js']){
  for(const [,url] of readFileSync(file,'utf8').matchAll(/['"](?:\.\/)?([\w./-]+\.(?:js|css)\?v=[\d.]+)['"]/g)){
   if(url==='sw.js?v='+JSON.parse(readFileSync('package.json','utf8')).version)continue;
   assert.ok(worker.includes('./'+(file.startsWith('src/')?'src/':'')+url),url);
  }
 }
});

test('VANZA icons match launcher sizes and are available offline',()=>{
 const html=readFileSync('index.html','utf8'),worker=readFileSync('sw.js','utf8');
 const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
 const apple=html.match(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/)[1];
 assert.equal(manifest.id,'./');
 assert.equal(manifest.scope,'./');
 assert.equal(manifest.display,'standalone');
 assert.equal(manifest.name,'Chroma Depot');
 assert.equal(manifest.short_name,manifest.name);
 assert.ok(html.includes('<title>Chroma Depot</title>'));
 assert.ok(html.includes('name="apple-mobile-web-app-title" content="Chroma Depot"'));
 assert.ok(html.includes('name="application-name" content="Chroma Depot"'));
 assert.ok(html.includes('CHROMA<span class="brand-accent"> DEPOT</span>'));
 assert.ok(html.includes('src="'+apple+'"'));
 assert.equal(apple.split('?')[0],'icons/chroma-depot-180.png');
 const favicon=html.match(/rel="icon" href="([^"]+)"/)[1];
 assert.equal(manifest.start_url,'./');
 assert.ok(manifest.icons.some(i=>i.purpose==='maskable'&&i.sizes==='512x512'));
 const version=JSON.parse(readFileSync('package.json','utf8')).version;
 for(const {src,sizes} of [...manifest.icons,{src:apple,sizes:'180x180'},{src:favicon,sizes:'64x64'}]){
  assert.ok(src.endsWith('?v='+version));
  assert.ok(worker.includes('./'+src));
  const png=readFileSync(src.split('?')[0]);
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes);
 }
 assert.ok(html.includes('href="manifest.webmanifest?v='+version+'"'));
 assert.ok(worker.includes('./manifest.webmanifest?v='+version));
 assert.equal(readFileSync('apple-touch-icon.png').compare(readFileSync(apple.split('?')[0])),0);
});
