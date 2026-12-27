const fs=require('fs');const src=fs.readFileSync('src/index.html','utf8');
const a=src.indexOf('const CIV={'),b=src.indexOf("function sim(X,nx");
const pre=src.slice(a,b).replace("let U=[]","var U=JSON.parse(fs.readFileSync('dist/units.json')).map(r=>(r.F=r.f.split(' '),r))");
const M=new Function('fs','localStorage',pre+';return{U,CIV,T,has,stat,hit,techs,cap,strip,UP,ages:0}')(fs,{});
const {U,CIV,T,has,stat,hit,techs,cap,strip}=M;
const GEN=['eat','oda','bio','inc','sw'];
const EX=/wynguard|hippodrome|khaganate|levy|bannerman|bedouin-swordsman|amir-warrior|sultans-elite|scout|shield-maiden|mansa|freeborn|daimyo|city-guard|provincial|retinue|imperial-guard|yuan-raider|garrison|contingent|ranged-spec|healer|batu|black-rider|ghillie|worker|villager|tower-elephant|lord-of/;
const KT=[['serjeant','hospitaller-knight','chevalier-confrere'],['genitour','genoese-crossbowman','heavy-spearman'],['condottiero','teutonic-knight','szlachta-cavalry']];
const BY=['keshik','ghulam','longbowman','landsknecht','streltsy','javelin-thrower','camel-rider','grenadier'];
function mk(civ,b,age,gen){const l=U.filter(r=>r.b==b&&r.F.includes(civ)&&r.a<=age).sort((x,y)=>y.a-x.a)[0];if(!l)return null;
 const s={civ,b,a:age,w:0,ch:true,tw:{},up:{},te:techs(civ,l,age).map(t=>t[0]).filter(i=>!gen||GEN.includes(i))};for(const k of['md','rd','ma','ra'])s.up[k]=Math.min(gen?3:9,cap(civ,k,age));
 const x=stat(s,l);x.cav=has(l,'cavalry');x.spear=has(l,'spearman');x.rng=x.ws[0].t!='m';x.age=age;x.b=b;return x}
function army(us,sh,bud,pop){const g=us.map((u,i)=>({u,n:Math.max(1,Math.round(bud*sh[i]/(pop?u.p:u.co)))}));return g}
function fight(A,B){
 const S=[A,B].map(G=>{const hp=[],gi=[];G.forEach((g,i)=>{for(let k=0;k<g.n;k++){hp.push(g.u.h);gi.push(i)}});const n=hp.length;return{G,hp:Float64Array.from(hp),gi,nx:new Float64Array(n),tg:new Int32Array(n).fill(-1),at:new Int16Array(n),al:G.map(g=>g.n),fst:new Uint8Array(n).fill(1),val:G.map(g=>g.u.co||g.u.h)}});
 const start=G=>{let i=0;return G.map(g=>{const s=i;i+=g.n;return s})};const st=[start(A),start(B)];
 const inf=S.map((s,k)=>{const E=S[1-k].G;const er=Math.max(...E.map(g=>g.u.rg));return s.G.map(g=>{const u=g.u;const dm=E.map(e=>u.ws.reduce((q,w)=>q+hit(w,e.u).all*u.ws[0].s/w.s,0));const op=E.map(e=>u.o&&(u.o.t=='r'||!e.u.r.l.includes('spearman'))?hit(u.o,e.u).all:0);
  const v=E.map((e,j)=>Math.min(1,dm[j]/e.u.h)*(e.u.co||1));let ord=E.map((_,j)=>j);const front=j=>!E[j].u.rng;
  if(u.rng||u.cav)ord.sort((x,y)=>v[y]-v[x]);else if(u.spear)ord.sort((x,y)=>(E[y].u.cav-E[x].u.cav)||(front(y)-front(x)));else ord.sort((x,y)=>(front(y)-front(x))||v[y]-v[x]);
  const dl=Math.max(0,(er-u.rg)/u.v*(er-u.rg>1?1:0));return{dm,op,ord,dl:dl+(u.cav&&!u.rng?.6:0),sp:u.ws[0].s}})});
 S.forEach((s,k)=>{for(let i=0;i<s.hp.length;i++)s.nx[i]=inf[k][s.gi[i]].dl+(i%5)*.12});
 for(let t=0;t<240;t+=.25){const D=[];
  for(let k=0;k<2;k++){const s=S[k],e=S[1-k];if(!s.al.some(x=>x)||!e.al.some(x=>x))return res(S);
   for(let i=0;i<s.hp.length;i++){if(s.hp[i]<=0||s.nx[i]>t)continue;const I=inf[k][s.gi[i]],u=s.G[s.gi[i]].u;let q=s.tg[i];
    if(q<0||e.hp[q]<=0){if(q>=0)e.at[q]--;q=-1;const lim=u.rng?99:5;
     for(const j of I.ord){if(!e.al[j])continue;let m=-1;const z=st[1-k][j];for(let y=z;y<z+e.G[j].n;y++)if(e.hp[y]>0&&(u.rng||e.at[y]<lim)&&(m<0||e.at[y]<e.at[m]))m=y;if(m>=0){q=m;break}}
     s.tg[i]=q;if(q<0){s.nx[i]=t+.5;continue}e.at[q]++;if(!u.rng&&!s.fst[i]){s.nx[i]=t+.7/u.v;continue}}
    const j=e.gi[q];let d=I.dm[j];if(s.fst[i]){if(I.op[j])d=I.op[j];s.fst[i]=0}D.push(1-k,q,d);s.nx[i]=t+I.sp}}
  for(let x=0;x<D.length;x+=3){const s=S[D[x]],q=D[x+1];if(s.hp[q]>0){s.hp[q]-=D[x+2];if(s.hp[q]<=0)s.al[s.gi[q]]--}}}
 return res(S)}
