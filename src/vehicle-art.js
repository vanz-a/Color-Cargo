// Original vector models. Paint and lighting are generated locally; no remote assets.
// Six distinct side/three-quarter silhouettes, not based on any branded vehicle.
const cleanColor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#9baeb8';
const wheel=(x,y,r=13)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="#19212a" stroke="#10171e" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r*.74}" fill="#303b43" stroke="#47545e"/><circle cx="${x}" cy="${y}" r="${r*.49}" fill="#a7b4bc" stroke="#63717b"/><circle cx="${x}" cy="${y}" r="${r*.2}" fill="#48555e"/><path d="M${x-r*.43} ${y}h${r*.86}M${x} ${y-r*.43}v${r*.86}" stroke="#5f6c75" stroke-width="1.5"/></g>`;
const models=[
 {body:'M26 83V61L38 42H112L130 47L153 68L178 76L185 91V106H24Z',roof:'M38 42H112L130 47L153 68H118L104 49H36Z',glass:'M119 51H130L149 68H119Z',side:'M84 52H108L114 70H84Z',detail:'M76 48V102M116 73V103M33 80H71',axles:[53,157],front:179,top:42},
 {body:'M23 74H79V51L90 38H124L145 55L153 70L183 77L191 88V106H22Z',roof:'M79 51L90 38H124L145 55H105L96 46H84Z',glass:'M126 45L143 57L151 69H124Z',side:'M92 48H116V68H85Z',detail:'M79 74H22M24 79H75M81 72V103M118 72V104',axles:[48,164],front:185,top:38},
 {body:'M18 36Q18 27 30 27H121Q134 27 143 43L162 69L187 79L194 91V106H18Z',roof:'M24 28H121Q132 28 141 42L155 65H124L114 38H22Z',glass:'M134 44L158 69H130Z',side:'M108 43H127V70H105Z',detail:'M23 43H95V97H23M101 74V103M133 74V103',axles:[49,163],front:188,top:27},
 {body:'M16 23H132V76H143V44H165L182 59L193 80V106H16Z',roof:'M16 23H132L145 32H29Z',glass:'M152 50H165L179 63H152Z',side:'M146 51H157V70H146Z',detail:'M22 32H126V96H22M31 36V92M118 36V92M144 74V104M169 74V104',axles:[43,166],front:188,top:23},
 {body:'M10 25H124V79H133V38L146 27H171L189 46L198 69V106H10Z',roof:'M10 25H124L136 34H22ZM133 38L146 27H171L189 46H167L155 35H140Z',glass:'M175 37L188 49L196 66H175Z',side:'M145 39H168V67H139Z',detail:'M20 33H117V96H20M29 35V94M109 35V94M136 74H170V104M174 73V103',axles:[35,65,174],front:194,top:25},
 {body:'M5 23H126V87H141V45L153 28H181L196 44L207 72V105H125V101H5Z',roof:'M5 23H126L139 32H18ZM141 45L153 28H181L196 44H171L163 35H148Z',glass:'M185 38L196 49L203 66H185Z',side:'M153 42H178V66H148Z',detail:'M12 32H119V86H12M22 34V83M110 34V83M130 89V101M145 72H179V102M183 73V103',axles:[26,50,133,158,189],front:202,top:23}
];
export function vehicleArt(index,color,scope='fleet'){
 const m=models[index]||models[0],p=cleanColor(color),id=(scope==='showcase'?'showcase':'fleet')+(Number.isInteger(index)?index:0);
 return `<svg class="fleet-art" viewBox="0 0 220 132" role="img" aria-label="Vehicle illustration"><defs>
 <linearGradient id="${id}Paint" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white" stop-opacity=".55"/><stop offset=".32" stop-color="${p}"/><stop offset=".72" stop-color="${p}"/><stop offset="1" stop-color="#22343d" stop-opacity=".67"/></linearGradient>
 <linearGradient id="${id}Glass" x2=".7" y2="1"><stop stop-color="#d5effa"/><stop offset=".43" stop-color="#779cab"/><stop offset="1" stop-color="#203846"/></linearGradient>
 <linearGradient id="${id}Metal" x2="0" y2="1"><stop stop-color="#d9e1e5"/><stop offset=".5" stop-color="#596a74"/><stop offset="1" stop-color="#a4b1b8"/></linearGradient>
 </defs><ellipse cx="110" cy="116" rx="101" ry="10" fill="#17242f" opacity=".19"/>
 <path d="M12 95H206V108H12Z" fill="#26323b"/><path d="${m.body}" fill="${p}" stroke="#243743" stroke-width="1.6" stroke-linejoin="round"/><path d="${m.body}" fill="url(#${id}Paint)"/>
 <path d="${m.roof}" fill="#fff" opacity=".23"/><path d="${m.glass}" fill="url(#${id}Glass)" stroke="#253945" stroke-width="1.5"/><path d="${m.side}" fill="url(#${id}Glass)" stroke="#253945" stroke-width="1.5"/>
 <path d="${m.detail}" fill="none" stroke="#293a44" stroke-opacity=".5" stroke-width="1.2"/><path d="M17 94H${m.front}V101H17Z" fill="#22343d" opacity=".26"/>
 <path d="M${m.front} 80L220 74V97L${m.front} 86Z" fill="#fff2b3" opacity=".24"/>
 <path d="M${m.front-14} 80h16v6h-16Z" fill="#fff4c5" stroke="#25343d" stroke-width=".6"/><path d="M${m.front-6} 88h8v10h-8Z" fill="#24343e"/><path d="M${m.front-12} 100h15v6h-15Z" fill="url(#${id}Metal)"/><path d="M${Math.max(9,m.axles[0]-25)} 87h6v9h-6Z" fill="#d95345"/>
 <path d="M${m.front-41} 72h10" stroke="#364650" stroke-width="2.5" stroke-linecap="round"/><path d="M${m.front-28} 60h10v6h-10Z" fill="#253843" rx="2"/>
 ${m.axles.map(x=>wheel(x,103,index===5?11.5:13)).join('')}
 <path d="M18 112h187" stroke="#90a7ad" stroke-opacity=".25" stroke-width="1"/></svg>`;
}
function dockTruck(truck,color,id,role=''){
 const p=cleanColor(color),count=truck.capacity,loaded=count-truck.left;
 const col=count<=4?2:3,rows=Math.ceil(count/col),cellW=52/col,cellH=32/Math.max(1,rows);
 const slots=Array.from({length:count},(_,i)=>{const x=34+(i%col)*cellW,y=70+Math.floor(i/col)*cellH;return i<loaded?`<g><rect x="${x+1}" y="${y+1}" width="${cellW-2}" height="${cellH-2}" rx="1.8" fill="#d9ac66" stroke="#80663e"/><path d="M${x+2} ${y+4}h${cellW-4}" stroke="#f6d8a0" stroke-width="2"/><path d="M${x+cellW/2} ${y+2}v${cellH-4}" stroke="#9f7749" stroke-width="2"/></g>`:`<rect x="${x+1}" y="${y+1}" width="${cellW-2}" height="${cellH-2}" rx="2" fill="#172b35" fill-opacity=".27" stroke="#e3e9e8" stroke-opacity=".75" stroke-dasharray="2 2"/>`;}).join('');
 const variant=Math.max(0,Math.min(5,count-2)),width=[.77,.88,.95,1,1.05,1.09][variant],length=[.76,.86,.94,1,1.06,1.11][variant];
 return `<g class="dock-vehicle ${role}"><g transform="translate(60 112) scale(${width} ${length}) translate(-60 -112)"><defs><linearGradient id="${id}paint" x2="1" y2="1"><stop stop-color="${p}"/><stop offset=".52" stop-color="${p}"/><stop offset="1" stop-color="#43515a"/></linearGradient></defs>
 <rect x="27" y="53" width="70" height="68" rx="10" fill="#0e1921" opacity=".25"/><g fill="#141e26"><rect x="22" y="65" width="8" height="12" rx="3"/><rect x="90" y="65" width="8" height="12" rx="3"/><rect x="28" y="99" width="8" height="14" rx="3"/><rect x="84" y="99" width="8" height="14" rx="3"/></g>
 ${variant>=4?'<g fill="#12212a"><rect x="22" y="81" width="8" height="11" rx="3"/><rect x="90" y="81" width="8" height="11" rx="3"/></g>':''}<rect x="28" y="51" width="64" height="59" rx="${variant<=1?7:3}" fill="url(#${id}paint)" stroke="#233640" stroke-width="1.7"/><rect x="32" y="63" width="56" height="42" rx="2" fill="#374750" stroke="#d2dadd" stroke-width="1.2"/><path d="M33 67h54M33 103h54" stroke="${p}" stroke-width="3"/>${slots}
 <rect x="35" y="48" width="50" height="15" rx="${variant<=2?7:3}" fill="${p}" stroke="#253741" stroke-width="1.4"/><rect x="40" y="51" width="40" height="5" rx="2" fill="#e1ebed" fill-opacity=".55"/><path d="M33 53h-7v6h7m54-6h7v6h-7" fill="#293943"/>
 <rect x="28" y="105" width="64" height="10" rx="2" fill="#283740"/><rect x="32" y="107" width="10" height="4" rx="1" fill="#ff6a5e"/><rect x="78" y="107" width="10" height="4" rx="1" fill="#ff6a5e"/><path d="M47 112h26" stroke="#b7c6cc" stroke-width="2"/>
 <g class="cargo-cover"><rect x="32" y="63" width="56" height="42" rx="2" fill="${p}" stroke="#263741" stroke-width="1.5"/><rect x="34" y="65" width="52" height="38" rx="1" fill="#c4d0d3" stroke="#536772"/>
 ${Array.from({length:7},(_,i)=>`<path d="M35 ${69+i*5}H85" stroke="#647681" stroke-width="1.1"/>`).join('')}
 <rect x="54" y="99" width="12" height="3" rx="1" fill="#314550"/></g></g></g>`;
}
export function dockArt(truck,color,index,cycle=null){
 const id='dock'+index;
 return `<svg class="dock-art${cycle?' dispatch-scene':''}" viewBox="0 0 120 132" aria-hidden="true"><defs>
 <linearGradient id="${id}door" x2="0" y2="1"><stop stop-color="#617ba0"/><stop offset="1" stop-color="#263b5e"/></linearGradient>
 <linearGradient id="${id}road" x2="0" y2="1"><stop stop-color="var(--dock-lot-top)"/><stop offset="1" stop-color="var(--dock-lot-bottom)"/></linearGradient>
 <pattern id="${id}stripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="9" height="9" fill="#e7b94d"/><rect width="4.5" height="9" fill="#35424a"/></pattern>
 <clipPath id="${id}doorClip"><rect x="27" y="10" width="66" height="35"/></clipPath>
 <clipPath id="${id}vehicleClip"><rect x="2" y="10" width="116" height="120"/></clipPath></defs>
 <path d="M2 12L13 1H107L118 12V44H2Z" fill="#344955"/><rect x="2" y="10" width="116" height="37" rx="3" fill="var(--warehouse-wall)"/><path d="M5 10L15 2H105L115 10Z" fill="#485e81"/><path d="M5 12H115" stroke="#e1ecee" stroke-opacity=".6" stroke-width="2"/><path d="M3 9H117M3 20H117M3 31H117" stroke="var(--warehouse-line)" stroke-width=".8"/><rect x="21" y="6" width="78" height="43" rx="3" fill="#26343c"/>
 <path d="M34 7H86" stroke="${color}" stroke-width="3" stroke-linecap="round"/><rect x="27" y="10" width="66" height="35" fill="#111d25"/>
 <path d="M29 12L43 26V44M91 12L77 26V44" stroke="#52646e" stroke-width="2" opacity=".65"/>
 <g clip-path="url(#${id}doorClip)"><g class="bay-shutter"><rect x="27" y="10" width="66" height="35" rx="1" fill="url(#${id}door)"/>
 ${Array.from({length:6},(_,i)=>`<path d="M28 ${15+i*5}H92" stroke="#11223c" stroke-opacity=".65"/>`).join('')}</g></g>
 <rect x="10" y="30" width="6" height="12" rx="2" fill="#293941"/><circle class="bay-signal" cx="13" cy="34" r="2" fill="${truck?'#eabc58':'#64d6ac'}"/>
 <rect x="104" y="30" width="6" height="12" rx="2" fill="#293941"/><circle class="bay-signal" cx="107" cy="34" r="2" fill="${truck?'#eabc58':'#64d6ac'}"/>
 <rect x="2" y="46" width="116" height="84" rx="4" fill="url(#${id}road)"/><rect x="9" y="46" width="102" height="5" fill="url(#${id}stripe)"/><path d="M19 52L13 126M101 52l6 74" stroke="#e7bf63" stroke-width="2" opacity=".8"/><path d="M60 110v16" stroke="#d3dde0" stroke-width="1" stroke-dasharray="3 3"/>
 <g clip-path="url(#${id}vehicleClip)">${cycle?`${dockTruck(cycle.outgoing,cycle.outColor,id+'out','departing')}${cycle.incoming?dockTruck(cycle.incoming,cycle.inColor,id+'in','arriving'):''}`:truck?dockTruck(truck,color,id+'park'):`<circle cx="60" cy="86" r="18" fill="#2e6658" opacity=".8"/><path d="m50 86 7 7 14-16" fill="none" stroke="#e5fff2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}</g>
 </svg>`;
}
