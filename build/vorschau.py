# Erzeugt die Vorschaubilder (1200x630) und das Icon. Nur lokal nötig, Ergebnis liegt in src/static/.
# Aufruf nach build.sh: python3 build/vorschau.py
import re,os,pathlib,html
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; D=R/'dist'; O=R/'src/static'
fonts=(D/'fonts/fonts.css').read_text().replace('url(','url(file://%s/fonts/'%D).replace("url(file://%s/fonts/'"%D,"url('file://%s/fonts/"%D).replace('url(file://%s/fonts/"'%D,'url("file://%s/fonts/'%D)
shield=lambda a,b,s:f'<svg width="{s}" height="{s*1.14}" viewBox="0 0 88 100"><path d="M0 0H44V100C18 90 0 72 0 46Z" fill="{a}"/><path d="M88 0H44V100C70 90 88 72 88 46Z" fill="{b}"/></svg>'
CSS=fonts+'''*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;color:#fff;font:700 40px/1.15 "Alegreya Sans",sans-serif;display:flex;flex-direction:column}
h1,.g{font-family:"Grenze Gotisch",serif;font-weight:600;line-height:.95}.foot{background:#17171c;height:92px;display:flex;align-items:center;justify-content:space-between;padding:0 64px;font-size:36px}.foot small{font-size:26px;font-weight:500;color:#c9c7d0}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 64px;position:relative}.main p,.main h1{text-wrap:balance}.main p{margin-top:26px;font-size:46px;font-weight:500;max-width:800px}.sh{position:absolute;right:70px;top:50%;transform:translateY(-50%)}'''
foot='<div class="foot"><span>strategy-calculator.com</span><small>Inoffizielles Fanprojekt</small></div>'
def card(bg,t,p,c,size):return f'<div class="main" style="background:{bg}"><h1 style="font-size:{size}px;max-width:800px">{t}</h1><p>{p}</p><div class="sh">{shield(*c,230)}</div></div>'+foot
home=f'''<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;text-align:center;position:relative"><div style="background:#1d4e9e;padding-top:62px">{shield('#fff','#c9d6ee',130)}<div class="g" style="font-size:78px;margin-top:14px">Royal Knight</div></div><div style="background:#a8231f;padding-top:62px">{shield('#fff','#f0cfcd',130)}<div class="g" style="font-size:78px;margin-top:14px">Spearman</div></div></div>
<div style="background:#f5c62c;color:#17171c;height:190px;padding:0 64px;display:flex;flex-direction:column;justify-content:center"><h1 style="font-size:84px">Wer gewinnt?</h1><div style="font-size:40px;font-weight:500">AoE4 Kampfrechner für alle 25 Fraktionen</div></div>'''+foot
J={'start':home,'wirtschaft':card('#2f6b3a','AoE4 Wirtschaft','Was du wann baust, wann du angreifst. Für jede Fraktion.',('#f5c62c','#d9a90f'),128),'beste-armee':card('#5b2a6e','AoE4 beste Armee','Welche Einheiten zusammen gewinnen. Für jede Fraktion.',('#f5c62c','#d9a90f'),128),'fraktionen':card('#2f6b3a','Alle 25 Fraktionen','Fahrpläne, Wahrzeichen und beste Armee auf Deutsch.',('#f5c62c','#d9a90f'),120)}
for d in sorted(D.iterdir()):
    f=d/'index.html'
    if d.name in J or not f.exists(): continue
    n=re.search(r'<h1>(.*?) in AoE4</h1>',f.read_text())
    if n: J[d.name]=card('#2f6b3a',n[1],'AoE4: Fahrpläne, Wahrzeichen und beste Armee',('#f5c62c','#d9a90f'),136 if len(n[1])<14 else 104)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':630}); t=R/'dist/_v.html'
    for k,h in J.items():
        t.write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><body>{h}'); g.goto(f'file://{t}'); g.evaluate('document.fonts.ready'); 
        o=g.evaluate("[document.body.scrollHeight,...[...document.querySelectorAll('h1,.g')].map(e=>e.scrollWidth-e.clientWidth),document.fonts.check('600 80px \"Grenze Gotisch\"')]")
        if o[0]>630 or any(x>0 for x in o[1:-1]) or not o[-1]: print('PASST NICHT',k,o)
        g.screenshot(path=str(O/f'vorschau/{k}.png'))
    ic=shield('#1d4e9e','#a8231f',84).replace('width="84"','width="100%"').replace('height="95.75999999999999"','height="100%"')
    (O/'icon.svg').write_text(re.sub('<svg [^>]*>','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 0 100 100">',ic))
    g.set_viewport_size({'width':192,'height':192}); g.goto(f'file://{O}/icon.svg'); g.screenshot(path=str(O/'icon.png'),omit_background=True)
    t.unlink(); b.close()
from PIL import Image
for f in (O/'vorschau').glob('*.png'): Image.open(f).convert('RGB').quantize(128).save(f)
print(len(J),'Bilder')
