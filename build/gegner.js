// Holt die drei schwersten Gegner je Fraktion aus der öffentlichen Statistik von AoE4World.
// Klappt das nicht, bleiben die zuletzt eingetragenen Werte in src/index.html gültig.
const fs=require('fs');
const ID={abbasid_dynasty:'ab',ayyubids:'ay',byzantines:'by',chinese:'ch',delhi_sultanate:'de',english:'en',french:'fr',golden_horde:'gol',house_of_lancaster:'hl',holy_roman_empire:'hr',japanese:'ja',jeanne_darc:'je',jin_dynasty:'jin',knights_templar:'kt',malians:'ma',macedonian_dynasty:'mac',mongols:'mo',order_of_the_dragon:'od',ottomans:'ot',rus:'ru',scots:'sco',sengoku_daimyo:'sen',tughlaq_dynasty:'tug',vikings:'vik',zhu_xis_legacy:'zx'};
(async()=>{try{
 const r=await fetch('https://aoe4world.com/api/v0/stats/rm_solo/matchups',{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'strategy-calculator.com (Fanprojekt)'}});if(!r.ok)throw Error('HTTP '+r.status);
 const o={};for(const x of(await r.json()).data){const a=ID[x.civilization],b=ID[x.other_civilization];if(a&&b&&a!=b&&x.games_count>=150)(o[a]??=[]).push([b,x.win_rate])}
 const g={};for(const c of Object.values(ID)){if((o[c]||[]).length<3)throw Error('zu wenige Spiele für '+c);g[c]=o[c].sort((x,y)=>x[1]-y[1]).slice(0,3).map(x=>x[0])}
 fs.writeFileSync('data/gegner.json',JSON.stringify(g));fs.writeFileSync('data/quoten.json',JSON.stringify(Object.fromEntries(Object.entries(o).map(([c,l])=>[c,Object.fromEntries(l.map(([b,w])=>[b,Math.round(w*10)/10]))]))));console.log('Gegner-Statistik aktualisiert')}
catch(e){console.log('Gegner-Statistik nicht erreichbar, nehme die letzten Werte:',e.message)}})();
