"use strict";
const arms={
 '大剑':[0,'先用拔刀斩试探，确认它倒地或卡在收招动作里，再把蓄力留给弱点。'],
 '太刀':[0,'从目标侧面用突刺起手，预留看破斩的气刃槽。连招没结束就先别登龙。'],
 '片手剑':[0,'沿目标外沿打短连段，盾击头部也可以积累昏厥。需要解异常时不用先收刀。'],
 '双剑':[0,'用短距离位移贴住一个部位，乱舞留给大硬直，给下一次闪避留耐力。'],
 '大锤':[1,'边走边蓄力，等它把头送到身前再挥。打头能积累昏厥，别追着尾巴敲。'],
 '狩猎笛':[1,'维持自我强化，在头侧用大范围挥击蹭头，长演奏等怪物倒地再用。'],
 '长枪':[0,'在刺击够得到的位置架盾，接住最后一击后向上刺，别一次耗光耐力。'],
 '铳枪':[0,'表中斩击数值适用于刺击。炮击可以处理硬壳，装填留给它收招的空档。'],
 '斩斧':[0,'斧形态追较高的目标，怪物失衡时再变剑，别在它起跳时把自己锁在长动作里。'],
 '盾斧':[0,'剑模式蹭刀积瓶，护住第一段后确认没有追击，再切斧打大硬直。'],
 '操虫棍':[0,'先用猎虫取红色精华，跳跃用来调位置，落地对准软部位做连续攻击。'],
 '轻弩':[2,'边走边瞄，留一小段弹匣给硬直。装填前先让开怪物正面。'],
 '重弩':[2,'找一条能穿过两个软部位的射线。使用通常弹时瞄准单点，提前安排装填。'],
 '弓':[2,'在有效距离边滑步边瞄同一部位，连射停在还有一次闪避耐力的时候。']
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
 <div class="page-tabs">${[['quick','30 秒速读'],['zones','部位弱点'],['arms','武器选择'],['loot','素材报酬']].map(([k,t])=>`<button data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="panel"></div>
 <div class="sources">${external(m.ref,'部位与报酬')}${external(m.link,'Kiranico')}${external(m.site,'狩猎资料')}${m.guide?external(m.guide,'实战参考'):m.game==='a'?external('https://gamewith.jp/mhwilds/494230','特殊弱点'):''}</div>
 </section>
 <div class="horizon" role="img" aria-label="${games[m.game].scene}"></div>
 </div>`;
 renderPortrait();showPanel();
}
function renderPortrait(){
 $('#portrait').innerHTML=`<div class="artwork ${showCute?'paper':''}">${showCute?doodle(current):picture(current)+peek(current)}<button aria-label="放大图片" class="magnify" data-art="${current.id}">${icon('full')}</button></div>
 <button data-flip>${icon(showCute?'book':'paw')}查看${showCute?(current.game==='r'?'水墨图':'图标'):'萌图'}</button>`;
}
function flip(){showCute=!showCute;renderPortrait()}
function showArt(m){
 const cute=showCute||$('#portrait .peek.visible');
 artbox.innerHTML=`${closeBtn()}<div class="enlarged ${cute?'paper':''}">${cute?doodle(m):picture(m)}</div><div class="legend">${m.name} · ${cute?'猫车指南 AI 同人图':external(m.icon,'图像来源')}</div>`;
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
 const m=current;
 const bonus={
 'w-nergigante':'历战王会突然小跳拍地。普通前爪拍完也要留一次翻滚，别按常规节奏贪刀。',
 'w-velkhana':'历战王的冲刺能把攀附在身上的猎人甩落。等吐息或倒地再用飞翔爪。',
 'a-arkveld':'历战王的伤口恢复更快，确认链刃暴露后及时处理，别一直等全身都出伤口。'
 };
 $('#panel').innerHTML=`<div class="summary">
 <button data-tab="zones"><small>${m.weak==='物理'?'优先选择':'推荐属性'}</small><b>${elements(m.weak)}</b></button>
 <button data-tab="zones"><small>优先攻击</small><b>${icon('target')}${m.aim}</b></button>
 <button data-tab="arms"><small>上手推荐</small><b>${icon('weapon')}${m.weapon}</b></button></div>
 <section class="prose"><h3>${icon('bag')}出发前准备</h3><p>${m.item}</p>
 <h3>${icon('weapon')}怎么打</h3><p>${m.strategy}</p>
 <div class="warning"><h3>看招<span></span>${m.tell}</h3><p>${m.response}</p></div>
 ${bonus[m.id]?`<p class="note">${bonus[m.id]}</p>`:''}</section>`;
}
function showArms(){
 damage=arms[lastWeapon][0];
 $('#panel').innerHTML=`<div class="kit"><span>选一把趁手的武器</span><select id="arm">${Object.keys(arms).map(s=>`<option ${s===lastWeapon?'selected':''}>${s}</option>`).join('')}</select></div>
 <div id="advice"></div>`;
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
function showWeapon(){
 const m=current, [d,tip]=arms[lastWeapon], z=conditionRows(m).sort((a,b)=>b[d+2]-a[d+2]).slice(0,3);
 $('#advice').innerHTML=`<div class="suggest"><h3>${icon('weapon')}${lastWeapon} · ${zoneLabel[d]}肉质</h3>
 ${z.map(r=>`<button class="meter" data-zone="${r[0]}"><b>${r[0]}</b><span><i style="width:${Math.min(100,r[d+2])}%"></i></span><small>${r[d+2]}</small>${icon('right')}</button>`).join('')}
 <p class="pick">${z[0][0]} · ${z[0][1]}　${affinity(z[0])}。</p>
 <p class="note">优先比较「${condition}」下的肉质。缺少该状态时显示基础值或首条记录。点部位查看对应状态。</p></div>
 <div class="prose"><p>${tip}</p><h3>${icon('target')}${m.weapon}打${m.name}的思路</h3><p>${m.strategy}</p><button class="outline" data-tab="zones">查看全部部位 ${icon('right')}</button></div>`;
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
 <h3>从哪一作开始？</h3>
 <p>选中游戏，在搜索框里输入怪物名、昵称、招式或素材。按 / 快速搜索。三部作品及资料片共收录 183 条攻略和 156 张萌图。同种怪物跨作品共用手绘图，在详情的名称下切换作品，就能对照不同的打法。</p>
 <h3>怎么读弱点？</h3>
 <p>推荐属性结合常用目标和战斗阶段选择。物理优先表示高物理武器打起来更省心。斩、打、弹分别对应斩击、打击和弹类伤害，肉质越高越好打。图示按区域归类，不代表精确命中范围。特定任务、强化个体或招式可能改变结果。</p>
 <p>推荐武器是方便上手的一种选择，弩的属性取决于所用弹种。等级取自素材记录，历战王按对应怪物筛选，独立命名的变种单列。收藏留在当前浏览器。</p>
 <h3>资料与图像</h3>
 <p>截至 2026 年 12 月 14 日。怪物名录参考 ${external('https://mhworld.kiranico.com/zh/monsters','世界和冰原')}、${external('https://mhrise.kiranico.com/zh/data/monsters?view=lg','崛起和曙光')}、${external('https://mhwilds.kiranico.com/zh/data/monsters','荒野')}。数值和素材参考 ${external('https://www.mhquery.com/','MHQuery')}，无法确定触发条件的记录标为「状态未明」，仅供对照。历战王名单参考 ${external('https://monsterhunterwiki.org/wiki/Tempered_Monsters','Monster Hunter Wiki')}。</p>
 <p>攻略综合游戏资料、${external('https://gamewith.jp/mhwilds/494230','GameWith')} 以及玩家实战心得整理。各条目下方可打开对应资料。《世界·冰原》的原版图标和《崛起·曙光》的水墨图标由 Kiranico 收录。《荒野》的怪物图标来自 Fextralife 的${external('https://monsterhunterwilds.wiki.fextralife.com/Monsters','荒野图鉴')}。游戏及相关图像权利归各自权利人所有。</p>
 <p>本图鉴为非官方学习作品。题字、封面、地景、卡片底图与萌图采用 AI 绘制。萌图参考同人画风。噗吱猪的蓝白睡衣参考${external('https://www.gamersky.com/handbook/201802/1014202.shtml','《世界》回忆条纹')}，蓝色呆猫参考${external('https://store.steampowered.com/app/2167453/?l=schinese','《崛起》猫系列')}，鹭鹰龙参考${external('https://store.steampowered.com/app/3697020/?l=schinese','《荒野》圣白翼骑装')}。站名优先使用系统行楷，备用字体为马善政毛笔楷书（${external('assets/OFL.txt','字体许可')}）。</p></div>`;
 manual.showModal();
}
