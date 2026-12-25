// The symbol stays independent of the sprite so every color has a stable shape
// on the conveyor, on the truck readout and while the crate is in flight.
const marks={
 R:'M12 2a10 10 0 1 0 .01 0Z',
 B:'M12 0 24 12 12 24 0 12Z',
 Y:'M12 1 24 22H0Z',
 G:'M2 2h20v20H2Z',
 P:'M12 0Q14 10 24 12Q14 14 12 24Q10 14 0 12Q10 10 12 0Z',
 O:'M12 0 24 9 19 23H5L0 9Z'
};
export const mark=code=>`<svg class="stamp" aria-hidden="true" viewBox="0 0 24 24"><path d="${marks[code]}"/></svg>`;
export const art=(type,cell)=>`<i aria-hidden="true" class="${type}-art pic-${cell}"></i>`;
export const coin=art('power','coin');
export const heading=(page,kicker,title)=>`<div class="section-head">
 <div><p class="eyebrow">${kicker}</p><h1 class="view-title">${title}</h1></div>
 ${art('nav',page)}</div>`;
export const lock=`<svg aria-hidden="true" class="padlock" viewBox="0 0 20 22">
 <path d="M5 10V7a5 5 0 0 1 10 0v3" stroke="currentColor" fill="none" stroke-width="3"/>
 <rect x="1" y="9" width="18" height="13" rx="3" fill="currentColor"/>
 <path d="M10 13v5" stroke="#09213d" stroke-width="3" stroke-linecap="round"/></svg>`;
