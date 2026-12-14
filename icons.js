"use strict";
const marks={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 save:'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5Z',
 paw:'M8 19c-4 1-5-3-3-5l4-4q3-3 6 0l4 4c2 2 1 6-3 5l-4-1z M4.6 8Q3 5 2 7t1 3q2 .3 1.6-2Zm14.8 0Q21 5 22 7t-1 3q-2 .3-1.6-2ZM10 5C9 1 6 2 7 5s4 3 3 0Zm4 0c1-4 4-3 3 0s-4 3-3 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.5',
 close:'M5 5l14 14M5 19 19 5',
 search:'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5L22 22',
 up:'m5 14 7-7 7 7',down:'m6 9 6 6 6-6',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',
 claw:'m4 19 1-8 6-8-3 9-4 7Zm6 2 2-10 5-7-2 9-5 8Zm6 0 2-9 4-6-2 9-4 6Z',
 rank:'m3 6 9 4 9-4M3 11l9 4 9-4M3 16l9 4 9-4',
 element:'m12 2 5 7-5 7-5-7zM4 10l-2 4 5 7 3-4m10-7 2 4-5 7-3-4',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM12 1v5m0 12v5M1 12h5m12 0h5',
 time:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 1h6m-3 0v4m6 2 2-2m-8 4v5l3 2',
 external:'M13 4h7v7m0-7-9 9m-2-8H4v15h15v-5',
 full:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
 weapon:'m8 13 9-10 5-1-1 5-10 9M5 11l8 8m-5-3-6 6m0-3 3 3',
 bag:'M5 21H3V10l5-5h8l5 5v11H5ZM9 5V2h6v3M7 13h10v8H7Zm0 3h10',
 globe:'M12 1v22M1 12h22M9 9l3-6 3 6 6 3-6 3-3 6-3-6-6-3ZM5 6a9 9 0 0 1 3-2m8 0a9 9 0 0 1 3 2m0 12a9 9 0 0 1-3 2M8 20a9 9 0 0 1-3-2',
 chevron:'M2 12h19m-6-6 6 6-6 6',check:'m4 13 5 5L21 5'
};
function icon(name,cls=''){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" class="line ${cls}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${marks[name]}"/></svg>`;
}
const sigils={
 火:['#ad4021','M11 1C12 8 4 8 6 14c-2-1-2-3-2-4C-1 20 10 24 13 22c-7-3-3-7 0-10 0 4 5 5 1 10C21 20 24 13 17 7c1 3 0 4-1 4 1-5-2-8-5-10Z'],
 水:['#226288','M12 1C9 7 4 11 4 15a8 8 0 1 0 16 0c0-4-5-8-8-14Zm-5 13c0 2 2 4 5 5-4 2-7-2-5-5Z'],
 雷:['#8e5900','M14 1 3 14h7l-2 9 13-14h-8l4-8Z'],
 冰:['#206d87','M11 1h2v4l3-2v2l-3 2v3l3-2 1-4 2 1v2l3-1 1 2-4 2 3 1-1 2-5-2-2 1 3 2 4-1 1 2-3 1 4 2-2 2-3-2v3l-2-1-1-4-2-2v3l3 2v2l-3-1v3h-2v-3l-3 1v-2l3-2v-3l-2 2-1 4-2 1v-3l-3 2-2-2 4-2-3-1 1-2 4 1 3-2-2-1-5 2-1-2 3-1-4-2 1-2 3 1V5l2-1 1 4 3 2V7L8 5V3l3 2Z'],
 龙:['#77456d','M1 3l8 4 3-6 2 6 8-4-3 6-5 1 6 3-5 3-2 5-5-1-2-3 5 1-2-4-6 2 3-6-4-2zm7 6 1 3 3-2Z']
};
function element(e){
 if(e==='物理')return `<span class="el normal">${icon('weapon')}物理</span>`;
 const [color,d]=sigils[e];
 return `<span class="el" style="--el:${color}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="${d}"/></svg>${e}</span>`;
}
function elements(s){return s==='物理'?element(s):[...s].map(element).join('')}
function compass(){
 const arm='<path d="m28 9 2 15-2 4-2-4z" transform="rotate(45 28 28)" fill="currentColor"/><path fill="#f5e9ce" d="m28 1 5 22-5 5-5-5z"/><path fill="currentColor" d="M28 1v27l-5-5z"/>';
 return `<svg aria-hidden="true" class="compass" viewBox="0 0 56 56" fill="none" stroke="currentColor">
  <circle cx="28" cy="28" r="20"/><circle cx="28" cy="28" r="17" stroke-dasharray="1 2"/>
  ${[0,90,180,270].map(a=>`<g transform="rotate(${a} 28 28)">${arm}</g>`).join('')}
  <circle cx="28" cy="28" r="2" fill="#f5e9ce"/>
 </svg>`;
}
function crest(g){
 const spokes=d=>Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i} 24 24)" d="${d}"/>`).join('');
 const antler='M24 2 17 11l-1 7-6-8-5 3 4 14 10 6-2-6-5-5-1-5 6 6 6 2-2-10 3-5zm-5 35-10-6 4 8 10 6 1-16-4 1z';
 const motifs={
  w:`<g stroke="currentColor" stroke-width="1.8" fill="none">${spokes('M24 24V3m-4 4 4-5 4 5-4 5zm-2 3 6 6 6-6')}</g><path d="M24 18l6 6-6 6-6-6z"/>`,
  r:`${spokes('m16 12 1-7 5 5L26 0l5 11Q23 7 16 12Z')}<path d="M26 24q1-5-4-3c-6 3 0 11 6 7 9-6-1-20-11-12C5 27 23 44 33 29c2-2 3-6 3-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  a:`<path d="${antler}"/><path transform="translate(48) scale(-1 1)" d="${antler}"/>`
 };
 return `<svg viewBox="0 0 48 48" class="crest" fill="currentColor" aria-hidden="true">${motifs[g]}</svg>`;
}
