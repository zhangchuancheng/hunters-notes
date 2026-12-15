"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const games={
 w:{name:'世界',scene:'猎人背对我们站在古代树森林的岩台上，穿蓝白条纹睡衣的噗吱猪趴在他肩头回望',exp:'冰原',face:'灭尽龙',short:'MHW',hot:'灭尽龙 黑龙 冰呪龙 煌黑龙',order:'灭尽龙 雷狼龙 冰呪龙 火龙 黑龙 迅龙 雌火龙 轰龙 煌黑龙 金狮子 冥赤龙 雷颚龙 炎王龙 麒麟 角龙 溟波龙 大贼龙 搔鸟 毒妖鸟 土砂龙 泥鱼龙 飞雷龙 蛮颚龙'},
 r:{name:'崛起',scene:'樱花红桥旁，猎人身边的蓝色呆猫回头挥爪',exp:'曙光',face:'泡狐龙',short:'MHR',hot:'怨虎龙 泡狐龙 爵银龙 天彗龙',order:'怨虎龙 泡狐龙 爵银龙 雷狼龙 迅龙 冰狼龙 天廻龙 神秘红光天彗龙 原初形态爵银龙 岚龙 炎王龙 轰龙 冰呪龙 棘龙 黑蚀龙 雌火龙 镰鼬龙王 搔鸟 眠狗龙王 青熊兽'},
 a:{name:'荒野',scene:'天堑沙原的金色草丛中，猎人与身披圣白翼骑装的鹭鹰龙相对而立',exp:'',face:'锁刃龙',short:'MHWs',hot:'锁刃龙 白炽龙 煌雷龙 游星欧米茄',order:'锁刃龙 煌雷龙 波衣龙 白炽龙 黑蚀龙 泡狐龙 海龙 巨戟龙 冻峰龙 狱焰蛸 千刃龙 游星欧米茄 缠蛙 炎尾龙 辟兽 沙海龙'}
};
const data=window.MONSTERS, byID=Object.fromEntries(data.map(m=>[m.id,m]));
// Keep the text heading until the transparent wordmarks are available locally.
function revealBook(){
 document.documentElement.classList.remove('direct');
 const lettering=new Image();
 lettering.onload=()=>{
  document.body.style.setProperty('--lettering',`url("${lettering.src}")`);
  document.body.classList.add('lettered');
 };
 lettering.src=hd?'assets/lettering.png':'assets/web/lettering.webp';
}
const local={
 get(k,def){try{return JSON.parse(localStorage.getItem('field.v1.'+k)??'null')??def}catch{return def}},
 set(k,v){try{localStorage.setItem('field.v1.'+k,JSON.stringify(v));return true}catch{return false}}
};
const saved=new Set(local.get('saved',[]).filter(id=>byID[id]));
let mode='book',game='w',layout=local.get('view','cards'),current=null,tab='quick',returnTo=null,noticeTimer;
const q=$('#query'),kind=$('#kind'),weak=$('#weak'),rank=$('#rank'),reader=$('#reader'),manual=$('#manual'),artbox=$('#artbox');
const shortPart=p=>p.replace(/^[左右]/,'').replace(/（.*?）/g,'');
const norm=v=>String(v).toLowerCase().replace(/[\s・·.,、'’_：:－\-]/g,'').replaceAll('咒','呪').replaceAll('回龙','廻龙').replaceAll('慧龙','彗龙');
const msg=t=>{const el=$('#notice');el.textContent=t;el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),1700)};
for(const m of data){
 const os=games[m.game].order.split(' '),i=os.indexOf(m.name);
 m.order=i<0?1000:i;
 m.search=norm([m.name,m.tags,m.en,m.ja,m.slug,m.species,m.weapon,m.tell,m.response,m.tactic,m.strategy,m.item,m.opening,m.window,m.near,m.down,...m.moves.flat(),...illustratedMoves(m).map(([name])=>name),m.arch?'历战王'+m.name:'',...Object.values(m.loot).flatMap(a=>Object.values(a).flat().map(x=>x[0]))].join('|'));
}
function findScore(m){
 const tokens=q.value.trim().split(/\s+/).map(norm).filter(Boolean);
 if(!tokens.length)return 0;
 if(!tokens.every(t=>m.search.includes(t)))return -1;
 return [m.name,m.en,m.slug,...m.tags.split(',')].map(norm).includes(tokens[0])?3:norm(m.name).includes(tokens[0])?2:norm(m.tags).includes(tokens[0])?1:0;
}
function opts(e,label,values){
 const old=e.value;
 e.replaceChildren(new Option(label,''),...values.map(t=>new Option(t,t)));
 if(values.includes(old))e.value=old;
}
function sel(chosen){return `aria-pressed="${!!chosen}"`}
function tag(m){return `<span class="sp">${m.species}</span>`}
function mark(m){
 const on=saved.has(m.id);
 return `<button class="bookmark" data-fav="${m.id}" ${sel(on)} title="${on?'取消收藏':'收藏'}${m.name}" aria-label="${on?'取消收藏':'收藏'}${m.name}">${icon('save')}</button>`;
}
// The guide and the catalogue can be showing different editions at the same time.
function scenery(g){
 const name={w:'ancient-forest',r:'kamura',a:'windward-plains'}[g];
 const base='assets/web/'+name, alt=games[g].scene;
 if(hd)return `<img alt="${alt}" src="assets/${name}.png">`;
 return `<picture>
  <source media="(max-width:700px)" type="image/avif" srcset="${base}-sm.avif">
  <source media="(max-width:700px)" srcset="${base}-sm.webp">
  <source type="image/avif" srcset="${base}.avif">
  <img alt="${alt}" decoding="async" src="${base}.webp">
 </picture>`;
}
function loadArt(el){
 if(el.dataset.scene){
  el.innerHTML=scenery(el.dataset.scene);
  delete el.dataset.scene;
  return;
 }
 const src=el.dataset.src;
 if(!src)return;
 delete el.dataset.src;
 const img=el.tagName==='IMG'?el:new Image();
 el.classList.add('pending');
 img.onload=()=>{
  if(img!==el)el.style.backgroundImage=`url("${src}")`;
  el.classList.remove('pending');
 };
 img.onerror=()=>el.classList.remove('pending');
 img.src=src;
}
// Watch only the current results. Filtering or changing games removes the old cards.
function artObserver(){
 if(!window.IntersectionObserver)return null;
 return new IntersectionObserver((entries,observer)=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   observer.unobserve(target);
   loadArt(target);
  }
 },{rootMargin:'260px 0px'});
}
const catalogueArt=artObserver(),guideArt=artObserver();
function watchArt(root,observer){
 observer?.disconnect();
 for(const el of root.querySelectorAll('[data-src],[data-scene]')){
  if(observer)observer.observe(el);
  else loadArt(el);
 }
}
function doodleFile(m){
 const source=m.art<0?m.slug:`collection-${Math.floor(m.art/16)}`;
 return hd?`assets/doodles/${source}.png`:`assets/web/doodles/${source}.webp`;
}
function doodle(m,lazy=false){
 let grid='';
 if(m.frame){
  // The space between drawings varies across sheets. Center the measured subject in a square.
  const [x,y,w,h]=m.frame, side=Math.max(w,h);
  const [sw,sh]=Math.floor(m.art/16)===9?[1774,887]:[1254,1254];
  grid=`width:${92*w/side}%;height:${92*h/side}%;background-size:${100*sw/w}% ${100*sh/h}%;background-position:${100*x/(sw-w)}% ${100*y/(sh-h)}%;`;
 }
 const file=doodleFile(m);
 const source=lazy?`data-src="${file}" style="${grid}"`:`style="background-image:url('${file}');${grid}"`;
 return `<span class="doodle" role="img" aria-label="${m.name}的手绘形象"><span class="${m.frame?'tile':'original'}" ${source}></span></span>`;
}
function peek(m){
 return `<span class="peek" data-peek="${m.id}" aria-hidden="true"></span>`;
}
// Only load the drawing after a deliberate hover, and leave the icon visible until it decodes.
document.addEventListener('pointerenter',e=>{
 const area=e.target;
 if(e.pointerType!=='mouse'||!area.matches?.('.poster,.artwork,.cover-area'))return;
 const layer=area.querySelector('[data-peek]');
 if(!layer)return;
 let timer=setTimeout(async()=>{
  if(!layer.isConnected||area.querySelector('.magnify:hover'))return;
  if(!layer.firstChild){
   const m=byID[layer.dataset.peek], img=new Image();
   img.src=doodleFile(m);
   try{await img.decode()}catch{return}
   if(!timer||!layer.isConnected||!area.matches(':hover'))return;
   layer.innerHTML=doodle(m);
  }
  layer.classList.add('visible');
 },500);
 area.addEventListener('pointerleave',()=>{
  clearTimeout(timer);
  timer=null;
  layer.classList.remove('visible');
 },{once:true});
},true);
function picture(m,view='portrait'){
 const url=hd||view==='full'?`assets/icons/${m.ico}`:`assets/web/icons/${m.id}.webp`;
 return `<img class="specimen game-icon" decoding="async" ${view==='card'?'data-src':'src'}="${url}" alt="${m.name}">`;
}
function card(m){
 const label=`${m.name} ${games[m.game].name}`;
 const album=mode==='gallery',line=layout==='lines';
 return `<article class="card${album?' drawn':''}">
 <button class="entry" data-read="${m.id}" aria-label="查看${label}">
  <span class="poster">${album?doodle(m,true):picture(m,'card')+peek(m)}${!line&&!album?`<span class="chip">${m.species}</span>`:''}</span>
  <span class="caption">
   <span class="c-name"><strong class="${m.name.length>=6?'long':''}">${m.name}</strong><small class="${m.en.length>17?'long':''}">${m.en}</small></span>
   ${album||line?tag(m):''}
   <span class="c-info"><span>${m.weak==='物理'?'推荐':'弱点'} ${elements(m.weak)}</span><span class="aim">${icon('target')}${shortPart(m.aim)}</span></span>
   ${line?`<span class="line-weapon">${icon('weapon')}${m.weapon}</span>`:''}
  </span>
 </button>${mark(m)}</article>`;
}
function header(){
 const a=games[game], h=data.find(m=>m.game===game&&m.name===a.face);
 document.body.dataset.game=game;
 const vista=$('main .horizon');
 if(vista.dataset.edition!==game){
  vista.replaceChildren();
  vista.dataset.scene=vista.dataset.edition=game;
 }
 document.body.dataset.mode=mode;
 const [title,sub]={book:['大型怪物图鉴','MONSTER HUNTER'],gallery:['萌龙画册','MONSTER SKETCHBOOK'],saved:['我的收藏','HUNTER’S COLLECTION']}[mode];
 $('#title').textContent=title;
 $('#english').textContent=sub;
 document.title=title+' · '+a.name+' | 猫车指南';
 $('#cover').innerHTML=`<span>${h.name}</span>${icon('right')}${peek(h)}`;
 $('#cover').dataset.read=h.id;
 $('#cover').setAttribute('aria-label','查看封面怪物'+h.name);
 const guests={w:['迅龙','灭尽龙','雷狼龙'],r:['白兔兽','泡狐龙','怨虎龙'],a:['缠蛙','锁刃龙','刺花蜘蛛']};
 $('#sketches').innerHTML=mode==='gallery'?guests[game].map(name=>{
  const m=data.find(x=>x.game===game&&x.name===name);
  return `<button data-read="${m.id}" title="${name}" aria-label="查看${name}">${doodle(m)}</button>`;
 }).join(''):'';
 $('#hot').innerHTML='<span>热门搜索</span>'+a.hot.split(' ').map(t=>`<button data-word="${t}">${t}</button>`).join('');
 $$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.nav===mode?'page':'false'));
 $('#savedTotal').textContent=saved.size||'';
 const types=[...new Set(data.filter(m=>m.game===game).map(m=>m.species))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
 opts(kind,'全部种类',types);
 opts(weak,'弱点属性',['火','水','雷','冰','龙','物理']);
 opts(rank,'全部等级',['下位','上位',...(game==='a'?[]:['大师']),...(game==='r'?[]:['历战王'])]);
 results();
}
function matches(m){
 return (mode!=='saved'||saved.has(m.id))&&(!kind.value||kind.value===m.species)&&(!weak.value||m.weak.includes(weak.value))&&(!rank.value||(rank.value==='历战王'?m.arch:m.loot[rank.value]))&&findScore(m)>=0;
}
function results(){
 const all=data.filter(matches);
 const list=all.filter(m=>m.game===game).sort((a,b)=>findScore(b)-findScore(a)||a.order-b.order||a.name.localeCompare(b.name,'zh-CN'));
 const cnt=g=>all.filter(m=>m.game===g).length;
 const others=Object.keys(games).filter(g=>g!==game&&cnt(g));
 $('.games').innerHTML=Object.entries(games).map(([g,a])=>`<button data-switch="${g}" ${sel(game===g)}>${crest(g)}<span>${a.name}${a.exp?`<em>·</em>${a.exp}`:''}</span><small>${cnt(g)}</small></button>`).join('');
 $('#other').innerHTML=(q.value.trim()||mode==='saved')&&others.length?`<div class="across">其他作品${others.map(g=>`<button data-switch="${g}">${games[g].name} ${cnt(g)} ${icon('right')}</button>`).join('')}</div>`:'';
 const filtered=q.value||kind.value||weak.value||rank.value;
 $('#count').innerHTML=`${compass()}<span>${filtered?'筛选结果':mode==='saved'?'已收藏':mode==='gallery'?'手绘图鉴':'全部怪物'}</span><small>${list.length} 只</small>${filtered?'<button data-clear>清除筛选</button>':''}`;
 const grid=$('#results');
 grid.className=layout;
 grid.innerHTML=list.map(card).join('');
 watchArt($('main'),catalogueArt);
 $('#empty').hidden=!!list.length;
 const noSave=!saved.size&&mode==='saved';
 $('#empty h3').textContent=noSave?'还没有收藏怪物':'当前作品没有匹配的怪物';
 $('#empty p').textContent=noSave?'点一下怪物右上角的书签，就能收藏它的攻略。':others.length?'可以切换到有匹配结果的作品。':'试试缩短关键词，或清除筛选条件。';
 $('#reset').textContent=noSave?'浏览怪物图鉴':others.length?'切换到'+games[others[0]].name:'重置筛选';
 $('#reset').onclick=()=>noSave?navigate('book'):others.length?switchTo(others[0]):clearFilters();
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===layout));
 $$('.filters select').forEach(s=>s.parentElement.classList.toggle('active',!!s.value));
 $('#clear').hidden=!q.value;
 $('.search kbd').hidden=!!q.value;
}
function clearFilters(){q.value=kind.value=weak.value=rank.value='';results()}
function switchTo(g){
 game=g;
 header();
 if(scrollY>$('#works').offsetTop)$('#works').scrollIntoView();
}
function navigate(next){
 if(next==='home'){game='w';next='book'}
 if(next==='saved'&&saved.size&&!data.some(m=>m.game===game&&saved.has(m.id)))game=byID[[...saved][0]].game;
 mode=next; q.value=kind.value=weak.value=rank.value='';
 header();scrollTo(0,0);
}
function favorite(id){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 const stored=local.set('saved',[...saved]);
 $('#savedTotal').textContent=saved.size||'';
 $$(`[data-fav="${id}"]`).forEach(b=>b.outerHTML=mark(byID[id]));
 if(mode==='saved')results();
 msg((saved.has(id)?'已收藏':'已取消收藏')+byID[id].name+(stored?'':'（仅本次打开有效）'));
}
function openEntry(id,replace=false){
 const m=byID[id];
 if(!m)return;
 if(!reader.open)returnTo=document.activeElement;
 current=m;tab='quick';
 if(!replace)history.pushState({entry:true},'',`#${m.id}`);
 else if(location.hash!=='#'+id)history.replaceState(history.state,'',`#${m.id}`);
 showGuide(m);
 if(!reader.open)reader.showModal();
 reader.scrollTop=0;
}
function closeGuide(){
 if(history.state?.entry)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);reader.close()}
}
function syncEntry(){
 const id=location.hash.slice(1);
 if(byID[id])openEntry(id,true);
 else if(reader.open)reader.close();
}
reader.addEventListener('cancel',e=>{e.preventDefault();closeGuide()});
reader.addEventListener('close',()=>{current=null;returnTo?.focus({preventScroll:true})});
window.addEventListener('popstate',syncEntry);
window.addEventListener('hashchange',()=>{if(current?.id!==location.hash.slice(1))syncEntry()});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn){
  if(e.target.tagName==='DIALOG'){
   const a=e.target.getBoundingClientRect();
   if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)e.target===reader?closeGuide():e.target.close();
  }
  return;
 }
 const d=btn.dataset;
 if(d.nav)navigate(d.nav);
 if(d.switch)switchTo(d.switch);
 if(d.view){layout=d.view;local.set('view',layout);results()}
 if(d.word){q.value=d.word;results();$('#works').scrollIntoView()}
 if(d.fav)favorite(d.fav);
 if(d.read)openEntry(d.read);
 if(d.cross)openEntry(d.cross,true);
 if('clear'in d)clearFilters();
 if('help'in d)showManual();
 if('close'in d)btn.closest('dialog')===reader?closeGuide():btn.closest('dialog').close();
 if(d.tab){
  tab=d.tab;showPanel();
  const delta=$('#panel').getBoundingClientRect().top-$('.page-tabs').getBoundingClientRect().bottom;
  if(delta<0)reader.scrollTop+=delta;
 }
 if(d.art)showArt(byID[d.art]);
 if('pose'in d)showMove(+d.pose);
 if(d.zone)setZone(d.zone);
 if(d.area)setArea(d.area);
 if(d.state)setCondition(d.state);
 if(d.drop)showLoot(d.drop);
 if(d.type)chooseType(d.type);
 if('flip'in d)flip();
});
$('#clear').onclick=()=>{q.value='';results();q.focus()};
q.addEventListener('input',results);
for(const s of [kind,weak,rank])s.onchange=results;
$('#search').onsubmit=e=>{e.preventDefault();const found=data.filter(matches).sort((a,b)=>findScore(b)-findScore(a)||(b.game===game)-(a.game===game));if(found.length===1||found.length&&findScore(found[0])===3)openEntry(found[0].id);else $('#works').scrollIntoView()};
document.onkeydown=e=>{
 if(e.key==='/'&&!$('dialog[open]')&&e.target!==q&&!e.metaKey&&!e.ctrlKey){e.preventDefault();q.focus()}
 if(e.key==='Escape'&&e.target===q){q.value='';results();q.blur()}
};
window.addEventListener('scroll',()=>$('#top').hidden=scrollY<580,{passive:true});
$('#top').onclick=()=>scrollTo(0,0);
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const initial=byID[location.hash.slice(1)];
if(initial){
 game=initial.game;
 reader.addEventListener('close',revealBook,{once:true});
}else revealBook();
header();
if(location.hash)syncEntry();
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('图片缓存不可用',e));
 },{once:true});
}
