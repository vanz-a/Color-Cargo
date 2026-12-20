// Hand-drawn interface and harbor panorama. All graphics are available offline.
const paths={
 play:'M4 7 12 3 20 7V17L12 21 4 17ZM4 7 12 11 20 7M12 11V21M8 5 16 9',
 levels:'M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V21H3ZM14 15H21V21H14Z',
 company:'M3 21V8L12 3 21 8V21H3ZM7 21V11H17V21M7 14H17M7 17H17',
 fleet:'M2 17V5H14V17H9M14 9H18L22 13V17H20M15 17H14M4 17H2M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 shop:'M4 9H20L21 21H3L4 9ZM8 10V7a4 4 0 0 1 8 0v3',
 settings:'M3 6H7M11 6H21M3 12H13M17 12H21M3 18H6M10 18H21M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 undo:'M8 4 3 9 8 14M3 9H14a6 6 0 0 1 0 12H9',
 storage:'M4 4H20V20H4ZM8 12H16M12 8V16',
 reorganize:'M3 7H21L17 3M21 17H3L7 21',
 express:'M14 2 4 14H11L10 22 20 10H13Z',
 sort:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2V8M16 5H22',
 hint:'M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0C19 14 15 14 15 17ZM10 21H14',
 pause:'M8 5V19M16 5V19',resume:'M6 3 20 12 6 21Z',retry:'M3 4V10H9M3 10A9 9 0 1 1 4 17',
 tools:'M3 8H21V20H3ZM8 8V4H16V8M3 13H21M10 12V15H14V12',
 daily:'M3 5H21V21H3ZM3 10H21M7 3V7M17 3V7M9 15 11 17 15 13'
};
export const icon=id=>`<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
export function harbor(){
 const towers=repeat(32,i=>{
  const h=10+(i*47%37),x=i*20+3;
  return `<g transform="translate(${x} ${86-h})"><path d="M0 0h14v${h}H0ZM4 0v-4h6v4" fill="currentColor"/>${repeat(Math.floor(h/7),j=>`<path d="M2 ${j*6+4}h3m3 0h4" stroke="${(i+j)%4?'#69e6ff':'#ffd390'}" stroke-width="2" opacity="${(i+j*3)%5/5}"/>`)}</g>`;
 });
 const crane=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})" fill="#0c2342" stroke="#0b213c"><path d="M-6 75 0 4 8 75M-1 3 61 29M0 3-26 30M-43 31H70M-6 45H9L20 75M0 44-17 75" stroke-width="3" fill="none"/><path d="M-39 29H70V35H-39ZM-35 34h16v9h-16ZM4 35H15V45H4Z"/><path d="M45 35V53H53V35M0 2 23 30" fill="none"/><path d="M35 53h28v10H35Z" fill="#ff9262"/><circle cy="2" r="2.2" fill="#fff0ae"/><path d="M7 38h6" stroke="#b9f7ff" stroke-width="3"/></g>`;
 return `<svg class="harbor" aria-hidden="true" viewBox="0 0 640 112" preserveAspectRatio="xMaxYMid slice">
 <defs><radialGradient id="aura"><stop stop-color="#ffedb5"/><stop offset="1" stop-color="#ffc984" stop-opacity="0"/></radialGradient></defs>
 <circle cx="474" cy="47" r="61" fill="url(#aura)" opacity=".65"/><circle cx="474" cy="47" r="25" fill="var(--sun)"/>
 ${repeat(38,i=>`<circle cx="${i*107%637}" cy="${i*17%65}" r="${i%3===0?1:.55}" fill="#fff"/>`)}
 <path d="M0 74 251 58 322 70 370 48 450 68 535 55 605 66 640 48V90H0" fill="#3872a1" opacity=".4"/><g opacity=".65">${towers}</g>
 <path d="M0 84H640V112H0" fill="#103859" opacity=".64"/>
 ${repeat(32,i=>`<path d="M${i*87%630} ${87+i*7%25}h${10+i%7*4}" stroke="${i%2?'#98efff':'#ffc37d'}" opacity=".52"/>`)}
 ${crane(392,27,.8)}${crane(545,3,1.14)}
 <path d="M478 92H640V112H495Z" fill="#0d2141"/><path d="M482 93H640" stroke="#f8ae69" stroke-width="3"/>
 ${repeat(10,i=>`<rect x="${506+i%6*24+(i>5?48:0)}" y="${i>5?72:82}" width="23" height="10" fill="${['#2772a6','#e77660','#219aa4','#eeb352'][i%4]}" stroke="#152e52"/>`)}
 <path d="M338 21q5 0 8 4q3-5 9-5M362 30q5 0 7 4q3-5 7-5" stroke="#092948" stroke-width="2" fill="none"/></svg>`;
}
