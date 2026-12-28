// Prüft vor dem Veröffentlichen alle Texte jeder Fraktion auf Widersprüche zu den Spielregeln.
// Bei einem Fehler bricht der Bau ab, die alte Website bleibt online.
const fs=require('fs');let s=fs.readFileSync('src/index.html','utf8');
s=s.slice(s.indexOf('const f=(n,d=1)'),s.indexOf('function ebuild')).replace('let U=[]',"var U=JSON.parse(fs.readFileSync('dist/units.json')).map(r=>(r.F=r.f.split(' '),r))");
const M=new Function('fs','const esc=s=>String(s);'+s+';return{PF,EK,KA,MX,GX,PL,TR,duell,konter,SR,AR,AI,fcl,RQ,K,GEG,CIV,LM,LMT}')(fs);
const err=new Map(),bad=(t,w)=>err.has(t)?err.get(t).n++:err.set(t,{n:1,w});
// Regeln: [Fraktionen, verbotener Text, warum]
const R=[
['vik',/brauchen (doppelt so viel|sehr viel) Nahrung|Nahrung für (zwei|drei) Dorfzentren|Häuser bauen|Dorfbewohner baust du/,'Wikinger-Dorfbewohner kosten keine Nahrung, Platz kommt aus Langhäusern'],
['mo gol',/\bFelder\b|Holz und Stein haben|(mehr|weitere|neue) Häuser/,'keine Felder, keine Häuser, Dorfzentrum ohne Stein'],
['ma',/Holz und Stein haben/,'Dorfzentrum kostet Gold statt Stein'],
['by mac',/mit Rammböcken/,'Ramme gibt es erst in Zeitalter III'],
['by',/auf Felder umstellen/,'Olivenhaine statt Felder'],
['ab ay de ma ot tug',/\bEber\b|Wildschwein/,'können keine Eber sammeln'],
['kt',/(?<!kein )Holzlager (bauen|setzen)|(?<!keine )Händler/,'kein Holzlager, keine Händler'],
['tug',/Sammel-Upgrades/,'haben Trage-Upgrades statt Sammel-Upgrades'],
['de',/Upgrades (kaufen|holen)/,'Technologien sind gratis']];
// Wahrzeichen mit klar schwächerer Siegquote (MacroMind, Rangliste Saison 14, Dezember 2026) darf kein Plan empfehlen
const AV={vik:'Konungr Hall',hr:'Aachen Chapel|Regnitz Cathedral',gol:'Building Carts',jin:'Flower Pagoda',ma:'Farimba|Saharan',mac:'Grand Winery|Cistern of',mo:'Steppe Redoubt',ot:'Istanbul Imperial|^Sultanhani',sco:'Stone of Destiny',tug:'Dome of the Faith',zx:'Meditation Gardens',kt:'Castile'};
let n=0;
for(const c in M.CIV){const x=M.SR[c],w='Texte '+c;if(!x||x.st.length<3||x.r.length!=M.RQ.length||!M.K[c]||!(M.EK[c]?.length>=2)||M.EK[c].some(q=>q[1].length<2||!q[2])){bad(`${c}: Strategien unvollständig`,w);continue}
 const l=[...x.st,...x.r,...M.EK[c].map(q=>q.flat(2)),...M.fcl(c),...M.PF[c].s,...M.PF[c].k,M.PF[c].d,M.KA[c]||'',...M.K[c]].map(y=>[].concat(y).join(' '));n+=l.length;
 for(const h of l){if(/undefined|NaN|\bnull\b|[{}]/.test(h)||h.trim().length<15)bad(`${c}: kaputter Text`,h);for(const[k,re,y]of R)if(k.split(' ').includes(c)&&re.test(h))bad(`${c}: „${h.match(re)[0]}“, aber: ${y}`,h)}
 // Antworten auf Ritter und Rüstung müssen laut Spieldaten wirklich Bonusschaden haben, und zwar im genannten Zeitalter
 const bon=(nm,k,a)=>JSON.parse(fs.readFileSync('data/units.json')).data.some(u=>u.civs.includes(c)&&u.age<=a&&u.name.replace(/^(Early|Hardened|Veteran|Elite) /,'')==nm&&u.weapons.some(z=>z.modifiers.some(m=>m.value>=4&&m.target.class.some(q=>q.length==1&&q[0]==k))));
 if(!bon(M.AR[c]||'Spearman','cavalry',2))bad(`${c}: ${M.AR[c]||'Spearman'} hilft laut Daten nicht gegen Ritter`,w);
 if(!bon(M.AI[c]||'Crossbowman','heavy',c=='ma'?2:3))bad(`${c}: ${M.AI[c]||'Crossbowman'} hilft laut Daten nicht gegen Rüstung`,w);
 // Keine Build Order: keine Uhrzeiten und keine Dorfbewohner-Zahlen
 for(const h of[...x.st,...x.r])if(/\d:\d\d|\d+ (Leute|Dorfbewohner)/.test([].concat(h).join(' ')))bad(`${c}: Bauplan statt Strategie`,w)}
