"use strict";
const arms={
 '大剑':[0,'先收刀绕到侧面，拔刀斩打到@就翻滚收刀。','提早站到@旁再蓄力。跑过来太晚就少蓄一段，别等它站起才挥。'],
 '太刀':[0,'踏步斩接突刺打@，看它转身就向外滚。还没攒出气刃槽，先靠翻滚躲开。','贴近@再打气刃连段。气刃槽够用再打完连段开刃，来不及打完就提前停。'],
 '片手剑':[0,'从侧面突进到@，两次短斩就往外滚。它低头时，也能从侧面盾击头部。','贴住@用连续斩击。目标起身就退，来不及收刀时可保持防御使用道具。'],
 '双剑':[0,'贴近@打一小段，留够向侧面闪开一次的耐力。怪物一转身就停，别原地乱舞。','确认@够得着再开鬼人化乱舞。耐力见底前主动结束鬼人化。'],
 '大锤':[1,'边走边蓄力，等@停住再抡一下，向侧面滚开。没机会打头就别挤到正面。','先到@旁站稳再连续敲击。能打到头时还可以积累昏厥，起身前留出翻滚的时间。'],
 '狩猎笛':[1,'先维持自我强化。在@旁用一次横挥或叩击，再走回侧面。','绕到@旁连续敲击，能打头时顺带积累昏厥。把需要站定的演奏安排在它起身前。'],
 '长枪':[0,'面向来招举盾，等最后一下过去，朝@刺一到两次就重新举盾。抓取和场地大招照打法页撤离。','贴近@连续刺击，短跳调整枪尖方向。起身前留足防御的耐力。'],
 '铳枪':[0,'用刺击试@，硬壳弹刀就改用炮击。它还在连攻就举盾，别边挨打边装填。','弹药够就贴着@打全弹发射，没装好先补弹。部位表里的斩击数值只算刺、劈等直接命中。'],
 '斩斧':[0,'斧形态从侧面上捞或纵斩碰@，落刀后侧移。别在它转身时开始长连段。','能量足够就切剑连续砍@，起身前切回斧形态方便走位。'],
 '盾斧':[0,'用剑模式在@旁打短连段，剑击攒够能量后找空隙装瓶。先挡完整套追击再还手。','有瓶时从@旁切斧打属性解放斩。倒地快结束就别开始长动作，留时间变回剑盾。'],
 '操虫棍':[0,'用猎虫先取红色精华，在@附近打地面连击，抬脚就往外翻滚。','提前补齐精华，站稳对准@连续攻击。已经能打到时不用起跳。'],
 '轻弩':[2,'带能稳定装填、后坐力小的弹种。边横走边瞄@，它转向你就先停火，别在正面换弹。','对着@连续射击。用贯穿弹时，调整角度让弹道从这里沿身体的长轴穿过去。'],
 '重弩':[2,'先离开冲锋的直线，再对准@打一两发。射完留时间侧滚，等它背对你再装填。','单点弹瞄@，贯穿弹找能连续穿过软部位的角度。起身前先结束射击，别把退路堵在墙边。'],
 '弓':[2,'在准星显示合适距离时射@。每轮射两次就观察它的头，至少留一次滑步的耐力。','滑步对准@，确认能站稳再接刚射。耐力条快见底就停下来走动恢复耐力。']
};
let zone,condition,damage,lastWeapon,showCute,dropKind;
const zoneLabel=['斩击','打击','弹伤'];
const closeBtn=()=>`<button class="close" data-close aria-label="关闭">${icon('close')}</button>`;
const external=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ${icon('external')}</a>`;
function showGuide(m){
 showCute=mode==='gallery';
 zone=m.part;
 condition=({nergigante:'白刺',alatreon:'火活性',namielle:'带水','great-jagras':'膨胀',lavasioth:'加热'})[m.slug]||'常态';
 if(!m.zones.some(z=>z[0]===zone&&z[1]===condition))condition=m.zones.find(z=>z[0]===zone)[1];
 lastWeapon=m.weapon;damage=arms[lastWeapon][0];
 dropKind=['大师','上位','下位'].find(n=>m.loot[n]);
 const versions=data.filter(x=>x.slug===m.slug);
 reader.innerHTML=`<div class="reader-top"><div>${crest(m.game)}<span>猫车指南</span>${icon('right')}<b>${games[m.game].name}${games[m.game].exp?' · '+games[m.game].exp:''}</b></div>
 <div>${mark(m)}${closeBtn()}</div></div>
 <div class="page" data-edition="${m.game}">
 <aside>
   <div id="portrait"></div>
   <div class="identity"><div class="id-top"><h2 id="reader-title">${m.name}</h2><p>${m.en}</p></div>
   <div class="meta">${tag(m)}${['下位','上位','大师'].filter(k=>m.loot[k]).map(k=>`<span>${k}</span>`).join('')}${m.arch?'<span>历战王</span>':''}</div>
   ${versions.length>1?`<div class="versions">${versions.map(x=>`<button data-cross="${x.id}" ${sel(x.id===m.id)}>${games[x.game].name}</button>`).join('')}</div>`:''}
   </div>
 </aside>
 <section class="details">
 <div class="page-tabs">${[['quick','实战打法'],['zones','部位弱点'],['arms','武器选择'],['loot','素材报酬']].map(([k,t])=>`<button data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="panel"></div>
 <div class="sources">${m.guide?external(m.guide,m.id==='a-arkveld'?'萌新hiki · 太刀实战':'实战参考'):''}${external(m.source,m.id==='a-arkveld'?'GameWith · 招式演示':'招式资料（日文）')}${external(m.ref,'部位与报酬')}${external(m.link,'Kiranico')}${external(m.site,'狩猎资料')}</div>
 </section>
 <div class="horizon" data-scene="${m.game}"></div>
 </div>`;
 watchArt(reader,guideArt);
 renderPortrait();showPanel();
}
function renderPortrait(){
 $('#portrait').innerHTML=`<div class="artwork ${showCute?'paper':''}">${showCute?doodle(current):picture(current)+peek(current)}<button aria-label="放大图片" class="magnify" data-art="${current.id}">${icon('full')}</button></div>
 <button data-flip>${icon(showCute?'book':'paw')}查看${showCute?(current.game==='r'?'水墨图':'图标'):'萌图'}</button>`;
}
function flip(){showCute=!showCute;renderPortrait()}
function showArt(m){
 const cute=showCute||$('#portrait .peek.visible');
 artbox.setAttribute('aria-label','查看怪物大图');
 artbox.innerHTML=`${closeBtn()}<div class="enlarged ${cute?'paper':''}">${cute?doodle(m):picture(m,'full')}</div><div class="legend">${m.name} · ${cute?'猫车指南 AI 同人图':external(m.icon,'图像来源')}</div>`;
 artbox.showModal();
}
// Zero links to the main warning. Other numbers refer to the game's own move list.
function illustratedMoves(m){
 if(!m.illustration)return [];
 return m.illustration.panels.map(([n,name,tip])=>[name,tip,...(n?m.moves[n-1]:[m.tell,m.response])]);
}
function moveFile(m){
 const file=m.illustration.file;
 return !hd&&file==='arkveld-moves.png'?'assets/web/doodles/arkveld-moves.webp':'assets/doodles/'+file;
}
function pose(m,i){
 const {size:[sw,sh],panels}=m.illustration;
 const [,,,x,y,w,h]=panels[i];
 // Center the measured artwork without stretching it to the proportions of the tile.
 const width=Math.max(w,h*1.5);
 const bounds=`width:${100*w/width}%;height:${150*h/width}%;background-size:${100*sw/w}% ${100*sh/h}%;background-position:${100*x/(sw-w)}% ${100*y/(sh-h)}%`;
 return `<span class="pose" aria-hidden="true"><span style="background-image:url(${moveFile(m)});${bounds}"></span></span>`;
}
function moveGrid(m,frames){
 return `<h3 class="move-title">${icon('target')}看动作，找机会<small>${icon('full')}点图看拆招</small></h3>
 <div class="move-grid">${frames.map(([name,tip],i)=>`
  <button data-pose="${i}" aria-haspopup="dialog">${pose(m,i)}<b>${name}</b><span>${tip}</span></button>`).join('')}
 </div>`;
}
function showMove(i){
 const m=current,frames=illustratedMoves(m);
 artbox.setAttribute('aria-label',m.name+'动作图解');
 artbox.innerHTML=`<div class="move-book">
  ${closeBtn()}<div class="move-pages" aria-live="polite">
   ${frames.map(([name,,cue,answer],n)=>`
    <section class="move-page"><h2>${m.name} · ${name}</h2>${pose(m,n)}<h3>${cue}</h3><p>${answer}</p></section>`).join('')}
  </div>
  <div class="move-nav"><button data-prev>${icon('left')}上一张</button><span></span><button data-next>下一张${icon('right')}</button></div>
 </div>`;
 function turn(delta){
  i=(i+delta+frames.length)%frames.length;
  $$('.move-page').forEach((page,n)=>page.setAttribute('aria-hidden',n!==i));
  $('.move-nav span').textContent=`${i+1} / ${frames.length}`;
  artbox.scrollTop=0;
 }
 $('.move-book [data-prev]').onclick=()=>turn(-1);
 $('.move-book [data-next]').onclick=()=>turn(1);
 $('.move-book').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   turn(e.key==='ArrowLeft'?-1:1);
  }
 };
 turn(0);
 artbox.showModal();
}
function showPanel(){
 $$('.page-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 if(tab==='quick')showQuick();
 if(tab==='zones')showZones();
 if(tab==='arms')showArms();
 if(tab==='loot')showLoot(dropKind);
}
function showQuick(){
 const m=current,custom=lastWeapon!==m.weapon;
 const frames=illustratedMoves(m);
 const notes=`<div class="warning"><h3>当心<span></span>${m.tell}</h3><p>${m.response}</p></div>
 ${frames.length?'':`<h3>${icon('target')}看动作，找机会</h3>`}
 ${m.moves.map(([cue,answer])=>`<section class="move"><h4>${cue}</h4><p>${answer}</p></section>`).join('')}`;
 const bonus={
 'w-nergigante':'历战王常在普通拍爪后接突然的小跳重砸。第一掌打空也先留一次翻滚，等小跳落地再反击。',
 'w-velkhana':'历战王冲刺能甩落身上的猎人。等它开始吐息或倒地才用飞翔爪。',
 'a-arkveld':'打历战王锁刃龙时，伤口愈合得快。看到翅膀上有伤口，趁它收招就用集中弱点攻击破掉，留到下次倒地可能已经晚了。'
 };
 $('#panel').innerHTML=`<div class="summary">
 <button data-tab="zones"><small>${m.weak==='物理'?'优先选择':'推荐属性'}</small><b>${elements(m.weak)}</b></button>
 <button data-tab="zones"><small>重点部位</small><b>${icon('target')}${m.aim}</b></button>
 <button data-tab="arms"><small>${custom?'当前武器':'上手推荐'}</small><b>${icon('weapon')}${lastWeapon}</b></button></div>
 <section class="prose hunt">
 ${frames.length?moveGrid(m,frames):''}
 ${custom?`<h3>${icon('weapon')}${lastWeapon}怎么打</h3>${practice(m)}`:''}
 <h3>${icon('weapon')}${custom?'开局示范':'第一轮怎么打'} · ${m.weapon}</h3><p class="opening">${m.opening}</p>
 <section class="tactic"><h4>${m.tactic}</h4><p>${m.strategy}</p></section>
 ${m.id==='a-arkveld'&&!custom?`<p class="finish"><strong>倒地后</strong>　${longOpening(m)}</p>`:''}
 <h3>${icon('bag')}出发前准备</h3>
 ${m.id==='a-arkveld'?'<p><strong>选太刀</strong>　锁翼刃在常态下不吃属性伤害。同档的太刀里，挑物理攻击高的那把。</p>':''}
 <p><strong>${m.item}</strong>　${m.prep}</p>
 ${frames.length?`<details class="move-notes"><summary>招式详解（文字版）${icon('down')}</summary>${notes}</details>`:notes}
 ${bonus[m.id]?`<p class="note">${bonus[m.id]}</p>`:''}
 <button class="outline" data-tab="arms">换一把武器看打法 ${icon('right')}</button></section>`;
}
function showArms(){
 damage=arms[lastWeapon][0];
 $('#panel').innerHTML=`<div class="kit"><label for="arm">我用的武器</label><select id="arm">${Object.keys(arms).map(s=>`<option ${s===lastWeapon?'selected':''}>${s}</option>`).join('')}</select></div>
 <div id="advice" aria-live="polite"></div>`;
 $('#arm').onchange=e=>{lastWeapon=e.target.value;damage=arms[lastWeapon][0];showWeapon()};
 showWeapon();
}
function conditionRows(m){
 const base=new Map();
 for(const row of m.zones){
  const [p,s]=row;
  if(!base.has(p)||s==='常态'&&base.get(p)[1]!==condition||s===condition)base.set(p,row);
 }
 return [...base.values()];
}
function affinity(row){
 const values=row.slice(5),best=Math.max(...values);
 const names=[...'火水雷冰龙'].filter((_,i)=>values[i]===best);
 if(!best)return '五种属性都无效，优先打物理伤害';
 if(names.length===5)return `五种属性肉质相同，均为 ${best}`;
 return `${names.join('、')}属性肉质最高（${best}）`;
}
function longOpening(m){
 if(m.id==='a-arkveld'&&lastWeapon==='太刀')return `对准${m.down}。还没到红刃，长按气刃斩蓄满，松手打大回旋再升一级。已经是红刃，就用气刃突刺接兜割。`;
 return arms[lastWeapon][2].replaceAll('@',m.down);
}
function practice(m){
 const first=m.id==='a-arkveld'&&lastWeapon==='太刀'
  ?`用突刺打${m.near}，差半步就用踏步斩。锁链开始往回收就停，别追着链尖跑到它脸前。`
  :arms[lastWeapon][1].replaceAll('@',m.near);
 const siege=m.id==='w-zorah-magdaros';
 return `<div class="move"><h4>出手机会 · ${m.window}</h4><p>${first}</p></div>
 <div class="move"><h4>${siege?'转移到屏障后':'确认倒地后'}</h4><p>${siege?'各武器都优先操作大炮和拘束弹。等它靠近船头再用击龙枪。':longOpening(m)}</p></div>`;
}
function showWeapon(){
 const m=current,[d]=arms[lastWeapon];
 const z=conditionRows(m).sort((a,b)=>b[d+2]-a[d+2]).slice(0,3);
 const best=z[0];
 $('#advice').innerHTML=`<div class="prose practice">
 <h3>${icon('weapon')}${lastWeapon}打${m.name}</h3>
 ${practice(m)}
 ${lastWeapon===m.weapon?`<div class="move"><h4>${m.tactic}</h4><p>${m.strategy}</p></div>`:''}
 <button class="outline" data-tab="quick">回到实战打法 ${icon('right')}</button>
 </div>
 <div class="suggest"><h3>${icon('target')}${lastWeapon} · ${zoneLabel[d]}肉质</h3>
 ${z.map(r=>`<button class="meter" data-zone="${r[0]}"><b>${r[0]}</b><span><i style="width:${Math.min(100,r[d+2])}%"></i></span><small>${r[d+2]}</small>${icon('right')}</button>`).join('')}
 <p class="pick">${best[0]} · ${best[1]}　${affinity(best)}。</p>
 <p class="note">同一招命中时，这个数越大，物理伤害通常越高。实战还要看部位是否够得到、能否破坏或打倒怪物。优先比较「${condition}」下的数值，没有对应状态时用基础值或首条记录。</p></div>
 <button class="outline" data-tab="zones">查看全部部位 ${icon('right')}</button>`;
}
const areas=[
 ['头颈',/头|颈|角|舌|下颚|嘴巴|鼻|吻部|喉部|伞|鬃毛|触角/],
 ['前肢',/前|爪|腕部|腕间膜|左臂|右臂|臂刃|手臂|冰块|触手|棘/],
 ['翼背',/翅|翼|背|鳍|壳|外套膜/],
 ['尾部',/尾|臀部|毒刺|花瓣/],
 ['后肢',/腿|后|下半身|足/],
 ['躯干',/.*/]
];
const areaOf=p=>areas.find(([a,r])=>r.test(p.replace(/（露出[前后]）/g,'')))[0];
function shape(m){
 // A schematic grouped by anatomy, independent of the pose of the cover photograph.
 const bird=m.species==='鸟龙种',crab=m.species==='甲壳种'||m.species==='钳角种'||m.slug==='omega-planetes',fish=['海龙种','鱼龙种'].includes(m.species),oct=m.species==='头足种',beast=m.species==='牙兽种'||m.species==='遗存种',long=fish||m.slug.includes('serpent');
 const parts=new Set(m.zones.map(z=>areaOf(z[0])));
 const active=areaOf(zone);
 const chunks={
 '尾部':crab||oct?'M224 78Q291 45 290 86Q280 119 237 124L211 107Z':`M216 81 Q266 83 310 ${long?124:87} Q354 ${long?148:104} 383 58 Q374 ${long?205:143} 287 126 L220 110Z`,
 '后肢':crab?'M210 92L295 72L314 151L276 104L235 125L262 118L274 152L228 140Z':`M200 88L241 97 236 123 253 139 245 158 209 158 217 146 219 141 192 124 178 106Z`,
 '躯干':'M94 83Q131 49 201 69L236 86 200 108 191 128 125 132 91 109Z',
 '翼背':parts.has('翼背')&&m.zones.some(z=>/翅|翼/.test(z[0]))&&!oct?`M121 81L141 31 194 8 277 10 229 23 196 44 291 31 264 53 251 77 Q209 52 151 100Z`:`M112 77L134 55 146 65 158 39 171 56 184 27 201 51 216 34 224 61 242 70 241 93 175 79Z`,
 '前肢':oct?`M96 94 Q78 157 15 136 Q46 174 105 136Q147 178 202 128Q269 176 341 130 Q290 141 232 104L207 106Q160 160 173 103L152 102Q139 145 124 92Z`:crab?'M133 91L77 123 34 107 10 131 24 159 59 164 48 146 92 148 116 127 152 113Z':'M110 86L143 95L155 122L130 148L138 159 98 159 110 141 119 122 106 113Z',
 '头颈':oct?'M93 87Q65 9 152 19Q240 18 213 102L166 118 120 105Z':`M118 83L83 57 61 36 61 56 35 48 42 68 19 84 8 105 48 106 32 117 67 114 83 94 107 112Z`
 };
 if(beast){chunks['头颈']='M125 87L84 52 87 41 64 54 36 41 39 65 17 92 26 115 59 117 80 102 110 115Z'}
 if(bird)chunks['头颈']='M125 87L80 41 84 21 55 38 40 31 40 50 20 62 6 88 42 77 28 91 67 78 86 109Z';
 return `<svg class="anatomy" viewBox="0 0 395 178" aria-label="按身体区域筛选肉质" role="group">
 ${Object.entries(chunks).map(([a,d])=>!parts.has(a)&&!['头颈','躯干','后肢','前肢'].includes(a)?'':`<path ${parts.has(a)?`tabindex="0" role="button" aria-label="${a}" data-body="${a}"`:''} class="${active===a?'hot':''}" d="${d}"><title>${a}</title></path>`).join('')}
 <circle cx="${oct?132:53}" cy="${oct?72:bird?57:78}" r="3.8" fill="#12211f"/></svg>`;
}
function setZone(name){
 zone=name;
 if(!current.zones.some(z=>z[0]===name&&z[1]===condition))condition=current.zones.find(z=>z[0]===name)[1];
 tab='zones';showPanel();
 const pos=$('.conditions').getBoundingClientRect().top-$('.page-tabs').getBoundingClientRect().bottom;
 if(pos<0)reader.scrollTop+=pos-10;
}
function setCondition(s){condition=s;showZones()}
function setArea(a){
 const best=conditionRows(current).filter(z=>areaOf(z[0])===a).sort((x,y)=>y[2+damage]-x[2+damage])[0];
 if(best)setZone(best[0]);
}
function chooseType(type){damage=+type;showZones()}
function showZones(){
 const m=current, names=[...new Set(m.zones.map(z=>z[0]))],groups=[...new Set(names.map(areaOf))],chosen=m.zones.filter(z=>z[0]===zone),row=chosen.find(z=>z[1]===condition)||chosen[0];
 const val=row.slice(2), kinds=['斩','打','弹','火','水','雷','冰','龙'];
 $('#panel').innerHTML=`<div class="weak-layout">
 <div class="map"><div class="scheme">${shape(m)}<small>部位示意</small></div>
 <div class="group-controls">${groups.map(g=>`<button data-area="${g}" ${sel(areaOf(zone)===g)}>${g}</button>`).join('')}</div></div>
 <div class="parts">${names.filter(p=>areaOf(p)===areaOf(zone)).map(p=>`<button data-zone="${p}" ${sel(zone===p)}>${p}</button>`).join('')}</div>
 <div class="conditions"><h3>${zone}</h3><span>${chosen.map(z=>`<button data-state="${z[1]}" ${sel(row===z)}>${z[1]}</button>`).join('')}</span></div>
 <div class="scores">${val.map((v,i)=>`<div class="${i===damage?'best':''}"><span>${i<3?kinds[i]:element(kinds[i])}</span><b>${v}</b></div>`).join('')}</div>
 <p class="pick" aria-live="polite">${affinity(row)}。</p>
 <p class="note">肉质越高越好打，0 表示无效。切换斩、打、弹可重排下方部位。</p>
 <div class="types">${zoneLabel.map((a,i)=>`<button data-type="${i}" ${sel(damage===i)}>${a}</button>`).join('')}</div>
 <div class="allparts">${conditionRows(m).sort((a,b)=>b[damage+2]-a[damage+2]).map(z=>`<button data-zone="${z[0]}" ${sel(z[0]===zone)}><span>${z[0]}</span><small>${z[1]}</small><b>${z[damage+2]}</b>${icon('right')}</button>`).join('')}</div></div>`;
 $$('.anatomy [data-body]').forEach(p=>{
   p.onclick=()=>setArea(p.dataset.body);
   p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setArea(p.dataset.body)}};
 });
}
function showLoot(rank){
 dropKind=rank;
 const pool=current.loot[rank];
 $('#panel').innerHTML=`<div class="loot"><div class="types">${['下位','上位','大师'].filter(v=>current.loot[v]).map(v=>`<button data-drop="${v}" ${sel(v===rank)}>${v}</button>`).join('')}</div>
 <p class="note">这里显示单项报酬的抽取概率。同类来源可能合并了多个部位或掉落池，数值不一定合计为 100%。</p>
 <input id="mat" placeholder="筛选素材名称" aria-label="筛选素材名称" type="search"><div id="matches"></div></div>`;
 function filter(){
  const term=norm($('#mat').value);
  $('#matches').innerHTML=Object.entries(pool).map(([k,items])=>[k,items.filter(([n])=>norm(n).includes(term))]).filter(([k,v])=>v.length).map(([k,v],i)=>`<details ${i===0||term?'open':''}><summary>${k}<small>${v.length} 项</small>${icon('down')}</summary>${v.map(([n,count,chance])=>`<div><span>${n}</span><small>× ${count}</small><b>${chance}</b></div>`).join('')}</details>`).join('')||'<p>这个等级下没有符合的素材。</p>';
 }
 $('#mat').oninput=filter; filter();
}
function showManual(){
 manual.innerHTML=`${closeBtn()}<div class="prose">
 <h2 id="about-title">图鉴说明</h2>
 <h3>图片画质</h3>
 <p>${hd?'当前为高清版，使用原始图片，首次加载需要更多流量。':'当前为快速版，图片按需加载，点开放大图标可以查看原图。'} <a href="${hd?'./index.html':'?hd=1'}">切换到${hd?'快速版':'高清版'}</a></p>
 <h3>从哪一作开始？</h3>
 <p>选中游戏，在搜索框里输入怪物名、昵称、招式或素材。可以把几个词用空格隔开，例如「灭尽龙 白刺」。按 / 快速搜索。三部作品及资料片共收录 183 条攻略，萌龙画册收录 156 张萌图。</p>
 <h3>刚才那招怎么躲？</h3>
 <p>在「实战打法」的四格图里，点开最像刚才那一招的图，看它出手前有什么征兆、往哪躲、什么时候还手。下方的「招式详解（文字版）」可以展开查看全部招式。同一只怪在不同作品里有各自的动作图，点怪物名下方的作品就能切换。</p>
 <p>这 732 格由 AI 参考萌龙画册绘制，方便认招。攻击范围和翻滚时机以游戏里的实际动作为准。</p>
 <h3>怎么读弱点？</h3>
 <p>推荐属性结合常用目标和战斗阶段选择。物理优先表示高物理武器打起来更省心。斩、打、弹分别对应斩击、打击和弹类伤害，肉质越高越好打。图示按区域归类，不代表精确命中范围。特定任务、强化个体或招式可能改变结果。</p>
 <p>「实战打法」用一把推荐武器演示第一轮。想用自己熟悉的武器，可在「武器选择」里换，查看出手时机和倒地后的目标。弩的属性取决于所用弹种。等级取自素材记录，历战王按对应怪物筛选，独立命名的变种单列。收藏留在当前浏览器。</p>
 <h3>资料与图像</h3>
 <p>怪物名录参考 ${external('https://mhworld.kiranico.com/zh/monsters','世界和冰原')}、${external('https://mhrise.kiranico.com/zh/data/monsters?view=lg','崛起和曙光')}、${external('https://mhwilds.kiranico.com/zh/data/monsters','荒野')}。数值和素材参考 ${external('https://www.mhquery.com/','MHQuery')}，无法确定触发条件的记录标为「状态未明」，仅供对照。历战王名单参考 ${external('https://monsterhunterwiki.org/wiki/Tempered_Monsters','Monster Hunter Wiki')}。</p>
 <p>攻略综合游戏资料、${external('https://gamewith.jp/mhwilds/494230','GameWith')}、Game8 和玩家实战心得整理。各条目下方可打开对应资料。《世界·冰原》的原版图标和《崛起·曙光》的水墨图标由 Kiranico 收录。《荒野》的怪物图标来自 Fextralife 的${external('https://monsterhunterwilds.wiki.fextralife.com/Monsters','荒野图鉴')}。游戏及相关图像权利归各自权利人所有。</p>
 <p>本图鉴为非官方学习作品。题字、封面、地景、卡片底图与萌图采用 AI 绘制。萌图参考同人画风。噗吱猪的蓝白睡衣参考${external('https://www.gamersky.com/handbook/201802/1014202.shtml','《世界》回忆条纹')}，蓝色呆猫参考${external('https://store.steampowered.com/app/2167453/?l=schinese','《崛起》猫系列')}，鹭鹰龙参考${external('https://store.steampowered.com/app/3697020/?l=schinese','《荒野》圣白翼骑装')}。站名优先使用系统行楷，备用字体为马善政毛笔楷书（${external('assets/OFL.txt','字体许可')}）。</p></div>`;
 manual.showModal();
}
