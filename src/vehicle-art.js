// Original vector fleet. All paint, reflections and dock scenes render offline.
// Keep identifiers local to one model, bay or dispatch participant.
const cleanColor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#9baeb8';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const ref=(id,key)=>`url(#${id}${key})`;
const gradient=(id,stops,axis='x2="0" y2="1"')=>
 `<linearGradient id="${id}" ${axis}>${stops.map(([offset,value])=>`<stop offset="${offset}" stop-color="${value}"/>`).join('')}</linearGradient>`;
const tint=(color,target,ratio)=>'#'+color.slice(1).match(/../g).map((c,i)=>{
 const src=parseInt(c,16),dst=parseInt(target.slice(1+2*i,3+2*i),16);
 return Math.round(src+(dst-src)*ratio).toString(16).padStart(2,'0');
}).join('');
function finishes(id,p){
 const light=tint(p,'#ffffff',.52),shade=tint(p,'#001338',.43),dark=tint(p,'#06162d',.7);
 return gradient(id+'paint',[[0,light],[.12,p],[.53,p],[.56,tint(p,'#ffffff',.14)],[.72,p],[1,shade]])+
  gradient(id+'rim',[[0,light],[.1,p],[.73,p],[1,shade]],'x2="1" y2="0"')+
  gradient(id+'face',[[0,p],[.48,shade],[1,dark]]);
}
const glass=id=>gradient(id+'glass',[[0,'#051932'],[.26,'#154e79'],[.69,'#1a99cd'],[1,'#8cffff']],'x1=".2" x2=".45" y2="1"');
const chrome=id=>gradient(id+'metal',[[0,'#f1feff'],[.38,'#a2c6df'],[.46,'#40648a'],[.85,'#244668'],[1,'#7cb5d7']]);

