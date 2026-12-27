import json,re
d=json.load(open('data/units.json'))['data']; t=json.load(open('data/technologies.json'))['data']
DROP={'Kilij','Poleax','Lochaber Axe','Basket-hilted Broadsword','Poisoned Arrows','Adjustable Crossbars','Greek Fire','Yumi Incendiary','Roman Fire','Hunting Bow','Spear Charge','Spearwall','Bill','Storm Lance','Ulfberht Sword'}
CHG={'Lance','Charge'}
out={}
for x in d:
  dc=x.get('displayClasses') or []
  if not x.get('hitpoints') or not dc or re.search('Ship|ship|Worker|Villager|Food|Economic|Army',dc[0]): continue
  c=set(x['classes'])
  main=[];chg=None
  for w in x['weapons']:
    if w['type']=='fire' or not w['damage'] or 'translation not found' in w['name'] or w['range']['max']==0: continue
    if w['name'] in DROP and any(True for _ in main): continue
    if x['baseId'] in('man-at-arms','gilded-man-at-arms') and w['name'] in('Mace','Ax','Bludgeon') and x['baseId']=='man-at-arms' and main: continue
    if x['baseId']=='samurai' and w['name']=='Odachi': continue
    if w['name']=='Odachi' and main: continue
    if x['baseId'].startswith('yumi') and w['type']=='siege': continue
    if x['baseId']=='tower-elephant' and w['name']=='Crossbow': continue
    if w['speed']>1000: continue
    b=[]
    for m in w['modifiers']:
      for g in (m['target'] or {}).get('class') or []:
        if set(g)&{'building','naval','wall','animal','gaia','scout','ship'} or not m.get('value'): continue
        b.append([' '.join(g),m['value']])
    r=dict(n=w['name'],t=w['type'][0],d=w['damage'],s=w['speed'],r=w['range']['max'],b=b,k=(w.get('burst')or{}).get('count',1))
    if main and (w['speed']<.6 or (w['name']=='Charge') or (w['type']=='ranged' and main[0]['t']=='m' and w['speed']<1.26 and x['baseId'] in('donso','earls-guard','naginata-samurai','naginata-samurai-levy'))): chg=r
    else: main.append(r)
  if not main or main[0]['n']=='Ram' or 'cheirosiphon' in x['baseId']: continue
  cl=set(c)&{'infantry','cavalry','melee','ranged','siege','heavy','gunpowder','archer','spearman','camel','knight','crossbowman','worker'}
  words=set(' '.join(dc).lower().split())
  cl|=words&{'infantry','cavalry','melee','ranged','siege','heavy','light','gunpowder','elephant'}
  if c&{'cavalry_light','infantry_light','light_gunpowder'}: cl.add('light')
  if 'war_elephant' in c: cl|={'war','elephant'}
  if 'cavalry_archer' in c: cl|={'cavalry','archer'}
  if 'melee_infantry' in c: cl|={'infantry','melee'}
  if 'siege' not in c: cl.discard('siege')
  if 'worker' in x['baseId']: cl|={'worker'}
  est=0
  if not chg and re.search('royal-knight|^knight|^lancer|khaganate-knight|black-rider',x['baseId']) and main[0]['t']=='m':
    m=main[0]; chg=dict(m,n='Charge',d=round(m['d']*1.5),s=.525); est=1
  both=1 if x['baseId'] in('war-elephant','tower-elephant','sultans-elite-tower-elephant') else 0
  co=x['costs']; ar={a['type'][0]:a['value'] for a in x['armor']}
  res=(x.get('resistance') or [{}])[0].get('value',0)
  group='Belagerung' if 'siege' in cl and 'cavalry' not in cl else ('Reiterei' if 'cavalry' in cl else ('Fernkampf-Infanterie' if main[0]['t']!='m' else 'Nahkampf-Infanterie'))
  if group!='Belagerung' and 'cavalry' not in cl and 'infantry' not in cl: print('??',x['id'],cl)
  rec=dict(b=x['baseId'],n=x['name'],a=x['age'],g=group,h=x['hitpoints'],m=ar.get('m',0),r=ar.get('r',0),z=res,v=x['movement']['speed'],
    c=[co.get('food',0),co.get('wood',0),co.get('gold',0),co.get('stone',0),(co.get('total')or 0)-sum(co.get(k,0) or 0 for k in('food','wood','gold','stone'))],
    p=co.get('popcap') or 1,q=co.get('time') or 0,l=sorted(cl),w=main)
  if chg: rec['o']=chg
  if est: rec['e']=1
  if c&{'hero','leader','khan','daimyo','scout'} or 'Hero' in dc or x['baseId'] in('king','batu-khan','lord-of-lancaster','khan') or 'scout' in x['baseId']: rec['H']=1
  if both: rec['x']=1
  k=json.dumps(rec,sort_keys=True)
  pb=x.get('producedBy') or ['']; rec['B']=next((g for g in('barracks','archery-range','stable','siege-workshop') if g in pb),pb[0])
  out.setdefault(k,(rec,[]))[1].extend(x['civs'])
rs=[]
for r,cv in out.values(): r['f']=' '.join(sorted(set(cv))); rs.append(r)
rs.sort(key=lambda r:(r['n'],r['a']))
# doppelte (civ,base,age)
s={}
for r in rs:
  for c in r['f'].split():
    k=(c,r['b'],r['a'])
    if k in s: print('DUP',k,[s[k][q]!=r[q] and (q,s[k][q],r[q]) for q in 'hmrcpwl'][:9])
    s[k]=r
s2='[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False) for r in rs)+'\n]'
open('dist/units.json','w').write(s2); print(len(rs),len(s2))
assert len(rs)>300 and len({c for r in rs for c in r['f'].split()})>=25,'Zu wenige Einheiten: Datenformat geändert?'
