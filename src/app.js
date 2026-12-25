import {art,mark,coin,heading,lock} from './graphics.js?v=1.3.0';
import {icon} from './terminal.js?v=1.3.0';
import {COLORS,create,solve,copy,tap,status,possible,matching,boost,colorOf,cargoKind} from './engine.js?v=1.3.0';
import {getLevel,dailyLevel} from './levels.js?v=1.3.0';
import {migrateSettings,resolveTheme,THEMES} from './appearance.js?v=1.3.0';
import {vehicleArt,dockArt} from './vehicle-art.js?v=1.3.0';
import {dispatchCycles,cycleDuration} from './dispatch-animation.js?v=1.3.0';
import {MODELS,truckModel,CENTERS,GOALS,localDay,dayProgress,claimGoal,targetFor,recordWin,grantBooster} from './progression.js?v=1.3.0';
import {BACKUP_KEY,validSave,readSave,saveStatus,backups} from './save-protection.js?v=1.3.0';
const $=id=>document.getElementById(id), main=$('main'), modal=$('modal'), modalContent=$('modalContent');
const vehicles=[['Delivery Mini',0,28],['Pickup',5,36],['Cargo Van',10,47],['Box Truck',15,57],['Heavy Truck',20,68],['Semi Trailer',30,82]];
const tools=[['undo','↶','Undo',75,'Reverse your last cargo action.'],['storage','⊞','Storage',150,'Add one buffer slot (up to eight).'],['reorganize','⇄','Reorder',125,'Bring currently matching cargo to the front of each lane.'],['express','»','Express',200,'Ship a matching crate from anywhere in a lane.'],['sort','✦','Smart Sort',50,'Bring one matching crate to the front.']];
const fresh=()=>({version:1,coins:250,highest:1,completed:{},company:'Chroma Depot',logo:'◆',paint:'#f8c64f',vehicle:0,expanded:false,center:0,inventory:{},dailyWins:{},objectives:null,adDay:null,campaignRun:null,settings:{sound:true,haptic:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,theme:'system'},stats:{attempts:0,wins:0,shipped:0,boosters:0},events:[],run:null});
let recovered=false,saveIssue='',backupPending=false,visibleBackups=[];
const saveWarning=document.createElement('section');
saveWarning.id='saveWarning';
saveWarning.setAttribute('aria-label','Save problem');
saveWarning.innerHTML='<div role="alert"><strong></strong><span></span></div><button type="button" data-save="retry">Retry save</button><button type="button" data-save="export" aria-label="Export full save">Export</button>';
const saveMessages={
 unsaved:['Progress not saved','Check storage. Export before closing.'],
 backup:['Backup failed','Progress saved on this device.'],
 changed:['Save changed elsewhere','Export before reloading.'],
 protected:['Local save protected','Export before restoring in Settings.']
};
function saveDescription(){
 return saveIssue?saveMessages[saveIssue].join('. '):'Autosaves after every move. Five rotating backups, one every 5 minutes.';
}
function showSaveStatus(){
 if($('saveStatus'))$('saveStatus').textContent=saveDescription();
 if(!saveIssue){saveWarning.remove();return;}
 if(saveWarning.dataset.issue!==saveIssue){
  saveWarning.dataset.issue=saveIssue;
  const [title,message]=saveMessages[saveIssue];
  saveWarning.querySelector('strong').textContent=title;
  saveWarning.querySelector('span').textContent=message;
 }
 // A native modal makes all controls outside it inert, even with a higher z-index.
 if(modal.open){
  if(saveWarning.parentNode!==modal)modal.prepend(saveWarning);
 }else if(saveWarning.parentNode!==main.parentNode)main.before(saveWarning);
}
function listBackups(){
 try{visibleBackups=backups(localStorage);}catch{visibleBackups=[];}
 return visibleBackups;
}
saveWarning.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 e.stopPropagation();
 if(b.dataset.save==='export'){downloadSave();return;}
 persist();
 if(saveIssue){
  const note=saveWarning.querySelector('span');
  note.textContent=saveIssue==='unsaved'?'Still unsaved. Export before closing.':saveIssue==='backup'?'Still unavailable. Progress saved.':saveMessages[saveIssue][1];
 }else if(view==='settings'&&!modal.open)renderSettings();
});
function migrate(s){const f=fresh();if(!s)return f;const completed=Object.fromEntries(Object.entries(s.completed||{}).map(([id,p])=>[id,{...p,stars:p.stars||(p.perfect?3:1)}]));
 return {...f,...s,company:s.company==='Color Cargo'?f.company:(s.company??f.company),completed,center:Math.max(0,Math.min(3,Number.isInteger(s.center)?s.center:s.expanded?1:0)),inventory:{...f.inventory,...s.inventory},dailyWins:{...s.dailyWins},settings:{...f.settings,...migrateSettings(s.settings??{})},events:s.events??[],stats:{...f.stats,...s.stats}};}