function res(S){const v=S.map(s=>{let q=0,z=0;for(let i=0;i<s.hp.length;i++){const g=s.G[s.gi[i]].u;z+=g.co;if(s.hp[i]>0)q+=g.co*(.4+.6*s.hp[i]/g.h)}return q/z});return v[0]-v[1]}
const BN={cav:'Ritter und Bogenschützen',inf:'schwere Infanterie und Armbrüste',lig:'Speerträger und Bogenschützen',hor:'leichte Reiter und Fernkampf',mel:'reiner Nahkampf',gun:'Handkanonen und schwere Infanterie'};
function bench(age){const m=(c,b)=>mk(c,b,age,1);const ar=m('ch','archer'),sp=m('ch','spearman'),ho=m('ch','horseman'),ma=m(age==2?'hr':'en','man-at-arms'),kn=m(age==2?'ru':'en','knight'),cb=age>2?m('ch','crossbowman'):ar,hc=age>3?m('ch','handcannoneer'):null;
 const B={cav:[[kn,ar],[.6,.4]],inf:[[ma,cb],[.5,.5]],lig:[[sp,ar],[.45,.55]],hor:[[ho,age>2?cb:ar],[.45,.55]],mel:[[ma,sp],[.6,.4]]};if(hc)B.gun=[[ma,hc],[.45,.55]];return B}
const LATE=(b,a)=>b=='sk-ne-crossbowmen'&&a<3;
const only=process.argv[2]?process.argv[2].split(','):Object.keys(CIV),out={};
for(const civ of only){out[civ]={};for(const age of[2,3,4]){const B=bench(age),bk=Object.keys(B);
 const bs=[...new Set(U.filter(r=>r.F.includes(civ)&&r.a<=age&&!r.H&&r.g!='Belagerung'&&!EX.test(r.b)&&!LATE(r.b,age)&&r.c.some(x=>x)&&(civ!='by'||!r.c[4]||BY.includes(r.b))).map(r=>r.b))].filter(b=>!(civ=='kt'&&age<4&&KT[2].includes(b)));
 const us=bs.map(b=>mk(civ,b,age)).filter(u=>u&&u.co);
 const bud=age==2?2600:3600,C=[];
 const ok=l=>!(civ=='kt'&&KT.some(g=>l.filter(u=>g.includes(u.b)).length>1))&&!(civ=='by'&&l.filter(u=>u.r.c[4]).length>1);
 for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const l=[us[i],us[j]];if(!ok(l))continue;for(const s of[[.5,.5],[.65,.35],[.35,.65]])C.push([l,s]);for(let k=j+1;k<us.length;k++){const l=[us[i],us[j],us[k]];if(ok(l))C.push([l,[.34,.33,.33]])}}
 const ben=pop=>Object.fromEntries(bk.map(k=>[k,army(...B[k],pop?60:bud,pop)]));const b0=ben(0),b1=age==4?ben(1):null;
 const run=(l,s,k)=>{let r=fight(army(l,s,bud),b0[k]);if(b1)r=(r+fight(army(l,s,60,1),b1[k]))/2;return r};
 const R=C.map(([l,s])=>{const r={};bk.forEach(k=>r[k]=run(l,s,k));return{l,s,r}});
 const sc=x=>{const v=bk.map(k=>x.r[k]);return .65*v.reduce((p,q)=>p+q)/v.length+.35*Math.min(...v)};
 const pack=x=>({u:x.l.map((u,i)=>[u.b,Math.round(x.s[i]*100)]),r:Object.fromEntries(bk.map(k=>[k,Math.round(x.r[k]*100)])),s:Math.round(sc(x)*100)});
 const mix=x=>x.l.some(u=>u.rng)&&x.l.some(u=>!u.rng);
 const same=(x,y)=>x.l.length==y.l.length&&x.l.every(u=>y.l.includes(u));
 const top=(f,n,flt)=>{const o=[];for(const x of R.filter(flt||(()=>1)).sort((p,q)=>f(q)-f(p))){if(o.some(y=>same(x,y)||x.l.filter(u=>y.l.includes(u)).length>=Math.min(x.l.length,y.l.length)))continue;o.push(x);if(o.length==n)break}return o.map(pack)};
 const O={all:top(sc,2,mix),alt:top(sc,1)};for(const k of bk)O[k]=top(x=>x.r[k]+.15*sc(x),1);out[civ][age]=O}
 console.error(civ,'III',JSON.stringify(out[civ][3].all),'IV',JSON.stringify(out[civ][4].all.map(x=>x.u)))}
fs.writeFileSync('dist/combos.json',JSON.stringify(out));