// Paarungen: jede der 625 muss sich berechnen lassen, jede Angriffs-Einheit muss es im genannten Zeitalter geben
let pa=0;for(const g in M.CIV){if(!(M.TR[g]||[]).length)bad(`${g}: kein typischer Angriff`,g);for(const t of M.TR[g]||[]){if(t[2]&&!JSON.parse(fs.readFileSync('dist/units.json')).some(u=>u.b==t[2]&&u.f.split(' ').includes(g)&&u.a<=t[1]))bad(`${g}: ${t[2]} gibt es in Zeitalter ${t[1]} nicht`,t[0]);
 if(t[2])for(const c in M.CIV){pa++;const h=M.konter(c,g,t);const mx=M.MX[c+'-'+g]||'',lw=(h.match(/Lass dagegen weg:<\/b> ([^<]*)/)||['',''])[1];for(const u of lw.split(/, | und /))if(u&&mx.includes(u.replace(/ \(.*/,'').replace('.','')))bad(`${c} gegen ${g}: Hinweis und Rechner widersprechen sich bei ${u}`,t[0]);if(/undefined|NaN/.test(h)||h.length<40||t[1]>1&&M.duell(c,t[1],g,t[2],t[1]).length<2)bad(`${c} gegen ${g}: keine Antwort`,t[0])}}}
for(const k in M.MX)if(k.split('-').length!=2||!k.split('-').every(c=>M.CIV[c]))bad('Matchup-Hinweis mit falschem Kürzel '+k,k);
for(const c in M.PL)for(const l in M.PL[c])if(!M.LM[c].some(x=>x[1]==l))bad(`${c}: Pro-Hinweis zu unbekanntem Wahrzeichen ${l}`,l);
// Profile: vollständig, ohne Rechnungen, nur eigene Einheiten und Technologien in Stärken und Kombinationen
const strip=n=>n.replace(/^(Early|Hardened|Veteran|Vanguard|Elite) /,'').replace(/ \(.*/,''),own={},T=JSON.parse(fs.readFileSync('data/technologies.json')).data,UU=JSON.parse(fs.readFileSync('data/units.json')).data;
for(const x of[...T,...UU])for(const c of x.civs)(own[strip(x.name)]??=new Set).add(c);const names=Object.keys(own).filter(n=>n.length>4&&/[A-Z]/.test(n)).sort((a,b)=>b.length-a.length);
for(const c in M.CIV){const p=M.PF[c],w='Profil '+c;if(!p||p.s.length<3||p.k.length<3||p.c.length<3||!p.d){bad(`${c}: Profil unvollständig`,w);continue}
 if(!(M.GEG[c]||[]).every(g=>M.CIV[g]))bad(`${c}: Gegnerliste kaputt`,w);
 let t=JSON.stringify([p.s,p.k,p.d,M.SR[c],M.EK[c],M.fcl(c)]).replace(/Fast Castle|Castle Rush/g,'').replace(/Daimyo( Manor|-Ausbau)|Shinobi(-Überfall)?/g,m=>/^Shin/.test(m)&&!/^(ja|sen)$/.test(c)?m:'').replaceAll('’',"'");if(/pro Minute|÷/.test(t))bad(`${c}: Rechnung im Profil`,w);
 if(AV[c]&&!/^(od|hr)$/.test(c)){const x=JSON.stringify([p.s,p.k,p.d,M.SR[c],M.EK[c].map(q=>q[2])]).match(new RegExp(AV[c]));if(x)bad(`${c}: Profil empfiehlt ${x[0]}`,w)}
 for(const n of names)if(t.includes(n)){if(!own[n].has(c))bad(`${c}: ${n} gehört nicht zu dieser Fraktion`,w);t=t.replaceAll(n,'~')}}
for(const k in M.MX){const[a,b]=k.split('-');let t=M.MX[k].replaceAll('’',"'").replace(/Fast Castle|Cow Boom/g,'');for(const n of names)if(t.includes(n)){if(!own[n].has(a)&&!own[n].has(b))bad(`Matchup ${k}: ${n} gehört keiner der beiden`,k);t=t.replaceAll(n,'~')}}
console.log(`Prüfung: ${n} Texte, ${pa} Paarungen, ${err.size} Fehler`);for(const[t,x]of err)console.log(` - ${t} (${x.n}x, z. B. ${x.w})`);
if(err.size)process.exit(1);
