// Prüft vor dem Veröffentlichen jeden Plan jeder Fraktion auf Widersprüche zu den Spielregeln.
// Bei einem Fehler bricht der Bau ab, die alte Website bleibt online.
const fs=require('fs');let s=fs.readFileSync('src/index.html','utf8');
s=s.slice(s.indexOf('const f=(n,d=1)'),s.indexOf('function ebuild')).replace('let U=[]',"var U=JSON.parse(fs.readFileSync('dist/units.json')).map(r=>(r.F=r.f.split(' '),r))");
const M=new Function('fs','const esc=s=>String(s);'+s+';return{PF,GEG,CIV,ST,NX,LM,NOT,NB,macro,stage,plan,E,U,strip}')(fs);
const err=new Map(),bad=(t,w)=>err.has(t)?err.get(t).n++:err.set(t,{n:1,w});
// Regeln: [Fraktionen, verbotener Text, warum]
const R=[
['vik',/brauchen (doppelt so viel|sehr viel) Nahrung|Nahrung für (zwei|drei) Dorfzentren|Häuser bauen|Dorfbewohner baust du/,'Wikinger-Dorfbewohner kosten keine Nahrung, Platz kommt aus Langhäusern'],
['mo gol',/\bFelder\b|Holz und Stein haben|(mehr|weitere|neue) Häuser/,'keine Felder, keine Häuser, Dorfzentrum ohne Stein'],
['ma',/Holz und Stein haben/,'Dorfzentrum kostet Gold statt Stein'],
['by mac',/mit Rammböcken/,'Ramme gibt es erst in Zeitalter III'],
['by',/auf Felder umstellen/,'Olivenhaine statt Felder'],
['ab ay de ma ot tug',/\bEber\b|Wildschwein/,'können keine Eber sammeln'],
['kt',/(?<!kein )Holzlager (bauen|setzen)|Händler/,'kein Holzlager, keine Händler'],
['tug',/Sammel-Upgrades/,'haben Trage-Upgrades statt Sammel-Upgrades'],
['de',/Upgrades (kaufen|holen)/,'Technologien sind gratis']];
// Wahrzeichen mit klar schwächerer Siegquote (MacroMind, Rangliste Saison 14, Dezember 2026) darf kein Plan empfehlen
const AV={vik:'Konungr Hall',hr:'Aachen Chapel|Regnitz Cathedral',gol:'Building Carts',jin:'Flower Pagoda',ma:'Farimba|Saharan',mac:'Grand Winery|Cistern of',mo:'Steppe Redoubt',ot:'Istanbul Imperial|^Sultanhani',ru:'Trinity',sco:'Stone of Destiny',tug:'Dome of the Faith',zx:'Meditation Gardens',kt:'Hospitaller|Castile'};
let n=0;
for(const c in M.CIV)for(const st in M.ST)for(const nx in M.NX){Object.assign(M.E,{civ:c,st,nx});const w=`${c} ${st} ${nx}`,L=M.macro(),pick=L.map(x=>x.lm).join(' ');
 for(const x of L){n++;const h=M.stage(x).replace(/<[^>]+>/g,' '),v=x.v;
  if(/undefined|NaN|\bnull\b|[{}]/.test(h))bad(`${c}: kaputter Text in „${x.name}“`,w);
  if(v.F+v.W+v.G+v.S!=x.N||Math.min(v.F,v.W,v.G,v.S)<0)bad(`${c}: Verteilung ergibt nicht ${x.N} in „${x.name}“`,w);
  for(const[k,re,y]of R)if(k.split(' ').includes(c)&&re.test(h))bad(`${c}: „${h.match(re)[0]}“, aber: ${y}`,w);
  // Was Vorrang hat, muss in der Verteilung auch besetzt sein
  const p=x.key.match(/^(.+?) ha(ben|t) Vorrang/);if(p)for(const[r,k]of[['Nahrung','F'],['Holz','W'],['Gold','G'],['Stein','S']])if(p[1].includes(r)&&!v[k])bad(`${c}: ${r} hat Vorrang, aber niemand arbeitet dort`,w);
  // Kernmechaniken, die Stein kosten, brauchen Leute auf Stein
  if(/(Herrenhaus|Herrenhäuser bauen|Zisternen verbinden)/.test(x.side.join())&&x.a==2&&!v.S&&!/Dorfzentrum/.test(x.name)&&st!='allin')bad(`${c}: braucht Stein, aber niemand arbeitet dort`,w);
  if(/Keine neuen Herrenhäuser/.test(h)&&/Herrenhäuser (bauen|nachholen)/.test(h))bad(`${c}: Herrenhäuser bauen und nicht bauen zugleich`,w);
  // Tipps nur zu Wahrzeichen, die der Plan auch wählt
  for(const l of M.LM[c]){const q=l[1].replace(/ \(.*/,'').replace(/^.*: /,'').replace(/[„“]/g,'');if(x.side.some(t=>t.includes(q))&&!pick.includes(q))bad(`${c}: Tipp zu ${q}, der Plan wählt es aber nicht`,w)}
  if(AV[c]&&new RegExp(AV[c]).test(x.lm))bad(`${c}: empfiehlt schwaches Wahrzeichen „${x.lm.split(':')[0]}“`,w);
  if(x.u&&!M.U.some(r=>r.F.includes(c)&&r.a<=x.a&&M.strip(r.n)==x.u))bad(`${c}: ${x.u} gibt es in Zeitalter ${x.a} nicht`,w);
  if(new Set(x.side).size!=x.side.length)bad(`${c}: doppelter Tipp in „${x.name}“`,w)}}
// Profile: vollständig, ohne Rechnungen, nur eigene Einheiten und Technologien in Stärken und Kombinationen
const strip=n=>n.replace(/^(Early|Hardened|Veteran|Vanguard|Elite) /,'').replace(/ \(.*/,''),own={},T=JSON.parse(fs.readFileSync('data/technologies.json')).data,UU=JSON.parse(fs.readFileSync('data/units.json')).data;
for(const x of[...T,...UU])for(const c of x.civs)(own[strip(x.name)]??=new Set).add(c);const names=Object.keys(own).filter(n=>n.length>4&&/[A-Z]/.test(n)).sort((a,b)=>b.length-a.length);
for(const c in M.CIV){const p=M.PF[c],w='Profil '+c;if(!p||p.s.length<3||p.k.length<3||p.c.length<3||!p.d||p.b.some(b=>!M.ST[b])){bad(`${c}: Profil unvollständig`,w);continue}
 if(!(M.GEG[c]||[]).every(g=>M.CIV[g]))bad(`${c}: Gegnerliste kaputt`,w);
 let t=JSON.stringify([p.s,p.k,p.d]).replaceAll('Fast Castle','').replaceAll('Daimyo-Ausbau','').replaceAll('’',"'");if(/pro Minute|÷/.test(t))bad(`${c}: Rechnung im Profil`,w);
 if(AV[c]&&!/^(od|hr)$/.test(c)){const x=t.match(new RegExp(AV[c]));if(x)bad(`${c}: Profil empfiehlt ${x[0]}`,w)}
 for(const n of names)if(t.includes(n)){if(!own[n].has(c))bad(`${c}: ${n} gehört nicht zu dieser Fraktion`,w);t=t.replaceAll(n,'~')}}
console.log(`Prüfung: ${n} Phasen, ${err.size} Fehler`);for(const[t,x]of err)console.log(` - ${t} (${x.n}x, z. B. ${x.w})`);
if(err.size)process.exit(1);
