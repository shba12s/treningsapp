'use strict';
/* Felles kode for appen (index.html) og admin (admin.html) */
const $=s=>document.querySelector(s);
const mem={}; // reserve hvis nettleseren ikke tillater lagring
const get=k=>{try{const v=localStorage.getItem('trening.'+k);return v?JSON.parse(v):(mem[k]??null)}catch(e){return mem[k]??null}};
const put=(k,v)=>{mem[k]=v;try{v==null?localStorage.removeItem('trening.'+k):localStorage.setItem('trening.'+k,JSON.stringify(v))}catch(e){toast('Kunne ikke lagre på denne enheten')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tall=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?Math.round(n*100)/100:0};
const vis=n=>String(n).replace('.',',');
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dato=t=>new Date(t).toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'});
const nyId=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- Plan: utkastet i admin vinner over plan.json på denne enheten til det publiseres ---------- */
const gyldig=p=>p&&Array.isArray(p.dager)&&p.dager.every(d=>d&&d.id&&Array.isArray(d.ovelser))&&p.ovelser&&typeof p.ovelser==='object';
const totMin=b=>b.reduce((a,x)=>a+(+x.min||0),0);
function sikreCardio(o){o.enhet='cardio';if(!Array.isArray(o.felt))o.felt=[{navn:'Motstand',enhet:'',steg:1},{navn:'Fart',enhet:'',steg:1}];if(!Array.isArray(o.blokker)||!o.blokker.length)o.blokker=[{navn:'Jevn fart',min:30,v:o.felt.map(()=>0)}]}
function norm(p){p=structuredClone(p);for(const d of p.dager){if(d.type==='intervall'){const v=d.intervall||{varm:300,hard:60,rolig:90,runder:6,ned:300},b=[];const l=(navn,s)=>s&&b.push({navn,min:tall(s/60),v:[0,0]});
    l('Oppvarming',v.varm);for(let i=1;i<=v.runder;i++){l('Hardt drag '+i,v.hard);if(i<v.runder)l('Rolig',v.rolig)}l('Nedtrapping',v.ned);
    for(const o of d.ovelser)for(const id of[o.id,...(o.alt||[])]){const e=p.ovelser[id];if(e){e.blokker??=structuredClone(b);sikreCardio(e)}}d.type='cardio';delete d.intervall}}
  for(const o of Object.values(p.ovelser))if(o.enhet==='cardio')sikreCardio(o);
  if(!Array.isArray(p.standarduke)){ // plan fra før ukeplanen fantes
    p.standarduke=p.dager.slice(0,7).map((d,i)=>({id:'s'+(i+1),dag:[0,2,5,4,1,3,6][i],okt:d.id})).sort((a,b)=>a.dag-b.dag);
    if(!p.dager.some(d=>d.id==='lang')){const l=STD.dager.find(d=>d.id==='lang');p.dager.push(structuredClone(l));for(const k in l.prog)p.ovelser[k]??=structuredClone(STD.ovelser[k])}}
  if(!p.uker||typeof p.uker!=='object')p.uker={};
  const okter=[...p.dager,...Object.values(p.uker).flatMap(u=>u.okter.map(e=>e.egen).filter(Boolean))];
  for(const d of okter)if(d.type==='cardio')sikreProg(d,p);return p}
/* Opplegget (delene) hører til økta, så samme form kan ha ulikt opplegg i ulike økter */
function sikreProg(d,p=plan){d.prog??={};for(const o of d.ovelser)for(const k of[o.id,...(o.alt||[])]){const e=p.ovelser[k];if(e&&!d.prog[k]?.length)d.prog[k]=structuredClone(e.blokker||[{navn:'Jevn fart',min:30,v:[0,0]}])}}

/* Reserveplan: brukes bare til plan.json er lastet første gang. Rediger i admin, ikke her. */
const STD={"oppdatert":4,"dager":[{"id":"a","navn":"Trening 1","merke":"1","farge":"bla","type":"styrke","fokus":"Helkropp, fokus på bein og press","oppvarming":"5 min rolig sykkel eller gange, så ett lett sett av første øvelse.","ovelser":[{"id":"goblet","alt":["beinpress"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"brystpress","alt":["pushup"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"sitroing","alt":["manualroing"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"seteloft","alt":["laarcurl"],"sett":2,"min":10,"maks":15,"pause":60},{"id":"planke","alt":["deadbug"],"sett":2,"min":20,"maks":40,"pause":60}]},{"id":"b","navn":"Trening 2","merke":"2","farge":"gul","type":"styrke","fokus":"Helkropp, fokus på bakside og rygg","oppvarming":"5 min rolig romaskin eller gange, så ett lett sett av første øvelse.","ovelser":[{"id":"rdl","alt":["seteloft"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"nedtrekk","alt":["strikknedtrekk"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"stepup","alt":["splitt"],"sett":2,"min":8,"maks":10,"pause":90},{"id":"skulderpress","alt":["skuldermaskin"],"sett":2,"min":8,"maks":12,"pause":90},{"id":"fuglehund","alt":["deadbug"],"sett":2,"min":6,"maks":10,"pause":60}]},{"id":"i","navn":"Cardio","merke":"C","farge":"rod","type":"cardio","fokus":"30 minutter jevn kondisjon","oppvarming":"Du skal bli varm og andpusten, men fortsatt kunne si korte setninger. Skru ned hvis det blir for tungt.","ovelser":[{"id":"incline","alt":["roing","sykkel"]}],"prog":{"incline":[{"navn":"Oppvarming","min":5,"v":[2,4.5]},{"navn":"Slak bakke","min":5,"v":[5,4.5]},{"navn":"Bratt bakke","min":5,"v":[8,4.5]},{"navn":"Slak bakke","min":5,"v":[5,4.5]},{"navn":"Bratt bakke","min":5,"v":[8,4.5]},{"navn":"Nedtrapping","min":5,"v":[1,4]}],"roing":[{"navn":"Oppvarming","min":5,"v":[3,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Nedtrapping","min":5,"v":[3,18]}],"sykkel":[{"navn":"Oppvarming","min":5,"v":[3,75]},{"navn":"Jevn fart","min":20,"v":[6,80]},{"navn":"Nedtrapping","min":5,"v":[3,75]}]}},{"id":"lang","navn":"Langkjøring","merke":"L","farge":"gronn","type":"cardio","fokus":"45 minutter rolig ute eller på mølle","oppvarming":"Dette skal være rolig hele veien. Pulstallene er bare omtrentlige, gå etter prat-testen.","ovelser":[{"id":"jogg_rolig","alt":["sykkel"]}],"prog":{"jogg_rolig":[{"navn":"Rask gange","min":5,"v":[3,110]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange","min":2,"v":[3,120]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange","min":2,"v":[3,120]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange ned","min":6,"v":[2,110]}],"sykkel":[{"navn":"Oppvarming","min":5,"v":[3,75]},{"navn":"Rolig og jevnt","min":35,"v":[4,80]},{"navn":"Nedtrapping","min":5,"v":[3,75]}]}}],
"ovelser":{"goblet":{"navn":"Goblet knebøy","muskler":"Lår og sete","tips":["Hold manualen tett inntil brystet","Sett deg ned mellom hoftene","Hele foten i gulvet"],"enhet":"kg","steg":2,"video":""},
"beinpress":{"navn":"Beinpress","muskler":"Lår og sete","tips":["Hele korsryggen mot puta","Senk rolig, press gjennom hele foten","Ikke smell knærne rett ut"],"enhet":"kg","steg":5,"video":""},
"brystpress":{"navn":"Brystpress med manualer","muskler":"Bryst, skuldre og triceps","tips":["Skulderbladene ned og sammen","Albuene litt inn mot kroppen","Senk rolig til brysthøyde"],"enhet":"kg","steg":1,"video":""},
"pushup":{"navn":"Push-up mot benk","muskler":"Bryst, skuldre og triceps","tips":["Rett linje fra hode til hæl","Brystet mot benken","Høyere benk gjør det lettere"],"enhet":"reps","steg":1,"video":""},
"sitroing":{"navn":"Sittende roing","muskler":"Øvre rygg og biceps","tips":["Sitt høyt med stolt bryst","Trekk albuene bakover","Slipp rolig fram igjen"],"enhet":"kg","steg":2.5,"video":""},
"manualroing":{"navn":"Enarms manualroing","muskler":"Øvre rygg og biceps","tips":["Støtt deg med hånda på benken","Trekk manualen mot hofta","Like mange på hver side"],"enhet":"kg","steg":2,"video":""},
"seteloft":{"navn":"Seteløft","muskler":"Sete og bakside lår","tips":["Hælene nær setet","Press hofta opp og klem setet","Unngå å svaie ryggen på toppen"],"enhet":"kg","steg":2.5,"video":""},
"laarcurl":{"navn":"Lårcurl i maskin","muskler":"Bakside lår","tips":["Still knærne på linje med leddet i maskinen","Trekk kontrollert","Bruk to sekunder tilbake"],"enhet":"kg","steg":2.5,"video":""},
"planke":{"navn":"Planke","muskler":"Mage og kjerne","tips":["Albuene under skuldrene","Stram mage og sete","Pust rolig hele veien"],"enhet":"sek","steg":5,"video":""},
"deadbug":{"navn":"Dead bug","muskler":"Mage og kjerne","tips":["Korsryggen i gulvet","Senk motsatt arm og bein","Gå bare så langt du har kontroll"],"enhet":"reps","steg":1,"video":""},
"rdl":{"navn":"Rumensk markløft","muskler":"Bakside lår og sete","tips":["Skyv hofta bakover","Manualene tett langs beina","Stopp når det strammer bak lårene"],"enhet":"kg","steg":2,"video":""},
"nedtrekk":{"navn":"Nedtrekk","muskler":"Rygg og biceps","tips":["Trekk stanga mot øvre bryst","Tenk albuene ned i lomma","Slipp rolig helt opp"],"enhet":"kg","steg":2.5,"video":""},
"strikknedtrekk":{"navn":"Nedtrekk med strikk","muskler":"Rygg og biceps","tips":["Fest strikken godt over deg","Trekk albuene ned langs siden","Hold igjen på vei opp"],"enhet":"reps","steg":1,"video":""},
"stepup":{"navn":"Step-up på kasse","muskler":"Lår og sete","tips":["Hele foten på kassa","Press fra med beinet som står på kassa","Repetisjonene gjelder per bein"],"enhet":"kg","steg":1,"video":""},
"splitt":{"navn":"Splittknebøy","muskler":"Lår og sete","tips":["Lang nok avstand til å stå støtt","Bakre kne rett ned","Hold deg gjerne i noe for balansen"],"enhet":"kg","steg":1,"video":""},
"skulderpress":{"navn":"Sittende skulderpress","muskler":"Skuldre og triceps","tips":["Ryggen mot støtten","Press opp uten å svaie","Senk til ørehøyde"],"enhet":"kg","steg":1,"video":""},
"skuldermaskin":{"navn":"Skulderpress i maskin","muskler":"Skuldre og triceps","tips":["Still setet så håndtakene er i skulderhøyde","Press jevnt","Senk rolig"],"enhet":"kg","steg":2.5,"video":""},
"fuglehund":{"navn":"Fuglehund","muskler":"Kjerne og korsrygg","tips":["Hendene under skuldrene, knærne under hofta","Strekk motsatt arm og bein","Hold hofta i ro. Repetisjonene gjelder per side"],"enhet":"reps","steg":1,"video":""},
"incline":{"navn":"Incline gange","muskler":"Kondisjon, sete og legger","tips":["Slipp håndtakene så godt du kan","Len deg lett fram fra anklene, ikke fra hofta","Senk farten før du begynner å holde deg fast"],"enhet":"cardio","steg":1,"video":"","felt":[{"navn":"Stigning","enhet":"%","steg":1},{"navn":"Fart","enhet":"km/t","steg":0.5}],"blokker":[{"navn":"Oppvarming","min":5,"v":[2,4.5]},{"navn":"Slak bakke","min":5,"v":[5,4.5]},{"navn":"Bratt bakke","min":5,"v":[8,4.5]},{"navn":"Slak bakke","min":5,"v":[5,4.5]},{"navn":"Bratt bakke","min":5,"v":[8,4.5]},{"navn":"Nedtrapping","min":5,"v":[1,4]}]},
"roing":{"navn":"Roing","muskler":"Kondisjon, bein og rygg","tips":["Press fra med beina først, så rygg, så armer","Motsatt rekkefølge på vei fram","Lange, rolige tak framfor mange raske"],"enhet":"cardio","steg":1,"video":"","felt":[{"navn":"Motstand","enhet":"","steg":1},{"navn":"Tak","enhet":"per min","steg":1}],"blokker":[{"navn":"Oppvarming","min":5,"v":[3,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Jevnt press","min":4,"v":[4,22]},{"navn":"Rolig","min":1,"v":[4,18]},{"navn":"Nedtrapping","min":5,"v":[3,18]}]},
"sykkel":{"navn":"Sykkel","muskler":"Kondisjon og lår","tips":["Liten bøy i kneet når pedalen er nederst","Hold jevn tråkkfrekvens"],"enhet":"cardio","steg":1,"video":"","felt":[{"navn":"Motstand","enhet":"","steg":1},{"navn":"Tråkk","enhet":"per min","steg":5}],"blokker":[{"navn":"Oppvarming","min":5,"v":[3,75]},{"navn":"Jevn fart","min":20,"v":[6,80]},{"navn":"Nedtrapping","min":5,"v":[3,75]}]},
"jogg_rolig":{"navn":"Rolig jogg","muskler":"Kondisjon og bein","tips":["Så rolig at du kan prate i hele setninger","Gå når du trenger det","Korte, lette steg"],"enhet":"cardio","steg":1,"video":"","felt":[{"navn":"Anstrengelse","enhet":"av 10","steg":1},{"navn":"Puls","enhet":"slag/min","steg":5}],"blokker":[{"navn":"Rask gange","min":5,"v":[3,110]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange","min":2,"v":[3,120]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange","min":2,"v":[3,120]},{"navn":"Rolig jogg","min":10,"v":[4,140]},{"navn":"Gange ned","min":6,"v":[2,110]}]}},
"standarduke":[{"id":"s1","dag":0,"okt":"a"},{"id":"s2","dag":2,"okt":"b"},{"id":"s3","dag":5,"okt":"i"}],"uker":{}};
let plan;
function velgPlan(){let p=STD;for(const k of['publisert','utkast']){const q=get(k);if(gyldig(q)&&(q.oppdatert||0)>=(p.oppdatert||0))p=q}plan=norm(p)}
function lagrePlan(){plan.oppdatert=Date.now();put('utkast',plan)}
const ov=id=>plan.ovelser[id]||{navn:'Slettet øvelse',muskler:'',tips:[],enhet:'kg',steg:1,video:''};
const verdiTxt=(b,o)=>(o.felt||[]).map((f,i)=>`${vis(b.v?.[i]??0)}${f.enhet?' '+f.enhet:''}`).join(', ');
function profil(bl,naa){const mx=[0,1].map(i=>Math.max(...bl.map(b=>+b.v?.[i]||0),.01)),h=b=>[0,1].reduce((a,i)=>a+(+b.v?.[i]||0)/mx[i],0)/2;
  return`<div class="prof" aria-hidden="true">${bl.map((b,i)=>`<i class="${i<naa?'fer':i===naa?'n':''}" style="flex:${b.min||1} 1 0;height:${Math.max(14,Math.round(h(b)*100))}%"></i>`).join('')}</div>`}
const plate=d=>`<span class="plate" aria-hidden="true">${esc(d.merke||(d.navn||'?')[0])}</span>`;
const malTxt=o=>`${o.sett} × ${o.min===o.maks?o.min:o.min+'–'+o.maks}${ov(o.id).enhet==='sek'?' sek':''}`;

/* ---------- Uker: nøkkelen er datoen for mandagen, f.eks. 2027-01-04 ---------- */
const DAGER=['Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag','Søndag'];
const isoDag=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ukedag=(d=new Date())=>(d.getDay()+6)%7;
function mandag(d=new Date()){d=new Date(d);d.setHours(0,0,0,0);d.setDate(d.getDate()-ukedag(d));return d}
const fraNok=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const nokkel=(n=0,k)=>{const d=k?fraNok(k):mandag();d.setDate(d.getDate()+7*n);return isoDag(d)};
function ukenr(k){const d=fraNok(k);d.setDate(d.getDate()+3);const j=new Date(d.getFullYear(),0,4);return 1+Math.round((mandag(d)-mandag(j))/6048e5)}
function ukeTxt(k){const a=fraNok(k),b=new Date(a);b.setDate(b.getDate()+6);const f=d=>d.toLocaleDateString('nb-NO',{day:'numeric',month:'short'});return f(a)+' – '+f(b)}
const ukeFor=k=>plan.uker[k]||{okter:plan.standarduke,notat:''};
const oktFor=e=>e.egen||plan.dager.find(d=>d.id===e.okt);
const iUka=k=>ukeFor(k).okter.map(e=>({...e,d:oktFor(e)})).filter(e=>e.d).sort((a,b)=>a.dag-b.dag);
const former=d=>d.ovelser.slice(0,1).flatMap(o=>[o.id,...(o.alt||[])]).filter(k=>plan.ovelser[k]);

/* ---------- Bilde og video ---------- */
const kilde=(mappe,v)=>/^https:\/\//.test(v)?v:mappe+'/'+encodeURIComponent(v.replace(/^(videos|bilder)\//,''));

/* Egne bilder og videoer ligger i nettleserens database (IndexedDB) på denne enheten og sendes aldri noe sted. */
const egne=new Set(), egenUrl={};let dbP;
function db(){return dbP??=new Promise((ok,feil)=>{const r=indexedDB.open('trening-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>ok(r.result);r.onerror=()=>feil(r.error)}).catch(e=>{dbP=null;throw e})}
async function dbGjor(modus,fn){const d=await db();return new Promise((ok,feil)=>{const t=d.transaction('m',modus),r=fn(t.objectStore('m'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>feil(t.error||r.error)})}
const hentEgen=id=>dbGjor('readonly',s=>s.get(id));
async function settEgen(id,blob){await dbGjor('readwrite',s=>s.put(blob,id));glemUrl(id);egne.add(id)}
async function slettEgen(id){await dbGjor('readwrite',s=>s.delete(id));glemUrl(id);egne.delete(id)}
function glemUrl(id){if(egenUrl[id]){URL.revokeObjectURL(egenUrl[id].url);delete egenUrl[id]}}
const egneKlar=dbGjor('readonly',s=>s.getAllKeys()).then(k=>k.forEach(x=>egne.add(x))).catch(()=>{});
/* Bilder krympes, og stedsdata i bildet følger da ikke med */
const erHeic=f=>/hei[cf]/i.test(f.type)||/\.hei[cf]$/i.test(f.name||'');
let heicP;const heicHjelp=()=>heicP??=new Promise((ok,feil)=>{const s=document.createElement('script');s.src='heic.js';s.onload=ok;s.onerror=()=>{heicP=null;feil()};document.head.append(s)});
async function krymp(f){const b=await krympDirekte(f);if(b||!erHeic(f))return b;
  try{toast('Gjør om iPhone-bildet …');await heicHjelp();const j=await heic2any({blob:f,toType:'image/jpeg',quality:.9});return await krympDirekte(Array.isArray(j)?j[0]:j)}catch(e){return null}}
async function krympDirekte(f){try{const b=await createImageBitmap(f),s=Math.min(1,1400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.85))}catch(e){return null}}
async function tattImot(id,f){
  const bilde=f.type.startsWith('image/')||erHeic(f)||(!f.type&&/\.(jpe?g|png|webp|gif)$/i.test(f.name));if(!bilde&&!f.type.startsWith('video/')){toast('Velg et bilde eller en video');return false}
  if(f.size>200e6){toast('Videoen er over 200 MB. Klipp den kortere først.');return false}
  toast('Lagrer …');const b=bilde?await krymp(f):f;if(!b){toast('Bildet kunne ikke leses. Prøv JPG eller PNG.');return false}
  try{await settEgen(id,new Blob([b],{type:b.type}));try{navigator.storage?.persist?.()}catch(e){}toast('Lagret på denne enheten');return true}
  catch(e){toast(e?.name==='QuotaExceededError'?'Det er ikke plass til fila på enheten.':'Kunne ikke lagre fila i denne nettleseren.');return false}}
/* Tar i bruk en ny versjon av appen med en gang den er lastet ned */
function oppdaterSelv(kan){if(!('serviceWorker'in navigator)||location.protocol!=='https:')return;const hadde=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadde&&kan())location.reload()})}
/* Pakke: 4 byte lengde, innholdsfortegnelse (JSON), så alle filene etter hverandre */
async function lagPakke(){await egneKlar;if(!egne.size)return toast('Ingen egne bilder eller videoer på denne enheten');toast('Lager pakke …');
  try{const l=[];for(const id of egne)l.push([id,await hentEgen(id)]);const hode=new TextEncoder().encode(JSON.stringify(l.map(([id,b])=>({id,navn:ov(id).navn,type:b.type,str:b.size})))),n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,hode.length);
    const fil=new File([n,hode,...l.map(x=>x[1])],'treningsbilder.pakke',{type:'application/octet-stream'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[fil]}))try{return await navigator.share({files:[fil]})}catch(e){if(e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(fil);a.download=fil.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch(e){toast('Kunne ikke lage pakken')}}
async function lesPakke(f){let l;try{const n=new DataView(await f.slice(0,4).arrayBuffer()).getUint32(0);if(n>5e6)throw 0;l=JSON.parse(await f.slice(4,4+n).text());let p=4+n;if(!Array.isArray(l)||l.reduce((s,x)=>s+x.str,p)!==f.size)throw 0;
    for(const x of l){if(!/^(image|video)\//.test(x.type))throw 0;x.b=f.slice(p,p+=x.str,x.type)}}catch(e){toast('Dette er ikke en hel bildepakke');return false}
  try{toast('Henter inn …');for(const x of l)await settEgen(String(x.id),new Blob([await x.b.arrayBuffer()],{type:x.type}));toast(`${l.length} ${l.length===1?'fil':'filer'} hentet inn`);return true}catch(e){toast('Ikke plass til alle filene på enheten');return true}}
function egenHTML(id,navn){const e=egenUrl[id];
  if(!e){hentEgen(id).then(b=>{if(!b)return;egenUrl[id]??={url:URL.createObjectURL(b),video:b.type.startsWith('video/')};document.querySelectorAll('[data-egen]').forEach(x=>{if(x.dataset.egen===id)x.outerHTML=egenHTML(id,navn)})}).catch(()=>{});return`<div class="vid" data-egen="${esc(id)}"></div>`}
  return e.video?`<div class="vid"><video src="${e.url}" muted loop autoplay playsinline controls aria-label="Video: ${esc(navn)}"></video></div>`:`<div class="vid"><img src="${e.url}" alt="${esc(navn)}"></div>`}
function videoHTML(o,id,tomt=''){
  if(egne.has(id))return egenHTML(id,o.navn);
  const v=(o.video||'').trim(),b=(o.bilde||'').trim(),bs=b&&esc(kilde('bilder',b));
  if(!v)return b?`<div class="vid"><img src="${bs}" alt="${esc(o.navn)}"></div>`:`<div class="novid">Ingen bilde eller video ennå.${tomt}</div>`;
  const yt=v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/), vm=v.match(/vimeo\.com\/(\d+)/);
  const inn=yt?`https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0`:vm?`https://player.vimeo.com/video/${vm[1]}?autoplay=1`:null;
  if(inn)return`<div class="vid">${b?`<img src="${bs}" alt="">`:''}<button data-a="spill" data-u="${esc(inn)}">▶ Vis video</button></div>`;
  return`<div class="vid"><video src="${esc(kilde('videos',v))}" ${b?`poster="${bs}"`:''} muted loop autoplay playsinline controls preload="metadata" aria-label="Video: ${esc(o.navn)}"></video></div>`}
document.addEventListener('loadedmetadata',e=>{const v=e.target;if(v.videoWidth)v.parentNode.style.aspectRatio=v.videoWidth+'/'+v.videoHeight},true);
document.addEventListener('load',e=>{const v=e.target;if(v.tagName==='IMG'&&v.parentNode.className==='vid'&&v.parentNode.children.length===1)v.parentNode.style.aspectRatio=v.naturalWidth+'/'+v.naturalHeight},true);
document.addEventListener('error',e=>{const t=e.target;if(!t.closest?.('.vid'))return;if(t.tagName==='VIDEO'||t.parentNode.children.length===1){const d=document.createElement('div');d.className='novid';d.textContent=`Fant ikke ${t.tagName==='VIDEO'?'videoen':'bildet'}. Prøv å legge det inn på nytt.`;t.parentNode.replaceWith(d)}else if(t.tagName==='IMG')t.remove()},true);
velgPlan();
