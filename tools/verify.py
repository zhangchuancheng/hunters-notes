"""Offline browser checks for the local guide. Requires Playwright and Chrome."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent.parent
url=(root/'index.html').as_uri()
chrome=Path(os.getenv('LOCALAPPDATA',Path.home()/'AppData/Local'))/'Google/Chrome/Application/chrome.exe'
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,**({'executable_path':str(chrome)} if chrome.exists() else {}))
 ctx=browser.new_context(offline=True,viewport={'width':1440,'height':900})
 pg=ctx.new_page()
 pg.on("pageerror",lambda e:errors.append(str(e)))
 pg.on("console",lambda c:errors.append(c.text) if c.type=='error' else None)
 pg.on("requestfailed",lambda r:errors.append(r.url) if r.failure!='net::ERR_ABORTED' else None)
 initial_requests=[]
 def collect(req):initial_requests.append(req.url)
 pg.on('request',collect)
 pg.set_default_timeout(5000)
 pg.goto(url)
 def click(s):pg.locator(s).first.click()
 def count(s):return pg.locator(s).count()
 def visible(s):pg.wait_for_selector(s,state='visible')
 def hidden(s):pg.wait_for_selector(s,state='hidden')
 def esc(s):
  pg.keyboard.press('Escape')
  hidden(s)
 def switch(g):click('.games [data-switch='+g+']')
 def page(name):click('[data-nav='+name+']')
 def tab(name):click('.page-tabs [data-tab='+name+']')
 def size(width):pg.set_viewport_size(dict(width=width,height=844))
 def check():
  if errors:raise AssertionError(errors[:6])
 def preview(area):
  pg.locator(area).hover()
  pg.wait_for_function("s=>getComputedStyle(document.querySelector(s)).opacity==='1'",arg=area+' .peek')
  assert pg.locator(area+' .peek').evaluate("""layer=>{
   const m=byID[layer.dataset.peek], art=layer.querySelector('.doodle');
   return art.outerHTML===doodle(m) && Math.abs(art.clientWidth-art.clientHeight)<2;
  }""")
 assert count('.entry')==71
 brand='猫车指南'
 assert pg.inner_text('.brand span')==pg.inner_text('footer span:first-of-type')==brand
 assert pg.title().endswith(brand)
 pg.wait_for_function("() => document.querySelector('.poster .game-icon')?.naturalWidth>0")
 pg.remove_listener('request',collect)
 assert any(f.endswith('/web/cover-w.webp') for f in initial_requests),initial_requests
 assert not any(any(s in f for s in ('ancient-forest','collection-','moves-','expeditions.png')) for f in initial_requests)
 assert pg.evaluate("!hd && $$('.poster img[data-src]').length>40 && !$('main .horizon img')")
 img=pg.evaluate("""async ()=>{
  const files=new Set(['guild.svg','corner.svg','brush.svg','expeditions.png','atlas-paper.png','journal.png','lettering.png','ancient-forest.png','kamura.png','windward-plains.png'].map(f=>'assets/'+f));
  for(const name of ['cover-w','cover-r','cover-a','journal','atlas-paper','ancient-forest','kamura','windward-plains']){
    for(const suffix of ['','-sm']){
      files.add('assets/web/'+name+suffix+'.webp');
      if(['ancient-forest','kamura','windward-plains'].includes(name))files.add('assets/web/'+name+suffix+'.avif');
    }
  }
  files.add('assets/web/lettering.webp');
  const sheets=new Map(),rects=new Set();
  for(const m of data){
    files.add('assets/icons/'+m.ico);
    files.add('assets/web/icons/'+m.id+'.webp');
    files.add(doodleFile(m));
    const {file,size,panels}=m.illustration;
    files.add('assets/doodles/'+file);
    const src=moveFile(m);
    files.add(src);sheets.set(src,size);
    for(const [,,,x,y,w,h] of panels){
      const rect=[src,x,y,w,h].join('|');
      if(rects.has(rect)||Math.min(w,h)<80)throw Error('Invalid tile '+m.id+' '+rect);
      rects.add(rect);
    }
    if(!m.ref.startsWith('https://')||!m.link.startsWith('https://')||!m.site.startsWith('https://'))throw Error(m.id);
  }
  for (const f of files) {
    let im=new Image(); im.src=f;
    try{await im.decode()}catch(e){throw Error(f)}
    if(!im.naturalWidth)throw Error(f)
    if(sheets.has(f)){
      const [w,h]=sheets.get(f);
      if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error('Sheet size '+f)
    }
  }
  await document.fonts.load('32px Brush');
  if (!document.fonts.check('32px Brush')) throw Error('Brush');
  return files.size
 }""")
 print('Decoded images:',img,'and Brush font',flush=True)
 assert pg.evaluate("document.body.classList.contains('lettered')")
 vistas={'w':('ancient-forest','噗吱猪'),'r':('kamura','蓝色呆猫'),'a':('windward-plains','圣白翼骑装')}
 def check_vista(container,key):
  scene=pg.locator(container+' .horizon')
  file,subject=vistas[key]
  scene.scroll_into_view_if_needed()
  actual=scene.locator('img').evaluate("""async img=>{
    const css=getComputedStyle(img);
    await img.decode();
    return [img.currentSrc, img.naturalWidth / img.naturalHeight, css.objectPosition, css.objectFit];
  }""")
  assert actual[0].endswith('/'+file+'.avif') and actual[1:]==[3,'19% 53%','cover'],actual
  assert subject in scene.locator('img').get_attribute('alt')
  assert scene.is_visible()
  pg.evaluate("s=>(s==='main'?window:reader).scrollTo(0,0)",container)
 check()
 for key,qty in [('w',71),('r',78),('a',34)]:
  switch(key)
  check_vista('main',key)
  assert pg.evaluate("getComputedStyle($('#landscape')).backgroundImage.includes('cover-'+game+'.webp')")
  assert count('.entry')==qty
  assert count('.entry .game-icon')==qty
  assert pg.evaluate("""()=>new Set($$('.entry .game-icon').map(img=>img.dataset.src||img.getAttribute('src'))).size===$$('.entry').length &&
    $$('.entry').every(card=>{
      const m=byID[card.dataset.read], image=card.querySelector('.poster .game-icon');
      return m.ico===m.id+'.png' && (image.dataset.src||image.getAttribute('src'))==='assets/web/icons/'+m.id+'.webp' && image.alt===m.name &&
        card.querySelector('.peek').dataset.peek===m.id;
    })""")
  assert count('.poster .doodle')==0
  preview('.cover-area')
  assert pg.evaluate("byID[$('#cover .peek').dataset.peek].name===games[game].face")
  click('#cover')
  visible('#reader[open]')
  assert pg.evaluate('current.name===games[game].face')
  assert pg.inner_text('#reader .reader-top span')==brand
  check_vista('#reader',key)
  assert pg.evaluate("$('#portrait img').getAttribute('src')==='assets/web/icons/'+current.id+'.webp'")
  click('#reader [data-art]')
  visible('#artbox .game-icon')
  assert pg.evaluate("$('#artbox img').getAttribute('src')==='assets/icons/'+current.ico && $('#artbox a').href===current.icon")
  esc('#artbox')
  click('#reader [data-flip]')
  visible('#portrait .doodle')
  assert pg.inner_text('#portrait [data-flip]')==('查看水墨图' if key=='r' else '查看图标')
  click('#reader [data-flip]')
  visible('#portrait .game-icon')
  esc('#reader')
  example={'w':'w-nergigante','r':'r-risen-chameleos','a':'a-guardian-doshaguma'}[key]
  poster='.entry[data-read='+example+'] .poster'
  pg.locator('.entry .poster').nth(1).hover()
  assert count('.poster .peek.visible')==0
  preview(poster)
  assert count('.poster .doodle')==1 and count('#cover .peek.visible')==0
  if key=='w':
   click(poster)
   visible('#reader')
   assert pg.url.endswith('#'+example)
   preview('#portrait .artwork')
   click('#reader [data-art]')
   visible('#artbox .doodle')
   assert brand in pg.inner_text('#artbox .legend')
   esc('#artbox')
   esc('#reader')
  pg.locator('[data-view=lines]').hover()
  pg.wait_for_function("s=>getComputedStyle(document.querySelector(s)).opacity==='0'",arg=poster+' .peek')
  click('[data-view=lines]')
  assert count('.lines .poster .game-icon')==qty
  preview(poster)
  click('[data-view=cards]')
  click('[data-fav='+example+']')
  page('saved')
  assert count('.entry[data-read='+example+'] .game-icon')==1
  preview(poster)
  click('[data-fav='+example+']')
  page('gallery')
  assert count('.poster .doodle')==qty and count('.poster .game-icon,.poster .peek')==0
  page('book')
 print('World (71), Rise (78) and Wilds (34) scenes, icons, hover previews, detail, enlarged source, favorites and galleries OK',flush=True)
 switch('w')
 pg.fill('#query','灭尽龙 单爪快拍')
 assert count('.entry')==1 and count('.entry[data-read=w-nergigante]')==1
 click('#clear')
 pg.keyboard.press('/')
 assert pg.evaluate("document.activeElement===q")
 pg.fill('#query','咩咩子')
 assert count('.entry')==1
 pg.press('#query','Enter')
 visible('#reader[open]')
 assert pg.url.endswith('#w-nergigante')
 assert '白刺' in pg.inner_text('#panel')
 tab('zones')
 assert pg.inner_text('.scores div:nth-child(2) b')=='90'
 assert '雷、冰' in pg.inner_text('.pick')
 click('[data-state=黑刺]')
 assert pg.inner_text('.scores div:nth-child(2) b')=='25'
 assert '雷属性' in pg.inner_text('.pick') and '冰' not in pg.inner_text('.pick')
 click('[data-type="2"]')
 assert pg.inner_text('.allparts button:first-child b')==pg.evaluate('String(Math.max(...conditionRows(current).map(z=>z[4])))')
 click('[data-area=前肢]')
 assert pg.evaluate("areaOf(zone)==='前肢'")
 pg.locator('[data-body=头颈]').press('Enter')
 assert pg.evaluate("areaOf(zone)==='头颈'")
 tab('arms')
 weapons=pg.locator('#arm option').all_text_contents()
 assert len(weapons)==14
 for weapon in weapons:
  pg.select_option('#arm',label=weapon)
  assert pg.inner_text('#advice h3:first-child').startswith(weapon+'打灭尽龙')
  assert pg.evaluate("Number($('.meter small').textContent)===Math.max(...conditionRows(current).map(z=>z[arms[lastWeapon][0]+2]))")
 pg.select_option('#arm',label='太刀')
 assert '前爪上的白刺' in pg.inner_text('#advice') and '大锤' not in pg.inner_text('#advice')
 click('.practice [data-tab=quick]')
 assert '太刀' in pg.inner_text('.summary') and '踏步斩' in pg.inner_text('.hunt')
 tab('arms')
 click('.meter')
 assert count('.scores b')==8
 tab('loot')
 pg.fill('#mat','灭尽龙')
 assert count('#matches details[open]')>0 and '灭尽龙' in pg.inner_text('#matches')
 pg.fill('#mat','不存在的素材abc')
 assert '没有' in pg.inner_text('#matches')
 click('#reader [data-flip]')
 click('#reader [data-art]')
 visible('#artbox .doodle')
 assert pg.evaluate("Math.abs($('#artbox .doodle').clientWidth-$('#artbox .doodle').clientHeight)<2")
 esc('#artbox')
 click('#reader [data-fav]')
 esc('#reader')
 page('saved')
 assert count('.entry')==1
 pg.reload()
 page('saved')
 assert count('.entry')==1
 click('.card .bookmark')
 visible('#empty')
 click('#reset')
 assert count('.entry')==71
 click('[data-view=lines]')
 assert count('.lines .line-weapon')==71
 click('[data-view=cards]')
 pg.select_option('#kind',label='古龙种')
 pg.select_option('#weak',label='雷')
 pg.select_option('#rank',label='历战王')
 assert count('.entry')>=1
 assert pg.evaluate("$$('.entry').every(x=>{const m=byID[x.dataset.read];return m.species==='古龙种'&&m.weak.includes('雷')&&m.arch})")
 click('[data-clear]')
 pg.fill('#query','没有这种怪97429')
 visible('#empty')
 click('#reset')
 pg.fill('#query','Mizutsune')
 visible('#other [data-switch=r]')
 click('#other [data-switch=r]')
 click('.entry')
 assert pg.url.endswith('#r-mizutsune')
 assert '水柱' in pg.inner_text('.opening') and '破两次' in pg.inner_text('.tactic')
 esc('#reader')
 click('#clear')
 pg.fill('#query','泡狐龙 追着头砍')
 assert count('.entry')==1 and count('.entry[data-read=r-mizutsune]')==1
 click('#clear')
 switch('w')
 click('.entry[data-read=w-rathian]')
 tab('loot')
 for lv in ['上位','下位','大师']:
  click('[data-drop='+lv+']')
  assert count('#matches details')>0
 for key in ['r','a','w']:
  click('[data-cross='+key+'-rathian]')
  assert pg.url.endswith('#'+key+'-rathian')
  assert count('#portrait .game-icon')==1
  assert pg.evaluate("$('#portrait img').getAttribute('src')") == 'assets/web/icons/'+key+'-rathian.webp'
  assert pg.evaluate("current.game")==key
  check_vista('#reader',key)
  assert pg.locator('#reader-title').inner_text()=='雌火龙'
 pg.go_back()
 hidden('#reader')
 pg.go_forward()
 visible('#reader')
 esc('#reader')
 click('header [data-help]')
 visible('#manual')
 esc('#manual')
 print('Navigation, history, search, filters, favorites, 14 weapons, parts, loot and album OK',flush=True)
 check()

 problems=[]
 for width in [320,360,390,430,540,690,720,768,820,1024,1260,1366,1920]:
  size(width)
  issues=pg.evaluate("""()=>{
    const issues=[];
    for (const s of ['book','gallery']) {
     for (const v of ['cards','lines']) {
      layout=v;
      for(const key of ['a','r','w']) {
       game=key; navigate(s);
       if(document.documentElement.scrollWidth>innerWidth+1)issues.push([s,v,key,'body',document.documentElement.scrollWidth])
       if ($('.toolbar').scrollWidth>$('.toolbar').clientWidth+3)issues.push([s,v,key,'toolbar'])
       for(const el of $$('.entry, .games button, .c-info, .summary, footer .wrap')){
         if(el.clientWidth && el.scrollWidth>el.clientWidth+2)issues.push([s,v,key,el.className,el.scrollWidth,el.clientWidth])
       }
       if(s==='gallery'){
        let t=$('.poster .doodle').getBoundingClientRect();
        if(Math.abs(t.width-t.height)>2||t.height<35)issues.push([s,v,key,'grid',t.width,t.height])
        const bounds=$('#sketches').getBoundingClientRect();
        if(bounds.y<$('.hero').getBoundingClientRect().top-2)issues.push([s,v,key,'hero',bounds.y])
       }
      }
     }
    }
    layout='cards';navigate('book');
    return issues;
  }""")
  if issues:problems.append([width,issues[:4]])
 print('Responsive:',problems,flush=True)
 check()
 size(390)
 page('gallery')
 switch('a')
 pg.fill('#query','锁刃龙 龙气连爆')
 assert count('.entry')==1 and count('.entry[data-read=a-arkveld]')==1
 click('#clear')
 click('.entry[data-read=a-arkveld]')
 assert pg.inner_text('.summary button:nth-child(2) b')=='锁翼刃'
 assert pg.evaluate("$('.hunt').textContent.includes(current.strategy)")
 assert count('.move-grid button')==4
 assert pg.evaluate("""async()=>{
   const frames=$$('.move-grid .pose>span').map(el=>getComputedStyle(el));
   const img=new Image();img.src=frames[0].backgroundImage.slice(5,-2);
   await img.decode();
   return img.src.endsWith('/arkveld-moves.webp') && img.naturalWidth/img.naturalHeight===1.5 &&
    frames.every(f=>f.backgroundImage===frames[0].backgroundImage) &&
    new Set(frames.map(f=>f.backgroundPosition)).size===4;
 }""")
 click('[data-pose="0"]')
 nav_y=pg.locator('#artbox [data-next]').bounding_box()['y']
 for i in range(4):
  assert count('.move-page:visible')==1
  assert pg.evaluate("""i=>{
    const page=$('.move-page[aria-hidden=false]'),m=current;
    const [cue,answer]=[m.moves[0],m.moves[1],[m.tell,m.response],m.moves[2]][i];
    return page.querySelector('h3').textContent===cue && page.querySelector('p').textContent===answer &&
     getComputedStyle(page.querySelector('.pose>span')).backgroundPosition===getComputedStyle($$('.move-grid .pose>span')[i]).backgroundPosition;
  }""",i)
  assert pg.locator('#artbox [data-next]').bounding_box()['y']==nav_y
  click('#artbox [data-next]')
 pg.keyboard.press('ArrowLeft')
 assert pg.inner_text('.move-nav span')=='4 / 4'
 pg.keyboard.press('ArrowRight')
 assert pg.inner_text('.move-nav span')=='1 / 4'
 esc('#artbox')
 visible('#reader')
 click('.move-notes summary')
 visible('.hunt .warning')
 visible('.hunt .move')
 print('Arkveld illustrated moves, captions, keyboard, paging and text alternative OK',flush=True)
 click('#reader .magnify')
 visible('#artbox .doodle')
 assert pg.evaluate("Math.abs($('#artbox .doodle').clientWidth-$('#artbox .doodle').clientHeight)<2")
 esc('#artbox')
 click('[data-flip]')
 visible('.artwork img')
 tab('zones')
 click('[data-state=伤口]')
 assert pg.inner_text('.scores div:first-child b')=='70'
 esc('#reader')
 for width in [320,390,768,1440]:
  size(width)
  issues=pg.evaluate("""all=>{
   const issues=[];
   const verify=(selector,badge)=>{
    const el=$(selector);
    if(!el||!el.clientHeight||el.scrollWidth>el.clientWidth+2)issues.push([current.id,badge,selector,el?.clientWidth,el?.scrollWidth])
   };
   let checked=0;
   for(const m of data){
    current=m;tab='quick';showGuide(m);if(!reader.open)reader.showModal();
    verify('#reader','quick');verify('.summary','quick');
    verify('.hunt .tactic','tactic');
    if(!m.opening.includes('\\n')||getComputedStyle($('.opening')).whiteSpace!=='pre-line')throw Error('paragraphs '+m.id);
    const buttons=$$('.move-grid button');
    if(buttons.length!==4||!$('.move-notes'))throw Error('drawings '+m.id);
    verify('.move-grid','drawings');
    if(all){
     buttons[0].click();
     for(const [i,button] of buttons.entries()){
      const [n,name,tip,,,w,h]=m.illustration.panels[i];
      const [cue,answer]=n?m.moves[n-1]:[m.tell,m.response];
      const page=$('.move-page[aria-hidden=false]');
      const pic=button.querySelector('.pose>span'),rect=pic.getBoundingClientRect();
      const src=getComputedStyle(pic).backgroundImage.slice(5,-2);
      if(button.querySelector('b').textContent!==name||button.lastElementChild.textContent!==tip||
        src!==new URL(moveFile(m),document.baseURI).href||rect.width<40||Math.abs(rect.width/rect.height-w/h)>.02||
        page.querySelector('.pose>span').style.cssText!==pic.style.cssText||
        page.querySelector('h2').textContent!==m.name+' · '+name||
        page.querySelector('h3').textContent!==cue||page.querySelector('p').textContent!==answer||
        $('.move-nav span').textContent!==(i+1)+' / 4')throw Error('Move page '+m.id+' '+i);
      $('#artbox [data-next]').click();
     }
     verify('.move-book','expanded drawings');
     artbox.close();
    }
    if(!$('#panel').textContent.includes(m.weapon)||!$('#panel').textContent.includes(m.response))throw Error('quick '+m.id)
    if(!$('.hunt').textContent.includes(m.prep)||$('.opening').textContent!==m.opening||
      $('.tactic h4').textContent!==m.tactic||$('.tactic p').textContent!==m.strategy||
      m.moves.length<3||m.moves.length!==$$('.hunt .move').length||
      !m.moves.every(([cue,answer],i)=>$$('.hunt .move h4')[i].textContent===cue && $$('.hunt .move p')[i].textContent===answer)||
      !$$('.sources a').some(a=>a.href===m.source))throw Error('walkthrough '+m.id);
    if(all){
     tab='arms';showArms();
     if(!$('.practice').textContent.includes(m.strategy))throw Error('tactic '+m.id);
     for(const weapon in arms){
      $('#arm').value=weapon;
      $('#arm').dispatchEvent(new Event('change'));
      const copy=$('.practice').textContent;
      if(!copy.includes(weapon+'打'+m.name)||!copy.includes(m.window)||!copy.includes(m.near)||
       !copy.includes(m.id==='w-zorah-magdaros'?'屏障':m.down)||copy.includes('@')||
       copy.includes('undefined')||copy.includes('NaN'))throw Error('weapon '+m.id+' '+weapon);
     }
    }
    const t=$('.artwork .doodle').getBoundingClientRect();
    if(Math.abs(t.width-t.height)>2||t.height<40)issues.push([m.id,'portrait',t.width,t.height]);
    if(!Object.keys(m.loot).length||!m.zones.length||!m.strategy||!m.tell||!m.weapon)throw Error('Missing data '+m.id);
    tab='zones';
    for (const z of all?m.zones:[m.zones[0]]){
      zone=z[0];condition=z[1];showZones();
      if(!$$('.scores b').every((el,i)=>Number(el.textContent)===z[i+2])||$$('.scores b').length!==8)throw Error('Hitzone '+m.id+' '+z.join());
      if(!$('.conditions [aria-pressed=true]'))throw Error('Condition '+m.id+' '+z.join());
      checked++;
    }
    verify('#reader','zones'); verify('.scores','zones')
    showArms();verify('#reader','arms')
    for(const lv of Object.keys(m.loot)){
     showLoot(lv);
     if(!$('#matches details')||!$('#matches b'))throw Error('loot '+m.id+' '+lv)
    }
    verify('#reader','loot')
   }
   reader.close();
   return {checked,count:issues.length,examples:issues.slice(0,8)}
  }""",width==390)
  print(width,issues,flush=True)
  if issues['count']:problems.append([width,issues])
 check()
 print('All 732 illustrated moves, thumbnails and expanded instructions OK',flush=True)
 pg.goto(url+'#a-zoh-shia')
 pg.reload()
 visible('#reader')
 assert pg.inner_text('#reader-title')=='白炽龙'
 assert pg.evaluate("document.documentElement.classList.contains('direct') && !$('.poster img[src]')")
 click('.reader-top [data-close]')
 hidden('#reader')
 assert not pg.evaluate('location.hash')
 pg.wait_for_function("()=>$('.poster img')?.naturalWidth>0 && !document.documentElement.classList.contains('direct')")
 click('header [data-help]')
 click('#manual [href="?hd=1"]')
 pg.wait_for_function("()=>hd&&document.body.classList.contains('lettered')")
 assert pg.evaluate("""()=>getComputedStyle($('#landscape')).backgroundImage.includes('expeditions.png') &&
  getComputedStyle(document.body,':before').backgroundImage.includes('atlas-paper.png') &&
  getComputedStyle($('.card')).backgroundImage.includes('journal.png') &&
  getComputedStyle($('h1'),':before').backgroundImage.includes('lettering.png')""")
 pg.wait_for_function("()=>$('.poster img')?.currentSrc.endsWith('/icons/w-nergigante.png')")
 page('gallery')
 pg.wait_for_function("()=>$('.poster .doodle span').style.backgroundImage.includes('nergigante.png')")
 switch('a')
 click('.entry[data-read=a-arkveld]')
 assert pg.evaluate("$('.move-grid .pose span').style.backgroundImage.includes('arkveld-moves.png')")
 esc('#reader')
 click('header [data-help]')
 click('#manual [href="./index.html"]')
 pg.wait_for_function("()=>!hd && document.body.classList.contains('lettered')")
 print('On-demand loading, deep links and original image switch OK',flush=True)
 browser.close()
 check()
 assert not problems,problems
 print('PASS. Offline Chrome. All 183 entries.')