// Side views. A small parcel insignia ties the fleet to the app icon.
function parcel(x,y,size){
 return `<g transform="translate(${x} ${y}) scale(${size})" stroke-linejoin="round">
 <path d="M-28-7H-9V-3H-24ZM-24-1H-10V3H-20ZM-20 5H-9V9H-16Z" fill="#fff"/>
 <path d="M-12-7 0-14 12-7V7L0 14-12 7Z" fill="#00d9ff" stroke="#042243" stroke-width="3"/>
 <path d="M-11-6L0 0V13L-11 7Z" fill="#ffae12"/><path d="M11-6L0 0V13L11 7Z" fill="#ff5237"/>
 <path d="M-12-7 0-14 12-7V7L0 14-12 7ZM-12-7 0 0 12-7M0 0V14" stroke="#064369" stroke-width="2" fill="none"/>
 <path d="M-11-8 0-2 11-8M-10-9 0-14" stroke="#e5ffff" stroke-width="1.5" fill="none"/></g>`;
}
function tires(id,axles,r){
 return `<defs><g id="${id}wheel">
 <circle r="17.5" fill="#011128" stroke="#325373" stroke-width="1.5"/>
 <circle r="15.5" fill="url(#${id}rubber)" stroke="#000b1d" stroke-width="2"/>
 <circle r="11.5" stroke="#152a43" stroke-width="1.4" fill="none"/>
 <circle r="9.5" fill="url(#${id}metal)" stroke="#020f25" stroke-width="1.2"/>
 <circle r="6" fill="#092847"/><circle r="3.8" fill="url(#${id}metal)"/>
 <path d="M-7 0H-6M6 0H7M0-7V-6M0 6V7" stroke="#052947" stroke-linecap="round" stroke-width="2"/>
 <path d="M-11-9Q-4-17 6-13" fill="none" stroke="#779db6" stroke-width="1.3"/></g></defs>
 ${axles.map(x=>`<use href="#${id}wheel" transform="translate(${x} ${117-r}) scale(${r/17.5})"/>`).join('')}`;
}
const lightModels=[
 // Compact delivery runabout
 {
  name:'Delivery Mini',axles:[57,147],r:17,front:190,rear:29,
  shell:'M29 100V61Q29 40 49 40H109Q124 40 133 50L154 71 180 75Q190 77 190 89V100Z',
  cap:'M32 49Q35 38 50 38H119Q129 38 139 47L157 70H148L124 50Q119 46 109 46H37Z',
  side:'M82 49H109Q115 49 121 56L133 71H82Z',
  glass:'M123 49L132 51 151 71H140Z',mirror:129,handle:86,
  trim:`<path d="M36 54Q36 49 42 49H76V79H36ZM79 48V96M136 73V93" fill="none" stroke="#052246" stroke-opacity=".51" stroke-width="1.6"/>
  <path d="M38 51H74M33 81H78" stroke="#fff" opacity=".68"/>`,
  badge:[60,64,.8]
 },
 // Raised pickup with an open bed and sports bar
 {
  name:'Pickup',axles:[48,151],r:19,front:199,rear:13,
  shell:'M13 96V66H83L89 45Q91 39 98 39H129Q136 39 141 46L158 66 190 70 199 80V100H15Z',
  cap:'M85 47L90 38H129Q142 38 147 47L163 67H157L136 47 127 44H92Z',
  side:'M94 47H122L136 66H90Z',glass:'M129 47H135L154 66H144Z',mirror:134,handle:94,
  trim:`<path d="M57 68L77 47H88M69 68L83 51" stroke="url(#METAL)" stroke-width="5" fill="none"/>
  <path d="M13 68H83M84 68V93M142 68V94" stroke="#153350" stroke-width="2" fill="none"/>
  <rect x="73" y="98" width="55" height="6" rx="1" fill="url(#METAL)"/>
  <path d="M14 66H82M19 72H79" stroke="#fff" stroke-width="2" opacity=".8"/>`,
  badge:[113,83,.57]
 },
 // High-roof, single-body cargo van
 {
  name:'Cargo Van',axles:[47,153],r:16,front:201,rear:14,
  shell:'M14 101V45Q14 24 33 24H117Q135 24 142 37L167 69 191 74 201 86V101Z',
  cap:'M16 37Q18 23 35 23H128Q140 23 149 39L169 68H161L137 40Q131 32 117 32H26Z',
  side:'M105 41H126Q130 41 134 47L147 68H105Z',glass:'M137 41H144L163 68H154Z',mirror:144,handle:109,
  trim:`<path d="M22 37H97V81H22ZM101 39V96M151 70V85" stroke="#052246" stroke-opacity=".49" fill="none" stroke-width="1.7"/>
  <path d="M24 39H95M23 83H98" stroke="#fff" opacity=".7"/>
  <path d="M86 64H93" stroke="#103050" stroke-linecap="round" stroke-width="3"/>`,badge:[64,59,1.23]
 }
];
function lightVehicle(m,id){
 const paint=ref(id,'paint'),metal=ref(id,'metal'),x=m.front;
 return `<path d="${m.shell}" fill="${paint}" stroke="#061629" stroke-width="3"/>
 <path d="${m.cap}" fill="${ref(id,'rim')}" stroke="#d4ffff" stroke-opacity=".77" stroke-width="1.5"/>
 <path d="M${m.rear} 91H${x-14}V101H${m.rear+1}Z" fill="#021536" opacity=".45"/>
 <path d="M${x-43} 70L${x-8} 75Q${x} 77 ${x} 84V100H${x-20}V82Z" fill="${ref(id,'face')}"/>
 <path d="M${m.axles[0]+19} 92H${m.axles[1]-19}" stroke="#b3eeff" stroke-width="1.5" opacity=".67"/>
 <path d="M${x-48} 71L${x-8} 76 ${x-23} 80H${x-40}Z" fill="#fff" opacity=".43"/>
 <path d="M${m.rear-1} 75h6v12h-6Z" fill="#fb374b" stroke="#57182f" stroke-width="1.4"/>
 <path d="M${m.rear} 77h4" stroke="#ffdc9c" stroke-width="2"/>
 ${m.trim.replaceAll('METAL',id+'metal')}${parcel(...m.badge)}
 <path d="${m.side}${m.glass}" fill="${ref(id,'glass')}" stroke="#052442" stroke-width="3"/>
 <path d="M${m.handle+10} 49l-9 16h8l10-16Zm13 0-9 16h2l9-16Z" fill="#d0faff" opacity=".36"/>
 <path d="M${m.handle} 76h10" stroke="#102a45" stroke-width="3.8" stroke-linecap="round"/>
 <path d="M${m.handle} 74h9" stroke="#fff" stroke-width="1.5"/>
 <path d="M${m.mirror} 72l-6-9h11v9Z" fill="${metal}" stroke="#0c2438" stroke-width="2"/>
 <path d="M${x-18} 82h17v12h-17Z" fill="#031b31"/><path d="M${x-15} 85h13m-13 4h13" stroke="#56748c" stroke-width="1.7"/>
 <path d="M${x-32} 79h13l5 8h-11Z" fill="#fffde7" stroke="#15314b" stroke-width="1.3"/>
 <path d="M${x-31} 80h11" stroke="#fff6ac" stroke-width="3.5"/>
 <path d="M${x-21} 95h22v7h-22ZM${m.rear-1} 95h10v7h-10Z" fill="${metal}" stroke="#132641" stroke-width="1.4"/>`;
}
const haulers=[
 {name:'Box Truck',axles:[45,163],r:16,front:199,rear:15,box:119,top:19,cab:132,roof:42},
 {name:'Heavy Truck',axles:[33,66,168],r:16,front:207,rear:8,box:119,top:14,cab:130,roof:24},
 {name:'Semi Trailer',axles:[21,48,114,140,183],r:13,front:212,rear:4,box:127,top:12,cab:145,roof:30}
];
function freightVehicle(m,id){
 const {rear,box,top,cab,roof,front}=m;
 const w=box-rear,h=86-top,cw=front-cab,ch=102-roof;
 const metal=ref(id,'metal'),paint=ref(id,'paint'),face=ref(id,'face');
 return `<g transform="translate(${rear} ${top})">
 <rect width="${w}" height="${h}" rx="3" fill="${paint}" stroke="#010c23" stroke-width="3"/>
 <path d="M${w} 0l10 6V${h}h-10Z" fill="${face}" stroke="#041731" stroke-width="1.8"/>
 <path d="M3 3H${w-2}V${h-4}H3Z" stroke="${metal}" stroke-width="4" fill="none"/>
 <path d="M4 1H${w-3}M5 ${h-7}H${w-5}" stroke="#defcff" stroke-width="1.5"/>
 <path d="${repeat(9,i=>`M${11+i*10} 7V${h-8}`)}" fill="none" stroke="#0a2a4d" stroke-width="3" opacity=".13"/>
 <path d="M7 ${h-9}H${w-7}V${h*.4}L${w-26} ${h*.68}H7Z" fill="#032b4e" opacity=".28"/>
 <path d="M8 ${h-4}H${w-7}" stroke="#ff7337" stroke-width="3" stroke-dasharray="7 13"/>
 <path d="M6 5H${w-41}L12 ${h*.63}H6Z" fill="#fff" opacity=".17"/>
 ${parcel(w*.56,h*.49,1.65)}</g>
 <path d="M${rear} 89h7v8h-7Z" fill="#ff3f36" stroke="#041731" stroke-width="2"/>
 <rect x="${cab-7}" y="${roof+4}" width="6" height="48" rx="2" fill="${metal}" stroke="#102841"/>
 <rect x="${box-39}" y="90" width="40" height="12" rx="3" fill="${metal}" stroke="#102841"/>
 <g transform="translate(${cab} ${roof}) scale(${cw/72} ${ch/74})">
 <path d="M0 74V14L5 2Q6 0 15 0H43Q49 0 53 7L71 35V74Z" fill="${paint}" stroke="#05132a" stroke-width="3"/>
 <path d="M4 13L9 1H45L58 19 41 14H4" fill="${ref(id,'rim')}" stroke="#cdf6ff" stroke-width="1.6"/>
 <path d="M39 16H52L72 35V74H49V40Z" fill="${face}"/>
 <path d="M6 17H32L39 38H6ZM38 17H51L67 36H45Z" fill="${ref(id,'glass')}" stroke="#092541" stroke-width="3"/>
 <path d="M18 19H26L15 36H8ZM44 19H49L60 34H55Z" fill="#caffff" opacity=".34"/>
 <path d="M9 41V66H36" fill="none" stroke="#223d58" stroke-width="1.2"/>
 <path d="M12 48V62H18L28 48Z" fill="#fff" opacity=".2"/>
 <path d="M10 40H37" stroke="#d4f5ff" stroke-width="1.6"/>
 <path d="M12 45h8M11 12h30" stroke="#143859" stroke-width="3" stroke-linecap="round"/>
 <path d="M12 11h28" stroke="#ffad36" stroke-width="2.5" stroke-dasharray="4 4"/>
 <path d="M41 29h-5v9h8" stroke="#071d33" stroke-width="5" fill="none"/>
 <rect x="47" y="40" width="25" height="26" rx="4" fill="#041732" stroke="#59799a" stroke-width="1.5"/>
 <path d="M50 44h20m-20 5h20m-20 5h20m-20 5h20" stroke="#6e95b8" stroke-width="2.3"/>
 <path d="M39 54h13v9H39Zm27 0h6v9h-6Z" stroke="#16243a" stroke-width="1.3" fill="#ffffd5"/>
 <path d="M48 67h25v8H48Z" fill="${metal}" stroke="#061933" stroke-width="2"/></g>`;
}
export function vehicleArt(index,color,scope='fleet'){
 const i=Number.isInteger(index)&&index>=0&&index<6?index:0;
 const m=lightModels[i]||haulers[i-3],p=cleanColor(color),id=(scope==='showcase'?'showcase':'fleet')+i;
 return `<svg class="fleet-art" viewBox="0 0 220 132" role="img" aria-label="${m.name}" stroke-linejoin="round">
 <defs>${finishes(id,p)}${glass(id)}${chrome(id)}
 ${gradient(id+'rubber',[[0,'#4c6582'],[.35,'#1b2c46'],[1,'#030e22']])}
 <radialGradient id="${id}shadow"><stop stop-color="#010a1e"/><stop offset=".65" stop-color="#00091c" stop-opacity=".8"/><stop offset="1" stop-color="#000919" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="110" cy="115" rx="110" ry="12" fill="${ref(id,'shadow')}"/>
 <path d="M${m.axles[0]-12} 80H${m.front-6}V105H${m.axles[0]-12}Z" fill="#06122b"/>
 ${i<3?lightVehicle(m,id):freightVehicle(m,id)}
 <path d="M${m.front} 81L219 73V102L${m.front} 90Z" fill="#fff6a0" opacity=".22"/>
 ${tires(id,m.axles,m.r)}</svg>`;
}

