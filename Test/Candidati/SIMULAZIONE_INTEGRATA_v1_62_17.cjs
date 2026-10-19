// Mio Civ — simulazione end-to-end candidata v1.62.17 con Chromium.
// Invocazione: node Test/Candidati/SIMULAZIONE_INTEGRATA_v1_62_17.cjs --albe 100 --mondo excel
// Dipendenza solo per il test: Playwright. NON modifica il codice del Gioco.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const game=path.join(root,'Gioco/Candidati/MioCiv_LePrimeLune_v1_62_17_Condizioni_Risorse_Atlante_v5_5_CANDIDATO.html');
const catalog=path.join(root,'Documentazione/Candidati/ESEMPIO_CATALOGO_v5_5_SOGLIE_SCORTE_CANDIDATO.json');
const out=path.resolve(process.env.MIOCIV_TEST_OUTPUT||path.join(root,'Test/Risultati/Integrata'));
const arg=(key,fallback)=>{const i=process.argv.indexOf('--'+key);return i<0?fallback:process.argv[i+1];};
const target=Number(arg('albe','100')),world=arg('mondo','excel');
if(!Number.isInteger(target)||![30,100,360].includes(target))throw Error('Usare --albe 30, 100 o 360');
if(!['excel','procedurale'].includes(world))throw Error('Usare --mondo excel o procedurale');
const seed=world==='excel'?'EXCEL-10':'MIOCIV-REGRESSIONE-2026';
const report={candidate:'Gioco v1.62.17 / Atlante v5.5',mode:world,seed,targetAlbe:target,started:new Date().toISOString(),status:'pending',albe:[],decisions:[],errors:[],warnings:[],coverage:{expedition:'not_attempted',predatorDecisions:0,automaticEvents:0,atlasDecisions:0,refreshes:0}};
let browser,server,page,finalSave;
const problem=(message)=>{report.errors.push(message);throw Error(message);};
function serverStart(){
 return new Promise((resolve,reject)=>{
  server=http.createServer((req,res)=>{
   if(req.url!=='/game'){res.writeHead(404);res.end('Not found');return;}
   res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});
   fs.createReadStream(game).pipe(res);
  });
  server.on('error',reject);
  server.listen(0,'127.0.0.1',()=>resolve('http://127.0.0.1:'+server.address().port+'/game'));
 });
}
async function status(){
 return page.evaluate(()=>{
  const regions=Object.values(S.regions),occupied=regions.filter(r=>r.pop>0);
  const errors=[],eps=.0001;
  const check=(condition,label)=>{if(!condition)errors.push(label);};
  const finite=(n)=>typeof n==='number'&&Number.isFinite(n);
  check(Number.isInteger(S.day)&&S.day>=1,'Alba non valida: '+S.day);
  check(finite(S.morale)&&S.morale>=0&&S.morale<=100,'Morale non valido: '+S.morale);
  for(const r of regions){
   check(Number.isInteger(r.pop)&&r.pop>=0,r.id+': popolazione non intera/negativa');
   for(const key of ['food','wood','material','medicinal','forage','protectedFood']){
    check(finite(r[key])&&r[key]>=-eps,r.id+': risorsa '+key+' non valida: '+r[key]);
   }
   check((r.protectedFood||0)<=r.food+eps,r.id+': riserva protetta superiore al cibo reale');
   const c=r.civ||{};
   if(c.ageMonths?.length){
    const sum=c.ageMonths.reduce((n,x)=>n+x,0);
    check(c.ageMonths.every(n=>Number.isInteger(n)&&n>=0),r.id+': coorti di età corrotte');
    check(Math.abs(sum-r.pop)<eps,r.id+': età '+sum+' ≠ residenti '+r.pop);
   }
   if(c.sexMonths?.m&&c.sexMonths?.f){
    const m=c.sexMonths.m,f=c.sexMonths.f;
    check(m.length===f.length&&m.length===c.ageMonths?.length,r.id+': coorti per sesso incomplete');
    check(m.every((n,i)=>Number.isInteger(n)&&n>=0&&Number.isInteger(f[i])&&f[i]>=0&&n+f[i]===c.ageMonths[i]),r.id+': sesso e età incoerenti');
   }
   if(c.nutritionMonths){
    for(const sex of ['m','f']){
     const arr=c.nutritionMonths[sex];
     check(Array.isArray(arr)&&arr.length===c.ageMonths?.length&&arr.every(n=>finite(n)&&n>=0&&n<=80),r.id+': debito nutrizionale '+sex+' non valido');
    }
   }
   const last=c.last;
   if(r.pop>0&&last?.lastAlba===S.day){
    const consumed=Number(last.foodConsumed||0),desired=Number(last.rationTarget||0);
    check(finite(consumed)&&consumed>=-eps&&consumed<=desired+eps,r.id+': cibo distribuito '+consumed+' oltre razione '+desired);
    const fd=last.foodDistribution;
    if(fd)check(Math.abs((fd.received||[]).reduce((n,x)=>n+Number(x||0),0)-consumed)<eps,r.id+': ripartizione cibo diversa dal consumo');
    for(const [name,val] of Object.entries(last.workByActivity||{}))
      check(finite(val)&&val>=-eps,r.id+': lavoro non valido '+name);
    for(const [name,val] of Object.entries(last.workPlan?.planned||{}))
      check(finite(val)&&val>=-eps,r.id+': lavoro previsto non valido '+name);
    for(const [name,restriction] of Object.entries(S.workCustom?.access||{}))
     if(restriction==='nessuno')check((last.workByActivity?.[name]||0)<=eps,r.id+': attività vietata attiva: '+name);
   }
   for(const [animal,data] of Object.entries(r.faunaState?.populations||{}))
     check(finite(data.value)&&data.value>=-eps,r.id+': fauna non valida '+animal);
  }
  const ledger=S.eventLab?.ledger||{},events=S.feed||[];
  for(const [id,entry] of Object.entries(ledger)){
   const count=events.filter(e=>e.registryEventId===id&&e.type==='cronaca').length;
   if(entry.status==='done'&&entry.delivery==='chronicle')check(count<=1,'Evento automatico duplicato: '+id);
  }
  return {
   day:S.day,population:regions.reduce((sum,r)=>sum+r.pop,0),
   food:regions.reduce((sum,r)=>sum+Number(r.food||0),0),
   protected:regions.reduce((sum,r)=>sum+Number(r.protectedFood||0),0),
   morale:S.morale,inhabited:occupied.length,
   pending:S.pending?{kind:S.pending.kind,eventId:S.pending.eventId||null}:null,
   reports:S.expeditionReports?.length||0,expeditions:S.expeditions?.length||0,
   archive:S.expeditionArchive?.length||0,
   ledger:Object.keys(ledger).length,
   automatic:Object.values(ledger).filter(e=>e.status==='done'&&e.delivery==='chronicle').length,
   errorDetails:errors
  };
 });
}
async function settle(){
 for(let attempt=0;attempt<100;attempt++){
  const p=await page.evaluate(()=>({
   pending:S.pending?{kind:S.pending.kind,eventId:S.pending.eventId||null}:null,
   reports:S.expeditionReports?.length||0,modal:ui.modal,
   reportOpen:ui.reportOpen
  }));
  if(p.reports||p.reportOpen){
   if(!(await page.locator('#ackExpedition').count()))await page.evaluate(()=>showExpeditionReport());
   const b=page.locator('#ackExpedition');
   if(!(await b.count()))problem('Rapporto di spedizione senza pulsante di conferma');
   await b.click({timeout:4000});continue;
  }
  if(p.pending){
   if(!(await page.locator('#overlay .modal-choice').count()))await page.evaluate(()=>modalEvent());
   const choices=page.locator('#overlay .modal-choice');
   const n=await choices.count();
   if(!n)problem('Scelta obbligatoria senza opzioni: '+JSON.stringify(p.pending));
   report.decisions.push({day:(await status()).day,kind:p.pending.kind,eventId:p.pending.eventId,choiceIndex:0});
   if(p.pending.kind==='predator-incident')report.coverage.predatorDecisions++;
   if(p.pending.kind==='registry-lab')report.coverage.atlasDecisions++;
   await choices.first().click({timeout:4000});
   continue;
  }
  if(p.modal||p.reportOpen){
   await page.evaluate(()=>closeModal());
   continue;
  }
  return;
 }
 problem('Troppi passaggi consecutivi per risolvere decisioni e rapporti');
}
async function tryExpedition(){
 const ids=await page.evaluate(()=>REGION_DEFS.filter(d=>canExplore(d.id)).map(d=>d.id));
 for(const id of ids){
  const plan=await page.evaluate(id=>{
   ui.selected=id;showExplore();
   const btn=document.querySelector('#startExpedition');
   return {available:Boolean(btn&&!btn.disabled),food:document.querySelector('#expPreview')?.textContent?.slice(0,140)};
  },id);
  if(plan.available){
   const before=await status();
   await page.locator('#startExpedition').click({timeout:5000});
   const after=await status();
   if(after.expeditions>before.expeditions){
    report.coverage.expedition='started';
    report.coverage.expeditionRegion=id;
    return;
   }
   report.warnings.push('Partenza tentata ma non registrata, regione '+id);
  }
  await page.evaluate(()=>{if(!S.pending)closeModal();});
 }
 report.coverage.expedition='not_possible_in_current_state';
 report.warnings.push('Nessuna spedizione avviabile: la copertura del rientro resta parziale.');
}
async function reloadCheckpoint(){
 await settle();
 const a=await status();
 if(a.pending||a.reports)problem('Ricarica in presenza di decisione obbligatoria');
 await page.reload({waitUntil:'load'});
 await page.waitForSelector('#dayBtn',{timeout:20000});
 const b=await status();
 report.coverage.refreshes++;
 if(a.day!==b.day||a.population!==b.population||Math.abs(a.food-b.food)>.0001||a.ledger!==b.ledger)
  problem('Salvataggio incoerente dopo reload: '+JSON.stringify({before:a,after:b}));
 await settle();
}
async function main(){
 fs.mkdirSync(out,{recursive:true});
 if(!fs.existsSync(game)||!fs.existsSync(catalog))throw Error('HTML candidato o catalogo dimostrativo mancanti');
 const url=await serverStart();
 browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 page=await context.newPage();
 page.setDefaultTimeout(10000);
 page.on('pageerror',e=>report.errors.push('Errore JavaScript del browser: '+e.message));
 await page.goto(url,{waitUntil:'load',timeout:30000});
 await page.waitForSelector('#dayBtn',{timeout:20000});
 const sample=JSON.parse(fs.readFileSync(catalog,'utf8'));
 await page.evaluate(({world,seed,sample})=>{
  pause();
  S=baseState(world,seed);
  S.origin.seen=true;
  S.tutorials.work.seen=true;
  S.tutorials.work.completed=true;
  S.settings.technical=true;
  OriginEngine.activate();
  UnifiedCatalog44.install(sample);
  EventLab.enable();
  MetricsEngine.capture();
  ui.modal=null;ui.reportOpen=false;ui.selected='r1';
  document.getElementById('overlay').hidden=true;
  save(true);
  renderAll();
 },{world,seed,sample});
 await reloadCheckpoint();
 const initial=await status();
 if(initial.day!==1)problem('La partita non parte all’alba 1');
 if(initial.errorDetails.length)problem('Errori stato iniziale: '+initial.errorDetails.join('; '));
 await settle();
 let day=initial.day;
 let expeditionAttempted=false;
 const goal=target+1; // Si parte dall'alba 1: +30 => alba 31.
 while(day<goal){
  if(!expeditionAttempted&&day>=3){await tryExpedition();expeditionAttempted=true;}
  await settle();
  const before=await status();
  if(before.errorDetails.length)problem('Alba '+before.day+': '+before.errorDetails.join('; '));
  if(day<4){await page.locator('#dayBtn').click({timeout:5000});}
  else await page.evaluate(()=>advance(1));
  await settle();
  const after=await status();
  if(after.day!==before.day+1)problem('Tempo bloccato all’alba '+before.day+' -> '+after.day);
  if(after.errorDetails.length)problem('Alba '+after.day+': '+after.errorDetails.join('; '));
  report.albe.push({day:after.day,pop:after.population,food:after.food,protected:after.protected,morale:after.morale,expeditions:after.expeditions,ledger:after.ledger});
  report.coverage.automaticEvents=Math.max(report.coverage.automaticEvents,after.automatic);
  day=after.day;
  if(day===11||day===Math.min(goal,51)||day===goal)await reloadCheckpoint();
 }
 await settle();
 finalSave=await page.evaluate(()=>JSON.parse(JSON.stringify(S)));
 const end=await status();
 if(end.day!==goal)problem('Albe richieste non raggiunte, finale '+end.day);
 report.status=report.errors.length?'failed':'passed';
 report.final=end;
 if(report.coverage.expedition==='started'&&end.expeditions)report.warnings.push('Spedizione ancora in corso: rientro non verificato');
 if(report.coverage.predatorDecisions===0)report.warnings.push('Nessuna decisione predatoria comparsa: ramo condizionale non coperto');
 if(report.coverage.automaticEvents===0)report.warnings.push('Nessuna cronaca automatica dell’Atlante consumata nel run');
}
(async()=>{
 try{await main();}
 catch(e){report.status='failed';report.errors.push('Arresto: '+(e?.stack||e));if(page)try{await page.screenshot({path:path.join(out,'errore.png'),fullPage:true});}catch(_){}}
 finally{
  report.ended=new Date().toISOString();
  try{if(page&&!finalSave)finalSave=await page.evaluate(()=>JSON.parse(JSON.stringify(S)));}catch(_){}
  if(finalSave)fs.writeFileSync(path.join(out,'salvataggio-finale.json'),JSON.stringify(finalSave,null,2));
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'rapporto.json'),JSON.stringify(report,null,2));
  console.log('Mio Civ integrazione: '+report.status+' | '+report.albe.length+'/'+target+' albe | '+report.decisions.length+' decisioni | '+report.errors.length+' errori');
  if(report.errors.length)console.error(report.errors.join('\n'));
  if(report.warnings.length)console.warn(report.warnings.join('\n'));
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  if(report.status!=='passed')process.exitCode=1;
 }
})();
