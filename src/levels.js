import {validate,markCargo} from './engine.js?v=1.2.0';
// Authored shipment manifests and lane orders. A letter represents a two-cargo
// pair in the early stages; later digits allow hand-tuned truck capacities.
const specs = [
['First Dispatch','R4/B4/Y4','RR|BB|YY'],
['Cross Traffic','R4/B4/Y4','RB|BY|YR'],
['Second Shift','R4R4/B4/Y4','RYR|BRR|BY'],
['Fresh Route','R4G4/B4/Y4','GRB|RYG|BY'],
['Rush Hour','R4G4/B4P4/Y4','PGYR|RBG|BPY'],
['Mint Condition','G4R4/B4/Y4','RGB|GRY|BY'],
['Parcel Parade','R4G4/B4Y4/Y4','YGR|BYR|GBY'],
['Twin Trailers','B4P4/R4G4/Y4','PGB|BRY|RYG'],
['Roundabout','G4Y4/B4P4/R4','YPR|GGB|BRP'],
['Dock Lock','R4P4/B4G4/Y4Y4','PGRY|YPBR|GBYY'],
['Orange Arrival','R4O4/B4G4/Y4','OGB|ORY|RBGY'],
['Freight Mix','G4O4/Y4P4/B4','OPG|PYB|GBOY'],
['Color Crossing','R4G4/B4O4/P4','OGR|PBO|RGBP'],
['Night Shift','Y4R4/G4B4/O4','RBY|OGB|YORG'],
['Warehouse Jam','R4G4/B4O4/Y4P4','GOPR|PRBY|OGYB'],
['Double Drop','R4P4G4/B4Y4/O4','PGRB|YOBP|RGYO'],
['Coastline','G4R4/Y4O4/B4P4','ROPG|PBYR|GOBY'],
['Uptown Delivery','O4B4/P4R4/G4Y4','BRYO|YPGO|BRGP'],
['Express Lane','R4Y4/B4P4/G4O4','YPOB|OGRP|YRBG'],
['Port Authority','R4G4O4/B4P4/Y4Y4','GOPRY|PYBR|OGYYB'],
['Small and Mighty','R3G5/B4P4/Y4','RGGBR|PBYGR|YBPY'],
['Different Loads','O3R5/G4Y4/B4','RROBO|YGBRR|GYYB'],
['Priority Dock','G3P5/R4O4/B4','PPGRG|OBRPP|BOGR'],
['Cargo Circuit','Y3B5/O4G4/R4','BBYOR|GORYB|GBRY'],
['Signal Mix','R3G5/B3P5/Y4O4','GPRBO|OPRBG|YBOGY|'],
['Long Haul','R4P4O4/B4G4/Y4','PORB|GYP|RBOGY'],
['Metro Line','G4Y4B4/O4R4/P4','YBRG|RPOG|BOPY'],
['Cross Country','O4G4P4/R4Y4/B4','GPOR|YBRG|OPBY'],
['Last Call','B4O4Y4/G4P4/R4','OPYB|PRGB|OGYR'],
['Grand Dispatch','R4G4O4/B4P4Y4/Y4R4','GOPRYB|PYBRO|OGYYR']
];
function makeSpec(spec,i){const [name,manifest,order]=spec;const docks=manifest.split('/').map(d=>[...d.matchAll(/([A-Z])(\d+)/g)].map(m=>[m[1],Number(m[2]) ]));const remaining={};for(const d of docks)for(const [c,n] of d)remaining[c]=(remaining[c]||0)+n;const template=order.split('|').filter(Boolean);const lanes=template.map(l=>[...l].map(c=>{let n=Math.min(2,remaining[c]||0);remaining[c]-=n;return c.repeat(n);}).join('')); // append authored manifest remainder in dock order
for(const [c,n] of Object.entries(remaining))for(let k=0;k<n;k++)lanes[(k+i)%3]+=c;
return {id:i+1,name,docks,lanes,challenge:(i+1)%5===0};}
const tuned={15:'GGOOPPRR|PPRRBBYY|YBBOOGGY',18:'BBRRYYOO|YPPYGGOO|BBRRGGPP',20:'PRRGGOOPYY|PPYYBBRR|OOGGYYYYBB',24:'BBYYBBOORR|GGOORRYB|GG',25:'PPRRGGBBOOP|OOPPRBGG|YYGYY',27:'RRGGYYBB|RRPPOOGG|BBOOPPYY',29:'OOPPYYBB|PPRRGGBB|OGGOYYRR',30:'GGOOPPRRYYBBR|YBBRPPYROO|GGYYYYRRR'};
const BASE_LEVELS=specs.map(makeSpec).map(l=>tuned[l.id]?{...l,lanes:tuned[l.id].split('|')}:l);
// Introduce one modifier at a time. Keep a solver-validated fallback for all routes.
function decorate(level){
 const kinds=level.id>=15?['locked','mystery','priority']:level.id>=10?['locked','mystery']:level.id>=6?['locked']:[];
 let next={...level,lanes:[...level.lanes]};
 // Use actual different vehicle capacities early, preserving each color manifest.
 if(level.id>=4&&level.id<=20){
  const docks=level.docks.map(q=>q.map(t=>[...t]));
  const i=docks.findIndex(q=>q.some(t=>t[1]===4));
  if(i>=0){const j=docks[i].findIndex(t=>t[1]===4),c=docks[i][j][0];docks[i].splice(j,1,[c,2],[c,2]);
   const variant={...next,docks};if(validate(variant))next=variant;}
 }for(const [j,kind] of kinds.entries()){
  for(let attempt=0;attempt<9;attempt++){
   const i=(level.id+j+attempt)%3, lane=next.lanes[i],pos=Math.min(lane.length-1,1+((level.id+j+attempt)%Math.max(1,lane.length-1)));
   if(pos<1||!/[RBYGPO]/.test(lane[pos]))continue;
   const lanes=[...next.lanes];lanes[i]=lane.slice(0,pos)+markCargo(lane[pos],kind)+lane.slice(pos+1);
   const candidate={...next,lanes};if(validate(candidate)){next=candidate;break;}
  }
 }return next;
}
// Decorate only routes a player opens. Validation stays identical to 1.1.
export const LEVELS=BASE_LEVELS.slice();
BASE_LEVELS.forEach((base,i)=>{
 let cached;
 Object.defineProperty(LEVELS,i,{enumerable:true,get:()=>cached??=decorate(base)});
});
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function getLevel(id){if(id<=30)return LEVELS[id-1];const rand=rng(id*7919);const palette='RBYGPO';for(let attempt=0;attempt<24;attempt++){const docks=Array.from({length:3},(_,i)=>Array.from({length:2+Number(id%5===0)},(_,j)=>[palette[(i+j*2+Math.floor(rand()*6))%6],2+Math.floor(rand()*6)]));const cargo=docks.flat().flatMap(([c,n])=>Array(n).fill(c));for(let i=cargo.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[cargo[i],cargo[j]]=[cargo[j],cargo[i]];}const lanes=['','',''];cargo.forEach((c,i)=>lanes[i%3]+=c);const l={id,name:'Open Road '+(id-30),docks,lanes,challenge:id%5===0};if(validate(l))return decorate(l);}const fallback=LEVELS[(id-1)%30];return {...fallback,id,name:'Open Road '+(id-30),challenge:id%5===0};}

export function dailyLevel(day){const seed=Number(day.replaceAll('-',''));return {...getLevel(31+seed%100000),name:'Daily dispatch · '+day,daily:day};}