// Parked trucks use a plan view. Center a partial last row so every capacity
// (including one-crate tutorial trucks) reads as a deliberate loading pattern.
function cargoGrid(count,left){
 const cols=count<=4?Math.min(count,2):3,rows=Math.ceil(count/cols);
 const w=Math.min(29,58/cols),h=Math.min(30,42/rows);
 return repeat(count,i=>{
  const row=Math.floor(i/cols),n=Math.min(cols,count-row*cols);
  const x=(60+(i%cols-n/2)*w+1.5).toFixed(2),y=(84+(row-rows/2)*h+1.5).toFixed(2);
  const width=+(w-3).toFixed(2),height=h-3;
  if(i>=count-left)return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="2.4" fill="#142e49" stroke="#afdbf6" stroke-width="1.8" stroke-dasharray="2 2"/>`;
  return `<g transform="translate(${x} ${y})">
  <rect width="${width}" height="${height}" rx="2" fill="#d9ac66" stroke="#ffeaaf" stroke-width="1.2"/>
  <path d="M1 1H${width-1}V${height-3}H1Z" fill="#ffb42b"/>
  <path d="M0 1H${width}V4H0Z" fill="#ffe181"/>
  <path d="M${width/2} .5V${height-3}" stroke="#fff5b6" stroke-width="3"/>
  <path d="M1 ${height-2}H${width-1}" stroke="#c57220" stroke-width="2"/></g>`;
 });
}
const cabs=[
 // Profile, width and length correspond to the fleet models above.
 {w:.86,h:.83,roof:'M26 58V42Q26 23 45 23H75Q94 23 94 42V58Z',corner:10},
 {w:.92,h:.89,roof:'M25 57V36L31 23H89L95 36V57Z',corner:4},
 {w:.96,h:.95,roof:'M22 65V40Q22 25 36 25H84Q98 25 98 40V65Z',corner:9},
 {w:.99,h:.98,roof:'M27 60V32L32 24H88L93 32V60Z',corner:4},
 {w:1.03,h:1,roof:'M23 57V32L30 22H90L97 32V57Z',corner:5},
 {w:1.065,h:1.04,roof:'M25 55V31L32 22H88L95 31V55Z',corner:3}
];
function dockTruck(truck,color,scene,role=''){
 const p=cleanColor(color),count=truck.capacity,variant=Math.max(0,Math.min(5,count-2));
 const {w,h,roof,corner}=cabs[variant],id=scene+(role==='arriving'?'in':role==='departing'?'out':'park');
 const metal=ref(scene,'metal'),paint=ref(id,'paint'),rim=ref(id,'rim');
 const truckTrim=variant===1?
  `<path d="M21 66L29 45H91L99 66" fill="none" stroke="${metal}" stroke-width="5"/>`:
  variant===3?'<path d="M35 29Q60 23 85 29" stroke="#eafffd" stroke-width="2" fill="none"/>':
  variant>=4?`<path d="M38 28H82" stroke="#19304a" stroke-linecap="round" stroke-width="6"/>
  <path d="M39 28H82" stroke="#ffbd38" stroke-dasharray="6 6" stroke-width="3"/>`:'';
 return `<g class="dock-vehicle ${role}"><g transform="translate(60 116) scale(${w} ${h}) translate(-60 -116)" stroke-linejoin="round">
 <defs>${finishes(id,p)}</defs>
 <rect x="18" y="38" width="84" height="85" rx="12" fill="#000b21" opacity=".6"/>
 <path d="M16 66h88v12H16ZM17 96h86v15H17Z${variant>=4?'M16 80h88v13H16Z':''}" fill="#02091c" stroke="#14243a" stroke-width="2"/>
 <path d="${roof}" stroke="#061326" stroke-width="3" fill="${rim}"/>
 <path d="M31 32Q34 25 44 25H78Q85 25 89 32L83 47H37Z" fill="${paint}"/>
 <path d="M34 33Q60 27 86 33L82 47Q60 42 38 47Z" fill="${ref(scene,'glass')}" stroke="#08203b" stroke-width="2.2"/>
 <path d="M47 33L41 45 51 43 57 32ZM60 32L54 43H57L63 32Z" fill="#f4ffff" opacity=".54"/>
 <path d="M34 27H44M76 27H86" stroke="#fffdea" stroke-width="3" stroke-linecap="round"/>
 <path d="M34 48L30 37H22V47H29M86 48L90 37H98V47H91" fill="${rim}" stroke="#031b36" stroke-width="2"/>
 ${variant===5?`<path d="M16 50V26h6v24ZM98 50V26h6v24Z" fill="${metal}" stroke="#031529" stroke-width="1.4"/>`:''}
 ${truckTrim}
 <rect x="18" y="49" width="84" height="67" rx="${corner}" fill="${rim}" stroke="#031428" stroke-width="2.6"/>
 <path d="M24 58L29 52H91L96 58Z" fill="#fff" opacity=".29"/>
 <path d="M28 52H92M21 59V98" stroke="#fff" opacity=".76" stroke-width="1.7"/>
 <path d="M98 56V108M23 108H97" fill="none" stroke="#0b2741" stroke-width="3" opacity=".43"/>
 ${variant>=3?`<path d="M23 58v48M97 58v48" stroke="${p}" stroke-width="5"/><path d="M21 65h5m-5 31h5m68-31h5m-5 31h5" stroke="#d7f4ff" stroke-width="2.6"/>`:''}
 <rect x="27" y="59" width="66" height="50" rx="5" fill="#031427" stroke="#082342" stroke-width="1.5"/>
 <rect x="28" y="60" width="64" height="48" rx="4" fill="#061223" stroke="#a9ddff" stroke-opacity=".6" stroke-width="1.4"/>
 ${cargoGrid(count,truck.left)}
 <g class="cargo-cover">
 <rect x="28" y="60" width="64" height="48" rx="3" fill="${paint}" stroke="#0c2842" stroke-width="2"/>
 <path d="${repeat(6,i=>`M30 ${65+i*7}H90`)}" stroke="#081c32" opacity=".47" stroke-width="2.5"/>
 <path d="${repeat(6,i=>`M30 ${66+i*7}H90`)}" stroke="white" opacity=".55" stroke-width="1.5"/>
 <path d="M53 103H67" stroke="#061932" stroke-width="3" stroke-linecap="round"/></g>
 <rect x="21" y="111" width="78" height="8" rx="3" fill="#05162e" stroke="#04162d" stroke-width="1.5"/>
 <rect x="24" y="112" width="72" height="6" rx="1.5" fill="${metal}"/>
 <path d="M25 114H39M81 114H95" stroke="#ff3b34" stroke-width="6"/>
 <path d="M26 113H36M84 113H94" stroke="#ffbeb4" stroke-width="2"/>
 <path d="M53 115H67" stroke="#fffbd8" stroke-width="4"/></g></g>`;
}
function warehouse(id,p,active){
 const signal=active?'#ffbf44':'#55ffd0';
 return `<path d="M2 45V12L12 2H108L118 12V45Z" fill="var(--warehouse-wall)" stroke="#06192d" stroke-width="2"/>
 <path d="M4 12L13 3H107L116 12Z" fill="#6084a4"/>
 <path d="M5 11H115M3 23H117M3 34H117" stroke="var(--warehouse-line)" stroke-width="2"/>
 <path d="M4 13H116M5 24H115" stroke="#90d7f3" opacity=".46"/>
 <path d="M15 45V12L22 5H98L105 12V45Z" fill="#05162e"/>
 <path d="M19 45V13L23 9H97L101 13V45" stroke="#59769a" stroke-width="3"/>
 <path d="M23 43V15H97V43" fill="#071223"/>
 <path d="M25 13H95" stroke="${p}" stroke-linecap="round" stroke-width="8" opacity=".34"/>
 <path d="M25 11H95" stroke="${p}" stroke-linecap="round" stroke-width="5"/>
 <path d="M26 10H94" stroke="#fff" opacity=".66" stroke-linecap="round" stroke-width="1.5"/>
 <path d="M22 16L48 42M98 16L72 42" stroke="#4681ad" opacity=".5" stroke-width="2"/>
 <g clip-path="${ref(id,'doorClip')}"><g class="bay-shutter">
 <rect x="22" y="15" width="76" height="29" fill="${ref(id,'door')}"/>
 <path d="M22 17H98M22 24H98M22 31H98M22 38H98" stroke="#0a203b" stroke-width="2"/>
 <path d="M22 18H98M22 25H98M22 32H98M22 39H98" stroke="#cadeed" opacity=".7"/></g></g>
 <path d="M5 41V29H13V41ZM107 41V29H115V41Z" fill="${ref(id,'stripe')}"/>
 ${[9,111].map(x=>`<circle cx="${x}" cy="21" r="5" fill="#06152e"/><circle class="bay-signal" cx="${x}" cy="21" r="3.2" fill="${signal}"/>`).join('')}
 <path d="M2 43H118V123Q118 130 112 130H8Q2 130 2 123Z" fill="${ref(id,'road')}"/>
 <path d="M21 47L8 130H2V45H118V130H112L99 47Z" fill="#091c38" opacity=".65"/>
 <path d="M6 46H114" stroke="${ref(id,'stripe')}" stroke-width="5"/>
 <path d="M19 50L7 126M101 50L113 126" stroke="#88c7e5" opacity=".52" stroke-width="2"/>
 <path d="M18 53L7 126M102 53L113 126" stroke="${p}" stroke-width="3" stroke-dasharray="15 6"/>
 <path d="M47 125L60 120 73 125M47 60L60 55 73 60" stroke="#bce4ff" stroke-width="3" opacity=".48" fill="none"/>`;
}
export function dockArt(truck,color,index,cycle=null){
 const id='dock'+(Number.isInteger(index)?index:0),p=cleanColor(color);
 const scene=cycle?dockTruck(cycle.outgoing,cycle.outColor,id,'departing')+
  (cycle.incoming?dockTruck(cycle.incoming,cycle.inColor,id,'arriving'):''):
  truck?dockTruck(truck,p,id):
  `<circle cx="60" cy="86" r="23" fill="#004950" stroke="#4aefc0" stroke-width="2"/>
  <circle cx="60" cy="86" r="19" fill="#168079"/>
  <path d="m50 86 7 7 14-16" fill="none" stroke="#e5fff2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
 return `<svg class="dock-art${cycle?' dispatch-scene':''}" viewBox="0 0 120 132" aria-hidden="true"><defs>
 ${glass(id)}${chrome(id)}${gradient(id+'door',[[0,'#7897b7'],[1,'#223759']])}
 ${gradient(id+'road',[[0,'var(--dock-lot-top)'],[1,'var(--dock-lot-bottom)']])}
 <pattern id="${id}stripe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
 <rect width="10" height="10" fill="#ffae34"/><rect width="5" height="10" fill="#152a44"/></pattern>
 <clipPath id="${id}doorClip"><rect x="22" y="15" width="76" height="29"/></clipPath>
 <clipPath id="${id}vehicleClip"><path d="M22 15H98L110 23H118V130H2V23H10Z"/></clipPath></defs>
 ${warehouse(id,p,!!truck)}
 <g clip-path="${ref(id,'vehicleClip')}">${scene}</g></svg>`;
}
