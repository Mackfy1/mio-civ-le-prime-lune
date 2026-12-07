// P03.2A: actual canonical compiled producers in VM, not browser certification.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')));
const next=fs.readFileSync(path.join(root,manifest.output)),old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P02_5_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'636c8eaacd9eaa5dd50583b79187e2a48620a50e11b83c51a1e248b58ef0d144');
const memoryFixture=require('./ui01_p05_2_fixture.cjs');
function runtime(bytes){
 const outer=bytes.toString('utf8'),payload=id=>outer.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/script>'))[1];
 const html=JSON.parse(payload('gameHtmlTemplate')),source=html.match(/<script[^>]*>(\/\* MIO CIV — PROTOTIPO[\s\S]*?)<\/script>/)[1].split('const RegionalLabResourceCards={')[0];
 const scripts=new Map([...html.matchAll(/<script\s+[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));scripts.set('officialAtlasProjectData',payload('canonicalInitialProject'));
 const el=id=>({textContent:scripts.get(id)||'',value:'',addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},setAttribute(){},querySelector(){return null},querySelectorAll(){return []}});
 const document={getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(''),body:el('body')};
 const window={parent:{MioCivSaveManager:{},MioCivOperations:{}},addEventListener(){},location:{href:'http://fixture'}};
 const hasMemory=memoryFixture.install(outer,window.parent);
 const ctx=vm.createContext({console,window,document,structuredClone,TextEncoder,localStorage:{getItem(){return null}},setTimeout(){},clearTimeout(){},performance});
 const run=s=>vm.runInContext(s,ctx,{timeout:15000});run(source);
 run(`let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};S=normalizeSave(baseState('excel'));S.workDirectives.constructionPolicy={new:1,maintenance:0};S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,EXCEL_CIV_MODEL.infrastructure[k].priority]));S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.settings.technical=true;S.morale=20;S.regions.r1.civ.morale=20;S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'||k==='costruzione'?1:0]));S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.regions.r1.material=50;S.regions.r1.civ.infrastructure.ripari=2;S.regions.r1.civ.shelterRecovery={wood:.4,material:.2};for(let i=2;i<=11;i++)EnvironmentEngine.step(S.environment,S.world,i);S.day=11;S.regions.r1.civ.predatorInterruptions=[{activity:'raccolta',factor:.5,from:11,until:11,species:'Lupo'}];`);
 if(hasMemory)memoryFixture.assertLegacy(JSON.parse(run('JSON.stringify(S)')));
 return run;
}
const c=runtime(next),b=runtime(old);let count=0;
const check=(name,value)=>{assert.ok(value,name);count++;console.log('PASS',name);};
const state=r=>JSON.parse(r('JSON.stringify(S)'));
// Only P03.2A's new optional field is projected. social/feed and every older observation remain.
function project(s){s=require('./ui01_p03_2b_projection.cjs').project(s);for(const d of Object.values(s.observations?.protectionStock?.days||{}))for(const r of Object.values(d.regions||{}))delete r.construction;return s;}
const setup=`S=normalizeSave(baseState('excel'));S.settings.technical=true;S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.priorities.costruzione=1;
const region=S.regions.r1,civil=CivEngine.ensure(region);civil.skills.manualita=50;region.wood=10000;region.material=10000;region.fibers=10000;region.clay=10000;region.stone=10000;
S.workDirectives.infrastructure=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,k==='ripari'?1:0]));
function build(work,preview=false){return EquipmentEngine.craft(region,civil,{costruzione:work},EquipmentEngine.prepare(civil,{}),0,'construction',preview);}
function measured(){return ObservationReader.construction(S,'r1').value;}`;
function fresh(){return runtime(next);}
let r=fresh();r(setup);
check('INF-C01 legacy missing, pure reader and current not guessed',r(`(()=>{const raw=JSON.stringify(S);return ObservationReader.construction(S,'r1').status==='missing'&&ObservationReader.construction(S,'r1',null).status==='not_applicable'&&raw===JSON.stringify(S)})()`));
r('build(0)');check('INF-C02 no work records measured zero, not a completion',r(`measured().new&&Object.keys(measured().new).length===0`));
r('region.material=0;region.wood=0;build(1000)');check('INF-C02 no materials no lots',r(`Object.keys(measured().new).length===0&&civil.infrastructure.ripari===0`));
r=fresh();r(setup);r('build(.1)');check('INF-C03 partial work differs from completed lots',r(`measured().new['ripari|elementary'].lots===0&&measured().new['ripari|elementary'].work>0&&measured().new['ripari|elementary'].progressEnd>0`));
r('build(1000)');check('INF-C03 multiple lots from actual completion, progress retained',r(`(()=>{const x=measured().new['ripari|elementary'];return Number.isSafeInteger(x.lots)&&x.lots>1&&x.capacity===civil.infrastructure.ripari&&x.progressEnd===civil.buildProgress.ripari&&x.progressStart===0})()`));
check('INF-C03 material and labor reconcile without spending twice',r(`(()=>{const x=measured().new['ripari|elementary'];return Math.abs(10000-region.material-x.material)<1e-8&&Math.abs(10000-region.wood-x.wood)<1e-8&&Math.abs(x.work/.25-x.labor)<1e-8})()`));
check('INF-C04 wear changes capacity, never completion flows',r(`(()=>{const raw=JSON.stringify(measured());EquipmentEngine.wearHousing(civil,true);return raw===JSON.stringify(measured())&&civil.infrastructure.ripari<measured().new['ripari|elementary'].capacity})()`));
r('const beforeRepair={wood:region.wood,material:region.material};EquipmentEngine.repair(region,civil,1000)');check('INF-C05 repair separate, no additional lots',r(`measured().repair['ripari|elementary'].capacity>0&&measured().new['ripari|elementary'].lots===10`));
check('INF-C05 actual repair material and wood consumption reconcile',r(`(()=>{const x=measured().repair['ripari|elementary'];return Math.abs(beforeRepair.wood-region.wood-x.wood)<1e-8&&Math.abs(beforeRepair.material-region.material-x.material)<1e-8})()`));
r('civil.shelterDismantleTarget=2;const dismantled=EquipmentEngine.dismantleShelters(region,civil,100)');check('INF-C07 partial dismantle and actual recovery separate',r(`(()=>{const x=measured().dismantling['ripari|elementary'];return x.capacity===dismantled.removed&&x.labor===dismantled.workUsed&&x.recoveredWood===dismantled.wood&&x.recoveredMaterial===dismantled.material&&measured().new['ripari|elementary'].lots===10})()`));
check('INF-C07 full dismantle does not invent a physical count',r(`(()=>{civil.shelterDismantleTarget=civil.infrastructure.ripari;EquipmentEngine.dismantleShelters(region,civil,1000);return civil.infrastructure.ripari===0&&measured().new['ripari|elementary'].lots===10&&!('existing'in measured())})()`));
check('INF-C08 uninhabited hidden and pure',r(`(()=>{region.pop=0;const raw=JSON.stringify(S);return ObservationReader.construction(S,'r1').status==='hidden'&&ObservationHistory.daily(S,'construction','r1').status==='hidden'&&raw===JSON.stringify(S)})()`));
r=fresh();r(setup);check('INF-C09 emergency shelters never create permanent accounting',r(`(()=>{EmergencyShelterEngine.step(region,civil,EXCEL_REGION_MODEL.regions.r1,'Inverno',10);return ObservationReader.construction(S,'r1').status==='missing'})()`));
r=fresh();r(setup);check('INF-C10 preview on original state creates no observation',r(`(()=>{build(100,true);EquipmentEngine.repair(region,civil,100,true);return !S.observations})()`));
r('S.observations={version:1,samples:{},protectionStock:{version:99,days:{}}}');check('INF-C01 future parent register preserved',r(`(()=>{const raw=JSON.stringify(S.observations);build(100);return raw===JSON.stringify(S.observations)})()`));
r=fresh();r(setup);r('build(1);S.observations.protectionStock.days[S.day].regions.r1.construction.version=99');check('INF-C01 future construction extension preserved',r(`(()=>{const raw=JSON.stringify(S.observations);build(100);return raw===JSON.stringify(S.observations)&&ObservationReader.construction(S,'r1').status==='unsupported'})()`));
// Fixture known technologies, canonical technique selection and recipes (not natural discoveries).
r=fresh();r(setup);r(`TechnologyEngine.ensure('prime-abitazioni').discovered=true;TechnologyEngine.ensure('costruzione-terra-cruda').discovered=true;S.workDirectives.infrastructure.ripari=0;S.workDirectives.infrastructure.abitazioni=1;region.clayHistory.known=true;`);
// Use canonically recorded raw-earth knowledge in the local deposit.
r(`region.clayHistory.discovered=true;build(200)`);
check('INF-C03 differing technique capacity recorded at producer',r(`(()=>{const x=measured().new['abitazioni|rawEarth'];return x&&x.lots===4&&x.capacity===40})()`));
check('INF-C03 all actual advanced materials reconcile',r(`(()=>{const x=measured().new['abitazioni|rawEarth'];return ['material','wood','fibers','clay','stone'].every(k=>Math.abs(10000-region[k]-x[k])<1e-8)})()`));
r('S.day++;civil.infrastructureByTechnique.housing={elementary:40,rawEarth:0,standardizedEarthBrick:0,stone:0};InfrastructureTechniqueEngine.sync(civil);build(10)');
check('INF-C06 fractional conversion not a new lot',r(`(()=>{const x=measured();return Object.keys(x.new).length===0&&x.conversion['abitazioni|elementary->rawEarth'].capacity>0&&x.conversion['abitazioni|elementary->rawEarth'].capacity<40})()`));
// Actual native work sequence, controlled PRNG in both VMs, no social/feed exclusion.
for(const run of [b,c])run(`S.regions.r1.civ.predatorInterruptions=[];`);
for(let day=12;day<=16;day++){for(const run of [b,c])run(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(project(memoryFixture.project(state(c))),state(b));}
check('INF-C12 complete differential including social/feed and all old registers',true);
// Retention fixture: repeat real producer at distinct dawns, bounded rows and no operation-state edits.
r=fresh();r(setup);const sizes=[],times=[];
for(let day=1;day<=818;day++){const start=performance.now();r(`S.day=${day};build(.01);ObservationRetention.prune(S);`);times.push(performance.now()-start);if([1,359,360,361,818].includes(day))sizes.push({day,bytes:Buffer.byteLength(r('JSON.stringify(S)')),accountingBytes:Buffer.byteLength(r('JSON.stringify(S.observations.protectionStock)')),days:r('Object.keys(S.observations.protectionStock.days).length')});}
check('INF-C13 359/360/361/818 bounded exactly 360',sizes.map(x=>x.days).join(',')==='1,359,360,360,360');
check('INF-C13 expired distinct from missing',r(`ObservationHistory.daily(S,'construction','r1',458).status==='expired'&&ObservationHistory.daily(S,'construction','r1',459).status==='measured'`));
check('INF-C01 unknown extension survives retention unchanged',r(`(()=>{S.observations.protectionStock.days[1]={regions:{r1:{construction:{version:99,future:[1,2,3]}}}};const raw=JSON.stringify(S.observations.protectionStock.days[1]);ObservationRetention.prune(S);return raw===JSON.stringify(S.observations.protectionStock.days[1])})()`));
let q=fresh();q(setup);
check('INF-C10 detached DEV preview never writes the real register',q(`(()=>{const shadow=structuredClone(region),cc=shadow.civ;EquipmentEngine.craft(shadow,cc,{costruzione:100},EquipmentEngine.prepare(cc,{}),0,'construction');return !S.observations})()`));
q('S.devMode=true;build(100)');check('INF-C10 native DEV build uses same producer evidence',q(`measured().new['ripari|elementary'].lots>0`));
q=fresh();q(setup);q('civil.infrastructureConfig.ripari.capacityLot=7;civil.infrastructureConfig.ripari.workLot=1;civil.buildProgress.ripari=.1;build(10)');
check('INF-C03 changed recipe and prior progress use actual completion',q(`(()=>{const x=measured().new['ripari|elementary'];return x.lots===2&&x.capacity===14&&x.progressStart===.1&&Math.abs(x.progressEnd-.6)<1e-8})()`));
check('INF-C08 heterogeneous global totals not invented',q(`ObservationReader.construction(S,'global').status==='not_applicable'`));
q("civil.infrastructureDamage={ripari:{elementary:1}};S.workDirectives.constructionPolicy={new:1,maintenance:1};");
check('INF-C10 sanctioned repair preview is pure on live state',q(`(()=>{const raw=JSON.stringify(S);constructionRepairStatus(region,'ripari');return raw===JSON.stringify(S)})()`));
q=fresh();q(setup);
check('INF-C06 grain specialization and artificial DEV capacity do not invent lots',q(`(()=>{InfrastructureTechniqueEngine.add(civil,{type:'storage',technique:'elementary',capacity:50});InfrastructureTechniqueEngine.setGrain(civil,20);return civil.infrastructure.stoccaggio===50&&civil.storageSpecialization.grain===20&&ObservationReader.construction(S,'r1').status==='missing'})()`));
console.log('P03_2A_MEASURES',JSON.stringify({sizes,recordingLoopMs:times.reduce((a,b)=>a+b,0),maxDawnMs:Math.max(...times)}));
console.log('P03_2A_VM_PASS',count);
