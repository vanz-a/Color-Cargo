// Pure, deterministic rules shared by the game and its level validator.
export const COLORS = {R:['Coral','#ff7768','●'],B:['Blue','#4baaf8','◆'],Y:['Gold','#f6c34c','▲'],G:['Mint','#43cfa2','■'],P:['Violet','#a68afb','✦'],O:['Orange','#ff9b50','⬟']};
const palette='RBYGPO',priority='ACDEFH';
export function colorOf(c){return COLORS[c]?c:palette['123456'.indexOf(c)]||palette[priority.indexOf(c)]||String(c).toUpperCase();}
export function cargoKind(c){return '123456'.includes(c)?'locked':priority.includes(c)?'priority':c!==c.toUpperCase()?'mystery':'normal';}
export function markCargo(c,kind){const i=palette.indexOf(colorOf(c));return kind==='locked'?'123456'[i]:kind==='priority'?priority[i]:kind==='mystery'?colorOf(c).toLowerCase():colorOf(c);}
export const copy = s => JSON.parse(JSON.stringify(s));
export function create(level) {
  return {lanes:level.lanes.map(l=>[...l]), docks:level.docks.map(d=>d.map(([color,capacity])=>({color,capacity,left:capacity}))),buffer:[],limit:5,total:level.lanes.join('').length,lastLane:null,shipped:0,moves:0,mismatches:0,used:0};
}
export const active = s => s.docks.map(d=>d[0]||null);
export const matching = (s,c) => s.docks.findIndex(d=>d[0]?.color===colorOf(c));
function load(s,i){const t=s.docks[i][0];t.left--;s.shipped++;if(!t.left)s.docks[i].shift();}
function drain(s){let changed=true;while(changed){changed=false;for(let j=0;j<s.buffer.length;j++){const i=matching(s,s.buffer[j]);if(i!==-1){s.buffer.splice(j,1);load(s,i);changed=true;break;}}}}
export function possible(s,i){const c=s.lanes[i]?.[0];if(!c)return false;
 const urgent=s.lanes.some(l=>l[0]&&cargoKind(l[0])==='priority'&&matching(s,l[0])!==-1);
 if(urgent&&!(cargoKind(c)==='priority'&&matching(s,c)!==-1))return false;
 if(cargoKind(c)==='locked'&&(s.lastLane==null||s.lastLane===i))return false;
 return matching(s,c)!==-1||s.buffer.length<s.limit;
}
export function status(s){if(s.shipped===s.total)return 'win';if(!s.lanes.some((_,i)=>possible(s,i)))return 'fail';return 'play';}
export function tap(s,i){if(!possible(s,i)||status(s)!=='play')return null;const n=copy(s),c=n.lanes[i].shift(),d=matching(n,c);n.moves++;n.lastLane=i;if(d===-1){n.buffer.push(colorOf(c));n.mismatches++;}else load(n,d);drain(n);return n;}
export function boost(s,kind){if(status(s)==='win')return null;const n=copy(s);if(kind==='storage'){if(n.limit>=8)return null;n.limit++;}else if(kind==='sort'){const i=n.lanes.findIndex(l=>l.length>1&&(cargoKind(l[0])==='locked'||matching(n,l[0])===-1)&&l.some((c,j)=>j>0&&cargoKind(c)!=='locked'&&matching(n,c)!==-1));if(i<0)return null;const j=n.lanes[i].findIndex(c=>cargoKind(c)!=='locked'&&matching(n,c)!==-1);if(!j)return null;n.lanes[i].unshift(n.lanes[i].splice(j,1)[0]);}else if(kind==='reorganize'){let changed=false;for(const l of n.lanes){const sorted=[...l.filter(c=>cargoKind(c)!=='locked'&&matching(n,c)!==-1),...l.filter(c=>cargoKind(c)==='locked'||matching(n,c)===-1)];if(sorted.join('')!==l.join(''))changed=true;l.splice(0,l.length,...sorted);}if(!changed)return null;}else if(kind==='express'){let hit=false;for(let i=0;i<n.lanes.length&&!hit;i++){let j=n.lanes[i].findIndex(c=>cargoKind(c)!=='locked'&&matching(n,c)!==-1);if(j>=0){const c=n.lanes[i].splice(j,1)[0];load(n,matching(n,c));n.lastLane=i;hit=true;}}if(!hit)return null;drain(n);}else return null;n.used++;return n;}
export function solve(levelOrState,budget=100000,maxStores=Infinity){const initial='buffer' in levelOrState?levelOrState:create(levelOrState),seen=new Set();let visited=0;function dfs(s){if(s.mismatches>maxStores)return null;const st=status(s);if(st==='win')return [];if(st==='fail'||++visited>budget)return null;const k=JSON.stringify([s.lanes,s.docks.map(d=>d.map(t=>[t.color,t.left])),[...s.buffer].sort(),s.lastLane,maxStores===Infinity?0:s.mismatches]);if(seen.has(k))return null;seen.add(k);const opts=[0,1,2].filter(i=>possible(s,i)).sort((a,b)=>(matching(s,s.lanes[b][0])!==-1)-(matching(s,s.lanes[a][0])!==-1));for(const i of opts){const p=dfs(tap(s,i));if(p)return [i,...p];}return null;}const path=dfs(initial);return {path,visited};}
export function validate(level){const expected={},actual={};for(const queue of level.docks)for(const [c,n] of queue)expected[c]=(expected[c]||0)+n;for(const c of level.lanes.join(''))actual[colorOf(c)]=(actual[colorOf(c)]||0)+1;return Object.keys(COLORS).every(c=>(actual[c]||0)===(expected[c]||0))&&level.lanes.join('').split('').every(c=>COLORS[colorOf(c)])&&!!solve(level).path;}
