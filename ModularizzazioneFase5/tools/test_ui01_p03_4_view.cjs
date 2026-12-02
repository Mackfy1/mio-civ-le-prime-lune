// P03.4: targeted canonical VM readers and exact P03.3 differential.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),next=fs.readFileSync(path.join(root,m.output));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P03_3_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'fd439b936ff3d5c19c21b6d803995f39e6b6b4e2b7f99fb589de0cb69dff4739');
function runtime(bytes){
 const outer=bytes.toString('utf8'),payload=id=>outer.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/script>'))[1];
 const html=JSON.parse(payload('gameHtmlTemplate')),source=html.match(/<script[^>]*>(\/\* MIO CIV — PROTOTIPO[\s\S]*?)<\/script>/)[1].split('const RegionalLabResourceCards={')[0];
 const scripts=new Map([...html.matchAll(/<script\s+[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));scripts.set('officialAtlasProjectData',payload('canonicalInitialProject'));
 const el=id=>({textContent:scripts.get(id)||'',value:'',addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},setAttribute(){},querySelector(){return null},querySelectorAll(){return []}});
 const document={getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(''),body:el('body')};
 const window={parent:{MioCivSaveManager:{},MioCivOperations:{}},addEventListener(){},location:{href:'http://fixture'}};
 const ctx=vm.createContext({console,window,document,structuredClone,TextEncoder,localStorage:{getItem(){return null}},setTimeout(){},clearTimeout(){},performance});
 const run=s=>vm.runInContext(s,ctx,{timeout:15000});run(source);
 run(`let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};S=normalizeSave(baseState('excel'));S.workDirectives.constructionPolicy={new:1,maintenance:0};S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,EXCEL_CIV_MODEL.infrastructure[k].priority]));S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.settings.technical=true;S.morale=20;S.regions.r1.civ.morale=20;S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'||k==='costruzione'?1:0]));S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.regions.r1.material=50;S.regions.r1.civ.infrastructure.ripari=2;S.regions.r1.civ.shelterRecovery={wood:.4,material:.2};for(let i=2;i<=11;i++)EnvironmentEngine.step(S.environment,S.world,i);S.day=11;S.regions.r1.civ.predatorInterruptions=[{activity:'raccolta',factor:.5,from:11,until:11,species:'Lupo'}];`);
 return run;
}

let n=0;const check=(label,value)=>{assert.ok(value,label);n++;console.log('PASS',label);};
const a=runtime(next);
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
check('five areas only',a(`Object.keys(InfrastructureView.areas).length===5`));
check('new community zero and no spoiler',a(`InfrastructureView.catalog(S).map(x=>x.id).join(',')==='ripari|elementary'&&InfrastructureView.aggregate(InfrastructureView.rows(S),'ripari').count===0`));
check('states never mapped to zero',a(`['missing','hidden','unsupported','not_applicable'].every(k=>InfrastructureView.quantity(null,k)!=='0')&&InfrastructureView.quantity(0)!==InfrastructureView.quantity(null)`));
a(`TechnologyEngine.ensure('prime-abitazioni').discovered=true;`);
check('acquired technique remains with zero exemplars',a(`InfrastructureView.catalog(S).some(x=>x.id==='abitazioni|elementary')&&InfrastructureView.aggregate(InfrastructureView.rows(S),'abitazioni').count===0`));
check('no unstarted works',a(`InfrastructureView.workRows(S,InfrastructureView.rows(S)).length===0`));
a(`S.regions.r1.civ.buildProgress.ripari=.1`);
check('positive native incomplete work shown',a(`InfrastructureView.workRows(S,InfrastructureView.rows(S)).some(x=>x.progress===.1&&x.remaining>0)`));
a(`S.regions.r2.pop=5;delete S.regions.r2.civ.infrastructureInventory;`);
check('unknown legacy never counted as zero in aggregate',a(`InfrastructureView.aggregate(InfrastructureView.rows(S),'ripari').count===null`));
a(`S.regions.r2.pop=0;`);
check('abandoned region excluded from every scope',a(`InfrastructureView.rows(S,'r2').length===0&&InfrastructureView.rows(S).every(x=>x.id!=='r2')`));
check('all pure projections preserve operational state',a(`(()=>{const before=JSON.stringify(S);for(let i=0;i<10;i++){InfrastructureView.catalog(S);InfrastructureView.rows(S);InfrastructureView.workRows(S,InfrastructureView.rows(S));InfrastructureView.history(S,InfrastructureView.rows(S));}return JSON.stringify(S)===before})()`));
a(`S.regions.r1.civ.infrastructureInventory.version=99`);
check('future version unsupported preserved',a(`InfrastructureView.rows(S)[0].inventory.status==='unsupported'&&S.regions.r1.civ.infrastructureInventory.version===99`));
check('unsupported coverage propagated without zero in totals',a(`InfrastructureView.aggregate(InfrastructureView.rows(S,'r1'),'ripari').status==='unsupported'&&InfrastructureView.aggregate(InfrastructureView.rows(S,'r1'),'ripari').count===null`));
a(`S.regions.r2.pop=5`);
check('reoccupation available without reconstructed stock',a(`InfrastructureView.rows(S,'r2').length===1&&InfrastructureView.aggregate(InfrastructureView.rows(S,'r2'),'ripari').count===null`));
a(`S=normalizeSave(baseState('excel'));EquipmentEngine.setDirective(null,'constructionPolicy','maintenance',0);`);
check('explicit general zero visible without fallback to one',a(`InfrastructureView.rows(S,'r1')[0].maintenance.policy.maintenance===0`));
a(`EquipmentEngine.setDirective(S.regions.r1.civ,'constructionPolicy','maintenance',2)`);
check('regional priority independent from general zero',a(`InfrastructureView.rows(S,'r1')[0].maintenance.policy.maintenance===2&&InfrastructureView.rows(S,'r2').length===0`));
a(`EquipmentEngine.setDirective(S.regions.r1.civ,'constructionPolicy','maintenance','inherit')`);
check('inheritance restored without implicit regional override',a(`InfrastructureView.rows(S,'r1')[0].maintenance.policy.maintenance===0&&!Object.hasOwn(S.regions.r1.civ.directiveOverrides.constructionPolicy,'maintenance')`));
check('DEV cannot unlock unknown construction techniques',a(`(()=>{const ids=InfrastructureView.catalog(S).map(x=>x.id).join(',');for(const mode of [false,true]){S.devMode=mode;for(const technical of [false,true]){S.settings.technical=technical;if(InfrastructureView.catalog(S).map(x=>x.id).join(',')!==ids)return false;}}return true;})()`));
a(`S.day=361;S.regions.r1.civ.infrastructureInventory=InfrastructureInventory.empty();ProtectionStockObservations.inventory(S,S.regions.r1)`);
check('history preserves coverage gaps and bounds instead of fabricated zero',a(`(()=>{const raw=JSON.stringify(S),h=InfrastructureView.history(S,InfrastructureView.rows(S));return (h.includes('Nessun valore misurato disponibile')||h.includes('nessun collegamento attraverso lacune'))&&raw===JSON.stringify(S)})()`));
const left=runtime(old),right=runtime(next);
for(let day=12;day<=16;day++){for(const r of [left,right])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(JSON.parse(right('JSON.stringify(S)')),JSON.parse(left('JSON.stringify(S)')));}
check('P03.3 differential exact including ALL observations and social/feed',true);
a(`S=normalizeSave(baseState('excel'));S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);ProtectionStockObservations.inventory(S,S.regions.r1);`);
const historyMeasure=a(`(()=>{const sample=structuredClone(S.observations.protectionStock.days[2].regions.r1);S.day=360;S.observations.protectionStock.days=Object.fromEntries(Array.from({length:360},(_,i)=>[i+1,{regions:{r1:structuredClone(sample)}}]));const before=JSON.stringify(S),start=performance.now(),html=InfrastructureView.history(S,InfrastructureView.rows(S));return {rows:360,ms:performance.now()-start,htmlBytes:new TextEncoder().encode(html).length,svg:(html.match(/<svg /g)||[]).length,pure:before===JSON.stringify(S)};})()`);
check('full 360-day history renders two charts without state writes',historyMeasure.pure&&historyMeasure.svg===2);
console.log('P03_4_HISTORY_MEASURE',JSON.stringify(historyMeasure));
console.log('P03_4_VM_PASS',n);