function load(){let storage;try{storage=localStorage;}catch{return fresh();}const r=readSave(storage);recovered=r.recovered;return migrate(r.save);}
const currentLevel=r=>r?.daily?dailyLevel(r.daily):getLevel(r?.id||save.highest);
let save=load(),view='play',level=currentLevel(save.run),state,history=[],paused=false,toastTimer,audio;
function persist(force=false,replace=false){
 const previous=saveIssue;
 backupPending=backupPending||force;
 try{
  const status=saveStatus(localStorage,save,{force:backupPending,replace});
  saveIssue=status==='saved'?'':status;
 }catch{saveIssue='unsaved';}
 if(!saveIssue)backupPending=false;
 else if(saveIssue==='backup')backupPending=true;
 $('coins').textContent=save.coins.toLocaleString();
 if(previous!==saveIssue){
  showSaveStatus();
  if(!saveIssue)toast(previous==='backup'?'Backup saved':'Progress saved');
 }
}
function event(name,data={}){save.events.push({name,level:level.id,...data,at:Date.now()});if(save.events.length>200)save.events.shift();}
function storeRun(){save.run={id:level.id,...(level.daily?{daily:level.daily}:{}),state,history:history.slice(-50)};persist();}
function start(id,day=null){level=day?dailyLevel(day):getLevel(id);state=create(level);history=[];paused=false;save.stats.attempts++;event('level_start',{daily:!!level.daily});storeRun();}
function resume(run){level=currentLevel(run);if(run?.state){save.run=run;state=run.state;history=run.history||[];paused=false;}else start(save.highest);}
function enterDaily(){if(level.daily===localDay()&&status(state)==='play'){navigate('play');return;}if(!level.daily)save.campaignRun=save.run;start(1,localDay());navigate('play');}
function leaveDaily(){const campaign=save.campaignRun;save.campaignRun=null;resume(campaign);persist();navigate('play');}
if(save.run?.state){state=save.run.state;history=save.run.history||[];}else start(level.id);
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
const noiseBuffers=new Map();
function sound(kind='cargo'){
 if(save.settings.haptic&&navigator.vibrate)navigator.vibrate(kind===true?[30,40,40]:12);
 if(!save.settings.sound)return;try{
 audio ||= new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
 const t=audio.currentTime;
 function tone(type,f,end,time,duration,volume){const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,time);o.frequency.exponentialRampToValueAtTime(end,time+duration);g.gain.setValueAtTime(volume,time);g.gain.exponentialRampToValueAtTime(.001,time+duration);o.connect(g);g.connect(audio.destination);o.start(time);o.stop(time+duration+.01);}
 function noise(time,duration,frequency,volume){let buffer=noiseBuffers.get(duration);if(!buffer){buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);noiseBuffers.set(duration,buffer);}const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();n.buffer=buffer;filter.type='lowpass';filter.frequency.value=frequency;g.gain.value=volume;n.connect(filter);filter.connect(g);g.connect(audio.destination);n.start(time);}
 if(kind===true){[330,440,550].forEach((f,i)=>tone('sine',f,f,t+i*.1,.2,.055));}
 else if(kind==='dispatch'){noise(t,.38,850,.045);noise(t+.38,.75,260,.03);tone('triangle',85,125,t+.22,.65,.045);tone('sawtooth',65,42,t+.62,.55,.022);tone('triangle',160,110,t,.26,.035);}
 else {noise(t,.10,650,.06);tone('triangle',140,63,t,.12,.075);tone('sine',375,175,t+.02,.09,.025);}
 }catch{}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function cargo(c,cl='',attrs=''){
 const kind=cargoKind(c),front=cl.includes('front'),code=colorOf(c),[name,color]=COLORS[code],hidden=kind==='mystery'&&!front;
 const label=hidden?'Mystery':name+(kind==='normal'?'':kind==='mystery'?' revealed':kind==='locked'?' locked':' priority');
 const tag=front?'button':'span',badge=kind==='locked'?lock:kind==='priority'?'!':'';
 const info=front?`aria-label="Dispatch ${label} cargo" ${attrs}`:`role="img" title="${label}" aria-label="${label} cargo"`;
 return `<${tag} class="cargo ${cl} kind-${kind} pic-${hidden?'unknown':code}" style="--cargo:${hidden?'#778991':color}" ${info}>${hidden?'?':mark(code)}${badge?`<small class="cargo-tag">${badge}</small>`:''}</${tag}>`;
}
function swatch(c){if(!c)return '';return `<span class="swatch" style="--cargo:${COLORS[c][1]}" title="${COLORS[c][0]}">${mark(c)}</span>`;}
document.querySelectorAll('.nav button').forEach(b=>b.firstChild.innerHTML=art('nav',b.dataset.view));
$('settingsQuick').innerHTML=art('nav','settings');
// A tap on the wordmark must not reload an unsaved game.
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();navigate('play');});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function dock(queue,i){
 const job=exchanges.get(i),cycle=job?.cycles[job.round];
 if(cycle){
  const t=cycle.outgoing,[name,color]=COLORS[t.color],next=cycle.incoming;
  return `<div class="dock dock-dispatch" style="--cargo:${color};--dispatch-duration:${job.duration}ms" aria-label="Dock ${i+1}, ${name} truck dispatching"><div class="dock-label">DOCK 0${i+1}<span class="dock-indicator"></span></div>${dockArt(t,color,i,{...cycle,outColor:color,inColor:next?COLORS[next.color][1]:null})}<div class="dock-info"><span class="dock-name">${mark(t.color)} ${name}</span><strong class="dock-count">${t.capacity}/${t.capacity}</strong></div><div class="truck-model">${truckModel(t.capacity)}</div><div class="next-truck">${next?`Incoming ${swatch(next.color)}`:'Departing'}</div></div>`;
 }
 const t=queue[0],label='DOCK 0'+(i+1);
 if(!t)return `<div class="dock"><div class="dock-label">${label}</div>${dockArt(null,'#9baeb8',i)}<div class="dock-name">Clear</div><div class="next-truck">All shipped</div></div>`;
 const [name,color]=COLORS[t.color];
 return `<div class="dock" style="--cargo:${color}" aria-label="Dock ${i+1}, ${name}, ${t.left} cargo needed"><div class="dock-label">${label}<span class="dock-indicator"></span></div>${dockArt(t,color,i)}<div class="dock-info"><span class="dock-name">${mark(t.color)} ${name}</span><strong class="dock-count">${t.capacity-t.left}/${t.capacity}</strong></div><div class="truck-model">${truckModel(t.capacity)}</div><div class="next-truck">${queue[1]?`Next ${swatch(queue[1].color)} ${queue[1].left}`:'Last truck'}</div></div>`;
}
const deviceTheme=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){
 const theme=resolveTheme(save.settings.theme,deviceTheme.matches);
 document.documentElement.classList.toggle('dark',theme==='dark');
 document.documentElement.style.colorScheme=theme;
 document.querySelector('meta[name="theme-color"]').content='#06132b';
}
if(deviceTheme.addEventListener)deviceTheme.addEventListener('change',applyTheme);
else deviceTheme.addListener(applyTheme);
function render(){cancelEffects();applyTheme();main.dataset.view=view;document.documentElement.classList.toggle('reduce',!save.settings.motion);document.documentElement.classList.toggle('paused',paused||view!=='play'||status(state)!=='play');document.querySelectorAll('.nav button').forEach(b=>{b.classList.toggle('selected',b.dataset.view===view);b.setAttribute('aria-current',b.dataset.view===view?'page':'false');});$('coins').textContent=save.coins.toLocaleString();if(view==='play')renderPlay();else if(view==='levels')renderLevels();else if(view==='company')renderCompany();else if(view==='fleet')renderFleet();else if(view==='shop')renderShop();else renderSettings();}
const playIcon=(action,label,id=action)=>`<button class="icon-btn" data-action="${action}" aria-label="${label}" title="${label}">${icon(id)}</button>`;
function controls(){
 const p=dayProgress(save),ready=GOALS.filter(g=>!p.claimed[g.key]&&p[g.key]>=g.target);
 return `<button class="daily-link" data-action="levels">${icon('daily')} <span>${ready.length?ready.length+(ready.length===1?' reward ready':' rewards ready'):save.dailyWins[p.day]?'Daily complete':'Daily puzzle'}</span> ›</button>`;
}
function boosters(){
 return `<div class="boosters">${tools.map(([id,,label,cost,description])=>`<button class="boost" data-boost="${id}" title="${description}" aria-label="${label}, ${save.inventory[id]?'one owned booster':cost+' coins'}" ${paused||status(state)==='win'||(!save.inventory[id]&&save.coins<cost)||(id==='undo'&&!history.length)||(id==='storage'&&state.limit>=8)?'disabled':''}><span class="symbol">${art('power',id)}</span>${label}<small>${save.inventory[id]?'× '+save.inventory[id]+' free':coin+' '+cost}</small></button>`).join('')}</div>`;
}
function renderPlay(){
 main.innerHTML=`<div class="play-layout">
  <div class="play-heading"><div class="heading-copy">
   <p class="eyebrow">${level.daily?'DAILY · '+level.daily:'DISPATCH '+String(level.id).padStart(2,'0')}${level.challenge?' · HARD':''}</p>
   <h1>${level.daily?'Daily dispatch':level.name}</h1></div>
   <div class="progress-row"><div class="progress" role="progressbar" aria-label="Cargo shipped" aria-valuemax="${state.total}"><i></i></div><b></b></div>
  </div>
  <section class="yard depot-${save.center}" aria-label="Cargo terminal">
   <div class="docks">${state.docks.map(dock).join('')}</div>
   <div class="belt-head"><span>CONVEYOR</span><strong></strong></div>
   <div class="belt">${state.lanes.map((_,i)=>`<div class="lane" aria-label="Lane ${i+1}"></div>`).join('')}</div>
  </section>
  <aside class="play-tools">
   <div class="buffer-header"><h2>HOLDING BUFFER</h2><b></b></div>
   <div class="buffer"></div>
   <div class="advice"><p class="guidance" aria-live="polite"></p><button data-action="hint" aria-label="Hint">${icon('hint')}Hint</button></div>
   <div class="par"></div>
   <div class="toolbox"><h2 class="tools-title">TOOLKIT</h2>${boosters()}</div>
   <div class="transport"><div class="heading-actions">${playIcon('retry','Retry')}${playIcon('pause',paused?'Resume':'Pause',paused?'resume':'pause')}</div><div class="quick"></div></div>
   <div class="side-daily">${controls()}</div>
  </aside></div>`;
 updateBoard();
}
function updateBoard(before){
 const q=s=>main.querySelector(s),st=status(state),full=state.buffer.length===state.limit;
 const urgent=state.lanes.some(l=>l[0]&&cargoKind(l[0])==='priority'&&matching(state,l[0])!==-1);
 const locked=state.lanes.some((l,i)=>l[0]&&cargoKind(l[0])==='locked'&&!possible(state,i));
 const msg=st==='win'?'All cargo shipped!':st==='fail'?'No moves left. Retry for free or use a tool.':paused?'Paused. Press play to continue.':urgent?'Send the priority crate marked ! first.':full?'Buffer full. Send a matching crate.':locked?'Send from another lane to unlock the crate.':!level.daily&&level.id<=3?tutorialText():state.lanes.some(l=>l[1]&&cargoKind(l[1])==='mystery')?'Mystery crates reveal their color at the front.':state.buffer.length?'Stored crates load when their truck arrives.':'Tap a front crate. Unmatched colors go to the buffer.';
 document.documentElement.classList.toggle('paused',paused||st!=='play');
 q('.progress').setAttribute('aria-valuenow',state.shipped);
 q('.progress i').style.width=state.shipped/state.total*100+'%';
 q('.progress-row b').textContent=state.shipped+' / '+state.total+' shipped';
 q('.yard').dataset.status=paused?'paused':st;
 q('.belt-head strong').textContent=paused?'Ⅱ PAUSED':st==='win'?'✓ COMPLETE':st==='fail'?'JAMMED':'● LIVE';
 q('[data-action=pause]').disabled=st!=='play';
 main.querySelectorAll('.lane').forEach((row,i)=>{
  const l=state.lanes[i],disabled=paused||st!=='play'||!possible(state,i);
  row.classList.remove('suggested');
  row.classList.toggle('no-cargo',!l.length);
  row.dataset.number=i+1;
  if(!before||l.join('')!==before.lanes[i].join('')){
   const focused=row.contains(document.activeElement);
   row.innerHTML=l.length?cargo(l[0],'front',`data-lane="${i}"`)+l.slice(1,6).map(c=>cargo(c,'queued')).join('')+`<span class="lane-end">${l.length>6?'+'+(l.length-6):''}</span>`:'<span>Lane clear</span>';
   if(before&&l.length<before.lanes[i].length&&save.settings.motion&&!reducedMotion.matches){
    row.querySelectorAll('.queued').forEach(node=>node.animate?.([{transform:'translateX(45%)',opacity:.55},{transform:'none',opacity:.93}],{duration:145,easing:'ease-out'}));
   }
   if(focused&&l.length&&!disabled)row.firstChild.focus({preventScroll:true});
  }
  if(l.length){
   row.firstChild.disabled=disabled;
   const code=l[0],target=matching(state,code);
   const reason=paused?'paused':st!=='play'?'finished':urgent&&cargoKind(code)!=='priority'?'priority first':cargoKind(code)==='locked'&&disabled?'locked':disabled?'buffer full':target<0?'to buffer':'to dock '+(target+1);
   row.firstChild.setAttribute('aria-label',`Lane ${i+1}, ${COLORS[colorOf(code)][0]} ${cargoKind(code)==='priority'?'priority ':''}crate, ${reason}`);
   row.firstChild.classList.toggle('blocked',disabled);
   row.firstChild.classList.toggle('direct',!disabled&&matching(state,l[0])>=0);
  }
 });
 const buffer=q('.buffer');
 delete q('.buffer-header b').dataset.loaded;
 q('.buffer-header b').textContent=state.buffer.length+' / '+state.limit;
 buffer.classList.toggle('full',full);
 if(!before||before.limit!==state.limit||before.buffer.join('')!==state.buffer.join('')){
  buffer.style.setProperty('--slots',state.limit);
  buffer.innerHTML=Array.from({length:state.limit},(_,i)=>`<div class="slot">${state.buffer[i]?cargo(state.buffer[i]):'·'}</div>`).join('');
 }
 const advice=q('.guidance');
 advice.classList.toggle('warn',full||st==='fail');
 if(advice.textContent!==msg)advice.textContent=msg;
 q('[data-action=hint]').disabled=paused||st!=='play';
 const target=targetFor(level);
 q('.par').innerHTML=`<span>${state.used?'★☆☆':state.mismatches>target?'★★☆':'★★★'}</span> ${state.used?'Boosters used · 1 star':state.mismatches>target?'Over target · 2 stars':`${target?'Storage uses '+state.mismatches+' / '+target:'No storage'} · No boosters`}`;
 if(before&&(!before.moves||before.used!==state.used||st!=='play'))q('.boosters').outerHTML=boosters();
 q('.quick').innerHTML=st==='win'?`<button class="primary" data-action="next">${level.daily?'Return to campaign':'Next dispatch'} ›</button>`:
 `<button class="secondary open-tools" data-action="tools" ${paused?'disabled':''}>${icon('tools')} Tools</button>${level.daily?'<button class="secondary" data-action="leave-daily">Campaign</button>':controls()}`;
}
function hint(){
 if(paused||status(state)!=='play')return;
 const {path}=solve(state,1800,state.used?Infinity:targetFor(level));
 const fallback=path?null:solve(state,1800);
 const i=(path||fallback?.path)?.[0];
 const text=main.querySelector('.guidance');
 if(i===undefined){
  text.textContent=fallback.visited>1800?'No quick hint found. Try another lane.':'No winning path left. Retry for free or use a tool.';
  return;
 }
 const c=state.lanes[i][0],d=matching(state,c);
 main.querySelectorAll('.lane')[i].classList.add('suggested');
 text.textContent=`Lane ${i+1} · ${d<0?'Store':'Send'} ${COLORS[colorOf(c)][0]}${d<0?' for a later truck.':' to dock '+(d+1)+'.'}`;
 event('hint',{moves:state.moves});
}
function tutorialText(){
 if(level.id===1)return state.moves===0?'Tap a glowing crate on the left to load its truck.':state.shipped<4?'Fill all four spaces to send a truck.':'Clear the remaining lanes to finish.';
 if(level.id===2)return 'Look ahead. Match the symbol on the next crate.';
 return 'Fill the first truck to bring in the next one.';
}
function goalsPanel(){const p=dayProgress(save);return `<div class="panel daily-panel"><p class="eyebrow">TODAY · ${p.day}</p><h2>Daily objectives</h2>${GOALS.map(g=>`<div class="goal"><div><strong>${g.label}</strong><small>${Math.min(p[g.key],g.target)}/${g.target} · +${g.coins} coins${g.booster?' + Smart Sort':''}</small><progress max="${g.target}" value="${Math.min(p[g.key],g.target)}"></progress></div><button class="secondary" data-goal="${g.key}" ${p.claimed[g.key]||p[g.key]<g.target?'disabled':''}>${p.claimed[g.key]?'Claimed':'Claim'}</button></div>`).join('')}<button class="primary" data-action="daily">${save.dailyWins[p.day]?'Replay daily puzzle':'Play daily puzzle'} ›</button></div>`;}
function renderLevels(){const top=Math.max(30,save.highest+5);main.innerHTML=`${heading('levels',Object.keys(save.completed).length+(Object.keys(save.completed).length===1?' ROUTE CLEARED':' ROUTES CLEARED'),`Your routes`)}<p class="page-intro">Every fifth route is a challenge. Clear all 30 to unlock endless routes. Replays are free.</p>${goalsPanel()}<div class="level-grid" aria-label="Campaign routes">${Array.from({length:Math.min(top,Math.max(35,Math.ceil(save.highest/10)*10))},(_,i)=>{const id=i+1,done=save.completed[id];return `<button class="level-tile ${done?'done':''} ${id===save.highest?'current':''} ${id%5===0?'challenge':''}" data-level="${id}" ${id>save.highest?'disabled':''}>${id}<small>${done?'★'.repeat(done.stars||1):id>save.highest?lock+'<span class="sr">Locked</span>':id%5===0?'★ HARD':'PLAY'}</small></button>`}).join('')}</div><div class="actions"><button class="secondary" data-action="back">Back to dispatch</button></div>`;}
function renderCompany(){const n=Object.keys(save.completed).length;main.innerHTML=`${heading('company','COMPANY · STAGE '+(save.center+1)+' / 4',`${esc(save.logo)} ${esc(save.company)}`)}<p class="page-intro">Personalize your fleet and upgrade your loading yard.</p><div class="stat-grid"><div><b>${n}</b><small>Routes cleared</small></div><div><b>${save.stats.shipped}</b><small>Crates shipped</small></div><div><b>${vehicles.filter(v=>v[1]<=save.highest-1).length}</b><small>Fleet unlocked</small></div></div><div class="panel" style="margin-top:15px"><h2>Company identity</h2><div class="field"><label for="companyName">Company name</label><input id="companyName" maxlength="28" value="${esc(save.company)}"></div><div class="field"><label for="companyLogo">Company emblem</label><select id="companyLogo">${['◆','★','▲','●','■','✦'].map(l=>`<option ${l===save.logo?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label for="companyPaint">Fleet color</label><input type="color" id="companyPaint" value="${esc(save.paint)}"></div><button class="primary" data-action="company-save">Save identity</button></div><div class="panel"><h2>Distribution center</h2><div class="depot-preview depot-${save.center}"><div class="depot-roof"></div><div class="depot-building">${Array.from({length:3+save.center},(_,i)=>`<i>${i+1}</i>`).join('')}</div><p>${CENTERS[save.center].name}</p></div><p>Facility stage ${save.center+1}/4 · cosmetic upgrades never change puzzle solvability.</p>${save.center<3?`<p>Next: ${CENTERS[save.center+1].name} · Clear ${CENTERS[save.center+1].routes} routes</p><button class="primary" data-action="expand" ${n<CENTERS[save.center+1].routes||save.coins<CENTERS[save.center+1].cost?'disabled':''}>Upgrade · ${coin} ${CENTERS[save.center+1].cost}</button>`:'<p>✓ Fully upgraded logistics terminal</p>'}</div>${goalsPanel()}`;}
function renderFleet(){main.innerHTML=`${heading('fleet',vehicles.filter(v=>v[1]<save.highest).length+' / 6 UNLOCKED',`Your fleet`)}<p class="page-intro">Choose your showcase truck and paint. Each puzzle sets its own truck sizes and colors.</p><div class="showroom"><div><p class="eyebrow">SHOWCASE</p><h2>${vehicles[save.vehicle]?.[0]||vehicles[0][0]}</h2><div class="field"><label for="fleetPaint">Paint</label><input type="color" id="fleetPaint" value="${esc(save.paint)}"></div></div>${vehicleArt(save.vehicle,save.paint,"showcase")}</div><div class="fleet-grid">${vehicles.map((v,i)=>{const unlocked=v[1]<=save.highest-1;return `<div class="fleet-item ${save.vehicle===i?'equipped':''}">${vehicleArt(i,unlocked?save.paint:'#9baeb8')}<h3>${v[0]}</h3><p>${i+2} cargo capacity · ${unlocked?'Unlocked':`Clear level ${v[1]}`}</p><button class="${save.vehicle===i?'primary':'secondary'}" data-vehicle="${i}" ${!unlocked||save.vehicle===i?'disabled':''}>${save.vehicle===i?'✓ Equipped':unlocked?'Equip':'Locked'}</button></div>`;}).join('')}</div>`;}
function renderShop(){main.innerHTML=`${heading('shop','BOOSTERS',`Cargo shop`)}<p class="page-intro">Earn coins by completing routes. Boosters are never required, and retries are always free.</p><div class="panel"><h2>Booster toolkit</h2>${tools.map(([id,sym,label,cost,description])=>`<div class="shop-row"><span>${art('power',id)}</span><div><strong>${label}</strong><small>${description}</small></div><div class="shop-price"><b>${save.inventory[id]||0} owned</b><button class="secondary" data-buy="${id}" ${save.coins<cost?'disabled':''}>Buy ${coin} ${cost}</button></div></div>`).join('')}<div class="actions"><button class="primary" data-action="back">Use in dispatch</button></div></div><div class="panel"><h2>Optional simulated rewards</h2><p>Watch a 4-second test ad for one free Smart Sort per day. No actual ads, purchases, tracking or forced interruptions.</p><button class="primary" data-action="reward-ad" ${save.adDay===localDay()?'disabled':''}>${save.adDay===localDay()?'Daily reward claimed':'Watch test ad · +1 Smart Sort'}</button></div>`;}
async function checkVersion(){
 const label=$('updateStatus'),button=main.querySelector('[data-action=update]');
 button.disabled=true;label.textContent='Checking…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const r=await fetch('./package.json',{cache:'no-store',signal:controller.signal});
  if(!r.ok)throw Error();
  const {name,version}=await r.json();
  if(name!=='chroma-depot'||!/^\d+\.\d+\.\d+$/.test(version))throw Error();
  if(version===document.querySelector('meta[name=game-version]').content){
   label.textContent='V'+version+' is up to date.';
  }else{
   persist();
   label.textContent='V'+version+' available. '+(saveIssue?'Export progress before updating.':'');
   if(!saveIssue){
    const reload=document.createElement('button');
    reload.className='primary';reload.dataset.action='reload';reload.textContent='Reload game';label.append(reload);
   }
  }
  if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
 }catch{label.textContent='Couldn’t check. Try again online.';}
 finally{clearTimeout(timer);button.disabled=false;}
}
function renderSettings(){main.innerHTML=`${heading('settings','CHROMA DEPOT · V1.3.0',`Settings`)}<p class="page-intro">Your progress is stored in this copy of the game. Safari and the Home Screen app can have separate saves.</p>
 <div class="update-line"><button class="secondary" data-action="update">Check for updates</button><span role="status" id="updateStatus"></span></div><div class="panel">${[['sound','Sound effects'],['haptic','Vibration (supported devices)'],['motion','Conveyor & truck animations']].map(([k,l])=>`<label class="setting">${l}<input type="checkbox" data-setting="${k}" ${save.settings[k]?'checked':''}></label>`).join('')}<label class="setting appearance-setting">Appearance <select id="themeSelect" data-theme aria-label="Appearance">${THEMES.map(theme=>`<option value="${theme}" ${save.settings.theme===theme?'selected':''}>${theme==='system'?'Match device':theme==='light'?'Light':'Dark'}</option>`).join('')}</select></label><p class="theme-note">Match device follows your phone or computer automatically, including scheduled day/night changes.</p></div><div class="panel"><h2>How to play</h2><p>Tap front crates on the three conveyor lanes. Matching trucks fill and depart. Other colors go into your finite holding buffer. When a matching truck arrives, buffered cargo loads automatically. Complete every truck to win. There’s no timer or life limit.</p><div class="guide-row">${cargo('1','queued')}<span>Locked · Move from another lane first.</span></div><div class="guide-row">${cargo('b','queued')}<span>Mystery · Reveals its color at the front.</span></div><div class="guide-row">${cargo('D','queued')}<span>Priority · Load it first when its truck is available.</span></div><p>Use Hint for free. Match the storage target without boosters for three stars.</p></div><div class="panel"><h2>Local diagnostics</h2><p>${save.stats.attempts} attempts · ${save.stats.wins} wins · ${save.stats.boosters} boosters used. No tracking data leaves this browser.</p><button class="secondary" data-action="export">Export local play stats</button></div><div class="panel"><h2>Save & recovery</h2><p id="saveStatus">${saveDescription()}</p><button class="primary" data-action="backup">Create backup now</button>${listBackups().map((b,i)=>`<div class="backup-row"><small>${new Date(b.at).toLocaleString()} · Level ${b.save.highest} · ${b.save.coins} coins</small><button class="secondary" data-recover="${i}">Restore</button></div>`).join('')}<h3>Transfer progress</h3><p>Before replacing a Home Screen icon, download the full save from the app with your progress. In the new copy, choose Import save and select your downloaded JSON file. Older saves also work. Confirm your level and coins before removing the old copy.</p><button class="secondary" data-action="export-save">Download full save</button><label class="setting">Import save <input type="file" id="importSave" accept=".json,application/json"></label></div><div class="panel"><h2>Reset progress</h2><p>This clears all progress on this browser and cannot be undone.</p><button class="secondary" data-action="reset">Reset game</button></div>`;}
function showModal(html){modalContent.innerHTML=html;if(!modal.open)modal.showModal();showSaveStatus();modal.classList.toggle('victory',html.includes('DISPATCH COMPLETE'));if(modal.classList.contains('victory'))sparkle(modalContent.querySelector('.medal'),'#ffbf35',16);}
function winGoal(){
 const p=dayProgress(save),left=GOALS.filter(g=>!p.claimed[g.key]);
 const g=left.find(g=>p[g.key]>=g.target)||left.sort((a,b)=>p[b.key]/b.target-p[a.key]/a.target)[0];
 if(!g)return '<p>All daily rewards collected</p>';
 return `<button data-action="levels" class="goal-link">${icon('daily')}${p[g.key]>=g.target?'Claim '+g.coins+' coins on Routes ›':g.label+' · '+p[g.key]+' / '+g.target+' ›'}</button>`;
}
function result(){const st=status(state);if(st==='play')return;if(st==='win'){if(save.run?.awarded)return;const {stars,reward,earned,first}=recordWin(save,level,state);event('level_win',{moves:state.moves,stars,reward,daily:!!level.daily,stored:state.mismatches});save.run.awarded=true;persist();sound(true);showModal(`<div class="medal">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p class="eyebrow">DISPATCH COMPLETE</p><h2>${stars===3?'Three-star delivery!':'Cargo delivered!'}</h2><p>${state.total} crates shipped · ${state.moves} moves<br><strong class="prize">${coin} +${reward} coins</strong>${earned?' · +1 '+tools.find(t=>t[0]===earned)[2]:''}${first?'':' · Replay'}</p>${winGoal()}<div class="modal-actions"><button class="primary" data-action="${level.daily?'leave-daily':'next'}">${level.daily?'Return to campaign':'Next dispatch ›'}</button><button class="secondary" data-action="levels">Route map</button></div>`);}else{event('level_fail',{moves:state.moves});persist();showModal(`<div class="medal">${art('power','undo')}</div><p class="eyebrow">NO MOVES LEFT</p><h2>Try another route</h2><p>Try a different lane order, or use a tool to continue.</p><div class="modal-actions"><button class="primary" data-action="retry">↻ Free retry</button><button class="secondary" data-action="dismiss">Back to board</button></div>`);}}
// One independent animation per dock. A new load for that dock skips
// the remaining transition. Other trucks and conveyors keep moving.
const exchanges=new Map(), flights=new Set();
function drawDock(i){
 main.querySelectorAll('.dock')[i].outerHTML=dock(state.docks[i],i);
}
function cancelEffects(){
 for(const job of exchanges.values())clearTimeout(job.timer);
 exchanges.clear();
 for(const a of flights)a.cancel();
 flights.clear();
}
function animateDispatch(before){
 const cycles=dispatchCycles(before,state);
 updateBoard(before);
 for(const [i,queue] of state.docks.entries()){
  if(queue.length===before.docks[i].length&&queue[0]?.left===before.docks[i][0]?.left)continue;
  clearTimeout(exchanges.get(i)?.timer);
  exchanges.delete(i);
  if(!cycles[i].length||!save.settings.motion||reducedMotion.matches){drawDock(i);continue;}
  const job={cycles:cycles[i],round:0,duration:cycleDuration(cycles[i].length)};
  exchanges.set(i,job);
  function advance(){
   drawDock(i);
   job.timer=setTimeout(()=>{
    if(++job.round<job.cycles.length)advance();
    else{
     exchanges.delete(i);drawDock(i);
     if(!exchanges.size&&status(state)==='win')result();
    }
   },job.duration+15);
  }
  advance();
 }
 if(exchanges.size&&cycles.some(a=>a.length))sound('dispatch');
 if(status(state)!=='win'||!exchanges.size)result();
}
function settle(){
 cancelEffects();
 if(view==='play'&&status(state)==='win'&&!save.run.awarded)result();
}
function motionChanged(){if(reducedMotion.matches){settle();render();}}
if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',motionChanged);else reducedMotion.addListener(motionChanged);
function sparkle(target,color,count=7){
 if(!target?.animate||!save.settings.motion||reducedMotion.matches)return;
 for(let j=0;j<count;j++){
  const spark=document.createElement('i'),a=Math.PI*2*j/count;
  spark.className='spark';
  spark.style.background=color;
  target.append(spark);
  const r=26+(j%3)*8;
  const animation=spark.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(.3)`}],{duration:340,delay:100});
  animation.onfinish=animation.oncancel=()=>spark.remove();
 }
}
function move(i){
 if(paused||view!=='play')return;
 const n=tap(state,i);
 if(!n)return;
 const before=state,c=state.lanes[i][0],d=matching(state,c);
 const source=main.querySelector(`[data-lane="${i}"]`);
 const target=d<0?main.querySelectorAll('.slot')[state.buffer.length]:main.querySelectorAll('.dock-art')[d];
 flyCargo(c,source,target);
 history.push(before);state=n;
 storeRun();sound();animateDispatch(before);
 const landing=d<0?main.querySelectorAll('.slot')[before.buffer.length]:main.querySelectorAll('.dock')[d];
 sparkle(landing,COLORS[colorOf(c)][1]);
 if(n.shipped>before.shipped+1){
  const count=n.shipped-before.shipped-1;
  const meter=main.querySelector('.buffer-header b');
  meter.dataset.loaded=count;
 }
}
function flyCargo(c,source,target){
 if(!save.settings.motion||reducedMotion.matches||!source?.animate||!target)return;
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height*(target.matches('.slot')?.5:.7)-a.top-a.height/2;
 const node=document.createElement('span'),code=colorOf(c),color=COLORS[code][1];
 node.className='flying-cargo pic-'+code;node.innerHTML=mark(code);
 node.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;--cargo:${color}`;
 document.body.append(node);
 const a1=node.animate([{transform:'none'},{transform:`translate(${dx*.5}px,${dy*.5-26}px) scale(.86) rotate(8deg)`},{transform:`translate(${dx}px,${dy}px) scale(.38)`,opacity:.45}],{duration:205,easing:'cubic-bezier(.28,.55,.4,1)'});
 flights.add(a1);
 a1.onfinish=a1.oncancel=()=>{flights.delete(a1);node.remove();};
}
function useBooster(id){if(paused||status(state)==='win')return;const before=state;const tool=tools.find(t=>t[0]===id);if(!tool||(!save.inventory[id]&&save.coins<tool[3]))return;let next;if(id==='undo'){if(!history.length)return;next=history.pop();next.used=state.used+1;}else{next=boost(state,id);if(!next){toast('No useful move for this booster right now. No coins spent.');return;}history.push(copy(state));}if(save.inventory[id]>0)save.inventory[id]--;else save.coins-=tool[3];save.stats.boosters++;event('booster',{id});state=next;storeRun();sound();animateDispatch(before);}
function navigate(v){$('toast').classList.remove('show');settle();view=v;paused=false;if(modal.open)modal.close();render();main.scrollTop=0;main.focus({preventScroll:true});}
function action(a){if(exchanges.size&&status(state)==='win')settle();if(a==='claim-ad'){if(adReady&&save.adDay!==localDay()){save.adDay=localDay();grantBooster(save,'sort');persist();if(modal.open)modal.close();render();toast('Free Smart Sort added!');}adReady=false;return;}if(modal.open)modal.close();switch(a){case 'hint':hint();break;case 'update':checkVersion();break;case 'reload':persist();if(saveIssue)showSaveStatus();else location.reload();break;
case 'tools':showModal(`<h2>Toolkit</h2><p>Using a booster limits this run to one star.</p>${boosters()}<div class="actions"><button class="secondary" data-action="dismiss">Back</button></div>`);break;case 'daily':enterDaily();break;case 'leave-daily':leaveDaily();break;case 'retry':event('retry',{moves:state.moves,daily:!!level.daily});start(level.id,level.daily);navigate('play');break;case 'next':if(level.daily){leaveDaily();break;}start(Math.min(level.id+1,save.highest));navigate('play');break;case 'levels':navigate('levels');break;case 'back':navigate('play');break;case 'pause':paused=!paused;render();break;case 'dismiss':break;case 'company-save':save.company=$('companyName').value.trim()||'Chroma Depot';save.logo=$('companyLogo').value;save.paint=$('companyPaint').value;persist();render();toast(saveIssue&&saveIssue!=='backup'?'Company updated for this session':'Company identity saved');break;case 'expand':{const next=CENTERS[save.center+1];if(next&&Object.keys(save.completed).length>=next.routes&&save.coins>=next.cost){save.center++;save.expanded=true;save.coins-=next.cost;persist();render();toast('Distribution center upgraded!');}break;}case 'backup':persist(true);render();toast(saveIssue?'Backup unavailable':'Backup saved');break;case 'reward-ad':beginAd();break;case 'export-save':downloadSave();break;case 'restore-confirm':if(pendingRestore){applyRestore(pendingRestore);pendingRestore=null;}break;case 'reset':showModal(`<h2>Reset all progress?</h2><p>Your coins, routes, fleet and settings will be erased from this device.</p><div class="modal-actions"><button class="secondary" data-action="reset-confirm">Yes, reset</button><button class="primary" data-action="dismiss">Keep my progress</button></div>`);break;case 'reset-confirm':resetProgress();break;case 'export':{const blob=new Blob([JSON.stringify({stats:save.stats,events:save.events},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='chroma-depot-stats.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}}}
let adReady=false,adTimer,pendingRestore=null;
function beginAd(){
 if(save.adDay===localDay())return;clearTimeout(adTimer);adReady=false;
 showModal('<p class="eyebrow">OPTIONAL TEST AD</p><h2>Reward preview</h2><p>No real advertiser. Complete this short preview to earn one Smart Sort.</p><progress class="ad-progress" max="4" value="0"></progress><p id="adCountdown">4 seconds remaining</p><div class="modal-actions"><button class="primary" data-action="claim-ad" disabled>Claim free Smart Sort</button><button class="secondary" data-action="dismiss">Cancel · no reward</button></div>');
 const start=Date.now();function tick(){if(!modal.open||!$('adCountdown'))return;const remaining=Math.max(0,4-(Date.now()-start)/1000);$('adCountdown').textContent=remaining?Math.ceil(remaining)+' seconds remaining':'Preview complete — claim your reward';modalContent.querySelector('progress').value=4-remaining;
 if(remaining>0)adTimer=setTimeout(tick,100);else{adReady=true;modalContent.querySelector('[data-action="claim-ad"]').disabled=false;}}
 tick();
}
modal.addEventListener('close',()=>{showSaveStatus();clearTimeout(adTimer);adReady=false;});
function downloadSave(){const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='chroma-depot-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function confirmRestore(candidate){pendingRestore=candidate;showModal(`<h2>Restore saved progress?</h2><p>Level ${candidate.highest} · ${candidate.coins} coins. Restoring replaces this copy’s progress. Keep your downloaded file until you verify the transfer.</p><div class="modal-actions"><button class="primary" data-action="restore-confirm">Restore this save</button><button class="secondary" data-action="dismiss">Cancel</button></div>`);}
function resetProgress(){
 const blank=fresh();
 try{
  // Do not erase recovery copies when primary storage cannot be written.
  const check=saveStatus(localStorage,blank,{replace:true});
  if(check!=='saved'&&check!=='backup')throw Error();
 }catch{toast('Reset failed. Your progress was kept.');return;}
 try{localStorage.removeItem(BACKUP_KEY);}catch{toast('Could not remove old backups.');}
 save=blank;start(1);persist(true,true);navigate('play');
}
function applyRestore(candidate){
 if(!validSave(candidate)){toast('Invalid or incompatible save file');return;}
 // Preserve a valid previous save where possible. Only confirmed replacement
 // can override a protected copy or a competing tab's save.
 persist(true);
 save=migrate(candidate);resume(save.run);persist(true,true);navigate('play');
 toast(saveIssue&&saveIssue!=='backup'?'Restored for this session only. Keep your save file.':'Saved progress restored');
 if(status(state)==='win'&&!save.run.awarded)result();
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.lane!==undefined)move(Number(b.dataset.lane));else if(b.dataset.boost){modal.close();useBooster(b.dataset.boost);}else if(b.dataset.view)navigate(b.dataset.view);else if(b.dataset.buy){const item=tools.find(t=>t[0]===b.dataset.buy);if(item&&save.coins>=item[3]){save.coins-=item[3];grantBooster(save,item[0]);persist();render();toast(item[2]+' added to toolkit');}}else if(b.dataset.goal){if(claimGoal(save,b.dataset.goal)){persist();render();toast('Daily objective reward claimed!');}}else if(b.dataset.recover!==undefined){const candidate=visibleBackups[Number(b.dataset.recover)]?.save;if(candidate)confirmRestore(candidate);}else if(b.dataset.action)action(b.dataset.action);else if(b.dataset.level){if(level.daily&&save.campaignRun?.id===Number(b.dataset.level)){leaveDaily();return;}save.campaignRun=null;start(Number(b.dataset.level));navigate('play');}else if(b.dataset.vehicle!==undefined){const i=Number(b.dataset.vehicle);if(vehicles[i][1]<=save.highest-1){save.vehicle=i;persist();render();toast('Vehicle equipped!');}}else if(b.id==='settingsQuick')navigate('settings');});
document.addEventListener('change',async e=>{if(e.target.id==='fleetPaint'){save.paint=e.target.value;persist();render();return;}if(e.target.id==='importSave'){try{const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>2000000)throw Error();const candidate=JSON.parse(await file.text());if(!validSave(candidate))throw Error();confirmRestore(candidate);}catch{toast('Invalid or incompatible save file');}return;}if(e.target.matches('[data-theme]')&&THEMES.includes(e.target.value)){save.settings.theme=e.target.value;persist();applyTheme();return;}const k=e.target.dataset.setting;if(k){save.settings[k]=e.target.checked;persist();render();}});
render();persist();if(recovered)toast(saveIssue==='protected'?'Backup opened. Restore it in Settings to resume saving.':'Recovered your most recent valid backup.');if(status(state)==='win'&&!save.run.awarded)result();setInterval(()=>persist(),30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();});if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js?v=1.3.0',{updateViaCache:'none'}).catch(()=>{});
