export const MODELS=['Delivery Mini','Pickup','Cargo Van','Box Truck','Heavy Truck','Semi Trailer'];
export const truckModel=capacity=>MODELS[Math.max(0,Math.min(5,capacity-2))];
export const CENTERS=[
 {name:'Local loading yard',routes:0,cost:0},
 {name:'Distribution center',routes:10,cost:300},
 {name:'Regional freight hub',routes:20,cost:650},
 {name:'National logistics terminal',routes:30,cost:1100}
];
export const GOALS=[
 {key:'wins',label:'Complete 3 dispatches',target:3,coins:60},
 {key:'shipped',label:'Deliver 40 crates',target:40,coins:80},
 {key:'stars',label:'Earn 6 stars',target:6,coins:100,booster:'sort'}
];
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
export function dayProgress(save,day=localDay()){
 if(save.objectives?.day!==day)save.objectives={day,wins:0,shipped:0,stars:0,claimed:{}};
 return save.objectives;
}
export function starsFor(state){return state.used===0&&state.mismatches===0?3:state.used===0?2:1;}
export function grantBooster(save,id){save.inventory[id]=(save.inventory[id]||0)+1;}
export function claimGoal(save,key,day=localDay()){
 const goal=GOALS.find(g=>g.key===key),p=dayProgress(save,day);
 if(!goal||p.claimed[key]||p[key]<goal.target)return false;
 p.claimed[key]=true;save.coins+=goal.coins;if(goal.booster)grantBooster(save,goal.booster);return true;
}
export function recordWin(save,level,state,day=localDay()){
 const stars=starsFor(state),daily=level.daily,previous=daily?save.dailyWins[daily]:save.completed[level.id],oldStars=previous?.stars||(previous?.perfect?3:previous?1:0);
 const base=daily?100:level.challenge?100:50;
 const reward=previous?Math.max(0,stars-oldStars)*10:base+(stars===3?25:stars===2?10:0)+(!daily&&level.id%10===0?150:0);
 const entry={stars:Math.max(oldStars,stars),perfect:Math.max(oldStars,stars)===3};
 if(daily){save.dailyWins[daily]=entry;}else{save.completed[level.id]=entry;save.highest=Math.max(save.highest,level.id+1);}
 const kinds=['sort','undo','storage','reorganize','express'];const earned=!previous&&(daily||level.id%3===0)?(daily?'sort':kinds[(Math.floor(level.id/3)-1)%kinds.length]):null;if(earned)grantBooster(save,earned);
 save.coins+=reward;save.stats.wins++;save.stats.shipped+=state.total;
 const p=dayProgress(save,day);p.wins++;p.shipped+=state.total;p.stars+=stars;
 return {stars,reward,earned,first:!previous};
}
