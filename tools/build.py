"""Build a file://-friendly payload from the reviewed facts and Chinese hunt notes."""
import json,re
from pathlib import Path
base=Path(__file__).resolve().parent
def read(file):return (base/file).read_text('utf8').strip()
def js(file):return json.loads(read(file))
def dump(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
world={
 '古龙种':'冥灯龙 冥赤龙 冰呪龙 天地煌啼龙 尸套龙 溟波龙 歼世灭尽龙 灭尽龙 炎妃龙 炎王龙 煌黑龙 熔山龙 绚辉龙 贝希摩斯 钢龙 雾瘴尸套龙 麒麟 黑龙',
 '牙龙种':'凶爪龙 大痹贼龙 大贼龙 岩贼龙 惨爪龙 狱狼龙 痹毒龙 雷狼龙 飞雷龙',
 '兽龙种':'土砂龙 恐暴龙 惶怒恐暴龙 斩龙 爆锤龙 猛爆碎龙 猛牛龙 硫斩龙 碎龙 蛮颚龙 雷颚龙 骨锤龙',
 '飞龙种':'冰牙龙 樱火龙 浮眠龙 浮空龙 火龙 爆鳞龙 红莲爆鳞龙 苍火龙 角龙 轰龙 迅龙 金火龙 银火龙 雌火龙 霜刃冰牙龙 霜翼风漂龙 风漂龙 黑角龙 黑轰龙',
 '鱼龙种':'冰鱼龙 泥鱼龙 熔岩龙','鸟龙种':'战痕黑狼鸟 搔鸟 毒妖鸟 水妖鸟 眩鸟 黑狼鸟','牙兽种':'金狮子 激昂金狮子','遗存种':'古代鹿首精 鹿首精'}
arch={'w':'麒麟 绚辉龙 钢龙 炎妃龙 溟波龙 灭尽龙 炎王龙 尸套龙 冰呪龙 冥灯龙 熔山龙','r':'','a':'锁刃龙 冻峰龙 狱焰蛸 煌雷龙 波衣龙'}
guide={
 'w-nergigante':'https://www.gamersky.com/handbook/201809/1097469.shtml','r-mizutsune':'https://www.18183.com/gonglue/202207/4049824.html',
 'a-arkveld':'https://www.gamersky.com/handbook/202503/1896849.shtml','a-guardian-arkveld':'https://www.gamersky.com/handbook/202502/1890423_19.shtml',
 'w-alatreon':'https://www.gamersky.com/handbook/202312/1690671.shtml','a-gogmazios':'https://www.gamersky.com/handbook/202601/2069721.shtml',
 'a-omega-planetes':'https://www.wandanji.cc/2026/09/10/15481.html','a-zoh-shia':'https://m.18183.com/gonglue/202504/a0knm8sk.html','a-lagiacrus':'https://www.youtube.com/watch?v=sqz_0tHlOTE',
 'r-narwa-the-allmother':'https://www.gamersky.com/handbook/202105/1392496.shtml','r-amatsu':'https://www.gamersky.com/handbook/202304/1588886.shtml'}
standalone='nergigante zinogre mizutsune nargacuga'.split()
tiles=js('doodles.json')
frames=js('frames.json')
assert len(frames)==len(tiles)
facts=js('facts.json')
prep=dict(line.split('|') for line in read('preparation.txt').splitlines())
illustrations={}
for filename,sheet in js('illustrations.json').items():
 assert re.fullmatch(r'[a-z0-9-]+\.(png|webp)',filename) and (base.parent/'assets/doodles'/filename).is_file(),filename
 sw,sh=sheet['size']
 for key,panels in sheet['entries'].items():
  assert key not in illustrations and len(panels)==4,key
  assert len({p[0] for p in panels})==4 and any(p[0]==0 for p in panels),key
  for index,title,tip,x,y,w,h in panels:
   assert title and tip and 0<w<sw and 0<h<sh and 0<=x<=sw-w and 0<=y<=sh-h,(key,title)
  illustrations[key]=dict(file=filename,size=[sw,sh],panels=panels)
assert len(facts)==len(set(r['id'] for r in facts))==183
assert len(tiles)==152 and set(standalone+tiles)==set(r['slug'] for r in facts)
out=[]
for code,file,count in zip('wra',['world','rise','wilds'],[71,78,34]):
 animals={r['name']:r for r in facts if r['game']==code}
 assert len(animals)==count
 encounters={}
 for line in read('encounters/'+file+'.txt').splitlines():
  # The safest punish and the best target on a knockdown often differ.
  # Keep one monster per source line while allowing paragraphs within its guide.
  n,source,opening,window,near,down,*moves=line.replace(r'\n','\n').split('|')
  assert n in animals and n not in encounters and source.startswith('https://'),n
  assert all((opening,window,near,down)) and len(moves)>=6 and len(moves)%2==0 and all(moves),n
  assert len(set(moves[::2]))==len(moves)//2,n
  encounters[n]=dict(source=source,opening=opening,window=window,near=near,down=down,moves=list(zip(moves[::2],moves[1::2])))
 assert animals.keys()==encounters.keys(),animals.keys()^encounters.keys()
 for l in read(file+'.txt').splitlines():
  n,weak,aim,weapon,item,strategy,tell,response,*tags=l.split()
  response=response.replace(r'\n','\n')
  r=animals.pop(n)
  r['tactic'],strategy=strategy.split('|',1)
  assert r['tactic'] and strategy,n
  key=r['id']
  r.update(encounters[n],prep=prep.get(key,prep[item]))
  r['illustration']=illustrations.pop(key)
  assert all(0<=p[0]<=len(r['moves']) for p in r['illustration']['panels']),key
  slug=r['slug']
  if code=='w':r['species']=next(k for k,v in world.items() if n in v.split())
  if r['species'] in ['????','？？？']:r['species']='分类不明'
  for z in r['zones']:
   if z[0].startswith('Forefeet'):
    if 'Broken' in z[0]:z[1]='破坏后'
    if 'Critical' in z[0]:z[1]='临界'
    z[0]='前足'
   z[0]={'Crow':'鸦群','Tongue':'舌头'}.get(z[0],z[0])
   z[1]=z[1].replace('Electricity','带电').replace('白色','白刺').replace('黑色','黑刺')
   if n=='溟波龙':z[1]={'水':'带水','常态':'干燥'}.get(z[1],z[1])
   if n=='煌黑龙' and z[1] in ['火','冰','龙']:z[1]+='活性'
   if n=='冥赤龙' and z[0] in ['头部','吻部'] and z[1]=='状态未明 · 记录 1':z[1]='常态'
   assert len(z)==10 and all(v>=0 for v in z[2:])
  part={'翼棘':'爪','散热器':'脆弱的壳','锁翼刃':'左锁翼刃'}.get(aim,aim)
  if n in ['煌黑龙','猛爆碎龙']:part='腕部'
  assert any(z[0]==part for z in r['zones']),n
  assert r['loot'] and r['en'] and len(tags)<=1
  r.setdefault('photo',slug+'.png')
  assert (base.parent/'assets/icons'/r['ico']).is_file()
  r.update(weak=weak,aim=aim,part=part,weapon=weapon,item=item,strategy=strategy,tell=tell,response=response,tags=' '.join(tags),art=tiles.index(slug) if slug in tiles else -1,arch=n in arch[code].split(),guide=guide.get(key,''))
  if r['art']>=0:r['frame']=frames[r['art']]
  drawing=slug if r['art']<0 else f"collection-{r['art']//16}"
  assert (base.parent/'assets/doodles'/(drawing+'.png')).is_file(),drawing
  out.append(r)
 assert not animals,animals
assert not illustrations,illustrations.keys()
(base.parent/'monsters.js').write_text('/* Generated by tools/build.py */\nwindow.MONSTERS=[\n'+',\n'.join(dump(r) for r in out)+'\n];\n','utf8')
print(len(out),'entries,',len(set(r['slug'] for r in out)),'species/forms,',sum(len(r['zones']) for r in out),'hitzones')

