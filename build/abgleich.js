// Zeigt je Wahrzeichen den eigenen Text neben Beschreibung, Fähigkeiten, Einheiten und Technik aus dem Datensatz.
// Nach jedem Balance-Patch lesen: node build/abgleich.js sen de ...   (ohne Angabe: alle)
const fs=require('fs'),cp=require('child_process');const G=k=>JSON.parse(cp.execSync(`git -C data/repo show HEAD:${k}/all.json`,{maxBuffer:3e8})).data;const J=f=>JSON.parse(fs.readFileSync(f)).data;const A=G('abilities'),B=G('buildings'),U=G('units'),T=J('data/technologies.json');
const s=fs.readFileSync('src/index.html','utf8');const i=s.indexOf('const LM={'),j=s.indexOf('const LMT=');const LM=new Function(s.slice(i,j)+';return LM')();
const cl=t=>(t||'').replace(/\s+/g,' ').trim();const n=x=>x.toLowerCase().replace(/’/g,"'");
for(const c of process.argv[2]?process.argv.slice(2):Object.keys(LM))for(const x of LM[c]){const nm=x[1].replace(/ \(.*/,'').replace(/^.*: /,'').replace(/[„“]/g,'');const b=B.find(b=>b.civs.includes(c)&&n(b.name)==n(nm))||B.find(b=>b.civs.includes(c)&&n(b.name).includes(n(nm)));
 console.log(`\n[${c}] ${x[0]} ${nm}\n  ICH: ${x[2]} // ${x[3]}`);if(!b){console.log('  (kein Gebäude)');continue}
 console.log('  DATEN: '+cl(b.description).slice(0,420));
 for(const a of A)if(a.civs.includes(c)&&(a.producedBy||[]).includes(b.baseId))console.log('  FÄHIGKEIT '+a.name+': '+cl(a.description).slice(0,330)+(a.cooldown?` [cd ${a.cooldown}]`:''));
 const only=U.filter(u=>u.civs.includes(c)&&(u.producedBy||[]).length&&u.producedBy.every(p=>p==b.baseId)).map(u=>u.name+' '+u.age);if(only.length)console.log('  NUR HIER: '+only.join(', '));
 const te=T.filter(t=>t.civs.includes(c)&&(t.producedBy||[]).length&&t.producedBy.every(p=>p==b.baseId));if(te.length)console.log('  TECH NUR HIER: '+te.map(t=>t.name+': '+cl(t.description).slice(0,120)).join(' || '))}
