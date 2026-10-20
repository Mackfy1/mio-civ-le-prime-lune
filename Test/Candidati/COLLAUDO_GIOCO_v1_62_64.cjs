'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const game=path.join(root,'Gioco/Candidati/MioCiv_LePrimeLune_v1_62_64_Capacita_Coorti_CANDIDATO.html');
const out=path.join(root,'Test/Risultati/Collaudo_v1_62_64');
let server,browser,page;
const result={candidate:'v1.62.64',started:new Date().toISOString(),tests:[],errors:[]};
async function test(name,fn){try{const data=await fn();result.tests.push({name,ok:true,data:data??null});console.log('PASS',name);}catch(e){result.tests.push({name,ok:false,error:String(e)});result.errors.push(name+': '+String(e));console.error('FAIL',name,e);}}
function serve(){return new Promise(resolve=>{server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(game).pipe(res);}).listen(0,'127.0.0.1',()=>resolve('http://127.0.0.1:'+server.address().port));});}
async function settle(){for(let n=0;n<30;n++){const x=await page.evaluate(()=>({pending:!!S.pending,modal:!!ui.modal,report:!!ui.reportOpen}));if(x.pending){await page.evaluate(()=>modalEvent());const buttons=page.locator('#overlay .modal-choice');if(!(await buttons.count()))throw Error('Decisione senza opzioni');await buttons.first().click();continue;}if(x.report){const b=page.locator('#ackExpedition');if(await b.count())await b.click();else await page.evaluate(()=>closeModal());continue;}if(x.modal){await page.evaluate(()=>closeModal());continue;}return;}throw Error('Ciclo decisionale non si conclude');}
async function snapshot(){return page.evaluate(()=>({day:S.day,regions:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({id:r.id,pop:r.pop,food:r.food,material:r.material,last:r.civ?.last})),workCustom:JSON.parse(JSON.stringify(S.workCustom||{}))}));}
async function main(){
 fs.mkdirSync(out,{recursive:true}); const url=await serve();browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 page=await browser.newPage();page.on('pageerror',e=>result.errors.push('Browser JS: '+e.message));await page.goto(url,{waitUntil:'load'});await page.waitForSelector('#dayBtn');
 await test('Avvio nuova partita e pannello',async()=>{await page.evaluate(()=>{pause();S=baseState('excel','MIOCIV-COLLAUDO-16264');S.origin.seen=true;S.tutorials.work.seen=true;S.tutorials.work.completed=true;OriginEngine.activate();ui.modal=null;ui.reportOpen=false;ui.selected='r1';save(true);renderAll();});let a=await snapshot();assert.equal(a.day,1);assert.ok(a.regions.length>0);return {pop:a.regions.reduce((n,r)=>n+r.pop,0)};});
 await test('Coorti: pianificazione diretta, permessi e bilancio',async()=>page.evaluate(()=>{
  const id=Object.values(S.regions).find(r=>r.pop>0)?.id;const r=S.regions[id],c=CivEngine.ensure(r),eps=1e-5;
  const work=CivEngine.workers(c);
  if(work<1)return {skipped:'capacità iniziale insufficiente'};
  const old=structuredClone(S.workCustom);
  const findings=[];
  try{for(const rule of ['tutti','maschi','femmine','nessuno']){
   S.workCustom.access.allevamento=rule;const p=WorkEngine.plan(r,c,work,'Estate',{species:'SPECIE_TEST'});
   const total=Object.values(p.assignments).reduce((a,b)=>a+b,0)+p.directReserved;
   if(total>work+eps)throw Error('Lavoro duplicato '+rule);
   if(Math.abs(total+p.unused-work)>eps)throw Error('Bilancio non conservato '+rule);
   for(const g of p.cohorts){const jobs=Object.values(g.jobs).reduce((a,b)=>a+b,0);if(jobs>g.capacity+eps)throw Error('Coorte sovraccarica '+rule);
    if((rule==='maschi'&&g.sex==='f'||rule==='femmine'&&g.sex==='m'||rule==='nessuno')&&g.jobs.avvicinamentoDiretto>eps)throw Error('Sesso non autorizzato '+rule);
   }findings.push({rule,reserved:p.directReserved,groups:p.cohorts.length});
  }}finally{S.workCustom=old;}return findings;
 }));
 await test('Cinque albe nel browser con controllo dei registri',async()=>{let before=(await snapshot()).day,checked=0;for(let i=0;i<5;i++){await settle();await page.evaluate(()=>advance(1));await settle();const current=await snapshot();assert.equal(current.day,before+1);before=current.day;for(const r of current.regions){const last=r.last;if(!last?.workPlan?.cohorts)continue;for(const g of last.workPlan.cohorts){let total=Object.values(g.jobs||{}).reduce((a,b)=>a+b,0);assert.ok(total<=g.capacity+1e-5,r.id+' cohort balance');checked++;}assert.ok((last.workByActivity?.avvicinamentoDiretto||0)>=0);} }return {albe:5,coortiControllate:checked,day:before};});
 await test('Persistenza reload salvataggio',async()=>{await settle();const before=await snapshot();await page.reload({waitUntil:'load'});await page.waitForSelector('#dayBtn');const after=await snapshot();assert.equal(after.day,before.day);assert.deepEqual(after.regions.map(x=>[x.id,x.pop,x.food,x.material]),before.regions.map(x=>[x.id,x.pop,x.food,x.material]));return {day:after.day};});
 await test('Compatibilità chiavi e moduli principali',async()=>page.evaluate(()=>({hasNormalize:typeof normalizeSave==='function',hasWork:typeof WorkEngine.plan==='function',hasDirect:typeof DirectBreedingAttempt557.attempt==='function',hasNutrition:typeof NutritionCohorts.step==='function',hasEventAdapter:typeof EventAdapter!=='undefined',hasNativeSlots:typeof NativeSlots!=='undefined'})).then(o=>{assert.ok(Object.values(o).every(Boolean),JSON.stringify(o));return o;}));
}
(async()=>{try{await main();}catch(e){result.errors.push('Fatal: '+(e.stack||e));}finally{result.ended=new Date().toISOString();result.status=result.errors.length||result.tests.some(t=>!t.ok)?'failed':'passed';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'rapporto.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,tests:result.tests.length,errors:result.errors.length}));if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));if(result.status!=='passed')process.exitCode=1;}})();
