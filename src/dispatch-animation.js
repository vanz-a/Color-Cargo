// Visual-only plan derived from the deterministic before/after truck queues.
// A single tap can ship several trucks when buffered cargo automatically loads.
export function dispatchCycles(before,after){
 return before.docks.map((queue,i)=>{
  const remaining=after.docks[i], departed=queue.length-remaining.length;
  if(departed<=0)return [];
  return queue.slice(0,departed).map((truck,j)=>({
   outgoing:{...truck,left:0},
   incoming:j+1<departed?{...queue[j+1],left:0}:remaining[0]?{...remaining[0]}:null
  }));
 });
}
export const cycleDuration=maxCycles=>Math.max(680,Math.min(1600,Math.round(3200/Math.max(1,maxCycles))));
