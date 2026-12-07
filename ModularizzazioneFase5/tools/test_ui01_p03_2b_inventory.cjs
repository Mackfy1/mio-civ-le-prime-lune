// B1 checkpoint: canonical VM producers; no full B2/browser certification.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),next=fs.readFileSync(path.join(root,m.output));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P03_2A_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'3aeaec9b6aac7dad170d5096a7b3a74756f59e7cd1bf2442c0de3a1151fa8acf');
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
let n=0;const check=(name,value)=>{assert.ok(value,name);n++;console.log('PASS',name);};
const setup=`S=normalizeSave(baseState('excel'));S.settings.technical=true;S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;
const r=S.regions.r1,c=CivEngine.ensure(r);c.skills.manualita=50;r.wood=r.material=r.fibers=r.clay=r.stone=10000;
S.workDirectives.infrastructure=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,k==='ripari'?1:0]));S.workDirectives.constructionGroups={ripari:1,abitazioni:1,depositi:1};
function build(w=1000,preview=false){return EquipmentEngine.craft(r,c,{costruzione:w},EquipmentEngine.prepare(c,{}),0,'construction',preview);}
function cut(amount){c.shelterDismantleTarget=amount;return EquipmentEngine.dismantleShelters(r,c,1000);}
function inv(){return InfrastructureInventory.family(c,'ripari');}`;
function fresh(){const x=runtime(next);x(setup);return x;}
let a=fresh();
check('virgin initial stock measured zero without fabricated legacy',a(`inv().count===0&&inv().nominal===0&&S.regions.r2.civ.infrastructureInventory.baseline==='virgin'`));
check('read and preview never mutate current or historical accounting',a(`(()=>{const raw=JSON.stringify(S);InfrastructureInventory.read(S,'r1');ObservationReader.inventory(S,'r1');constructionRepairStatus(r,'ripari');return raw===JSON.stringify(S)})()`));
a('build()');check('native ten lots are ten structures with nominal 40',a(`inv().count===10&&inv().nominal===40&&c.infrastructure.ripari===40`));
a('cut(7)');check('Q01 example 7 of 40 leaves E8.25/count9/N33',a(`c.infrastructureInventory.families.ripari.equivalents===8.25&&inv().count===9&&inv().nominal===33`));
a('cut(1)');check('next removed capacity 1 consumes completed accounting unit',a(`c.infrastructureInventory.families.ripari.equivalents===8&&inv().count===8&&inv().nominal===32`));
let b=fresh();b('build();cut(8)');check('split operation equals single removal',a('JSON.stringify(c.infrastructureInventory)')===b('JSON.stringify(c.infrastructureInventory)'));
a=fresh();a('build();cut(7);build(c.infrastructureConfig.ripari.workLot/.25)');
check('new completed lot preserves prior dismantling remainder',a(`c.infrastructureInventory.families.ripari.equivalents===9.25&&inv().count===10&&inv().nominal===37`));
check('wear keeps structures and nominal, actual capacity changes',a(`(()=>{const x=JSON.stringify(c.infrastructureInventory),capacity=c.infrastructure.ripari;EquipmentEngine.wearHousing(c);return x===JSON.stringify(c.infrastructureInventory)&&c.infrastructure.ripari<capacity})()`));
check('repair keeps structures and nominal',a(`(()=>{const x=JSON.stringify(c.infrastructureInventory);EquipmentEngine.repair(r,c,100);return x===JSON.stringify(c.infrastructureInventory)})()`));
a=fresh();a('build(2*c.infrastructureConfig.ripari.workLot/.25);c.infrastructure.ripari=6;c.infrastructureDamage={ripari:{elementary:2}};cut(3)');
check('approved worn-capacity fixture 6/3 uses fraction not recipe capacity',a(`inv().count===1&&inv().nominal===4&&c.infrastructure.ripari===3`));
a=fresh();a('build();cut(39.99999999999)');check('tiny genuine positive remainder remains a structure',a(`c.infrastructureInventory.families.ripari.equivalents>0&&inv().count===1&&inv().nominal>0`));
a('cut(c.infrastructure.ripari)');check('actual integral removal restores exact zero',a(`inv().count===0&&inv().nominal===0`));
a=fresh();a('build();for(let i=0;i<100;i++)EquipmentEngine.wearHousing(c,true)');check('abandoned wear retains current inventory',a(`inv().count===10&&inv().nominal===40`));
a('r.pop=0');check('uninhabited stock hidden and excluded from global ordinary totals',a(`InfrastructureInventory.read(S,'r1').status==='hidden'&&InfrastructureInventory.read(S,'global').families.ripari.count===0`));
a('r.pop=40');check('reoccupation shows preserved real stock',a(`InfrastructureInventory.read(S,'r1').families.ripari.count===10`));
a=fresh();a('delete c.infrastructureInventory');check('legacy zero capacity is not proof of zero structures',a(`inv().status==='missing'&&inv().count===null`));
a('build()');check('legacy plus known new lots remains partially covered',a(`inv().status==='partial'&&inv().count===null&&inv().recorded.equivalents===10`));
a('cut(7)');check('unattributed partial removal invalidates surviving subset',a(`inv().status==='missing'&&!inv().recorded`));
a('cut(c.infrastructure.ripari)');check('proven total removal recovers legacy coverage',a(`inv().status==='measured'&&inv().count===0`));
a=fresh();a('build();c.infrastructure.ripari=0');check('zero effective capacity alone never proves removal',a(`inv().status==='missing'&&c.infrastructureInventory.families.ripari.equivalents===10`));
a=fresh();a('build();c.infrastructure.ripari=0;c.infrastructureDamage={ripari:{elementary:40}};cut(0)');
check('documented total wear preserves unusable structures and nominal',a(`inv().status==='measured'&&inv().count===10&&inv().nominal===40`));
a=fresh();a('build();c.infrastructure.ripari+=4;EquipmentEngine.wearHousing(c)');check('untracked DEV capacity invalidates accounting, not simulation',a(`inv().status==='missing'&&c.infrastructure.ripari>40`));
a=fresh();a(`InfrastructureTechniqueEngine.add(c,{type:'storage',technique:'elementary',capacity:50});`);check('explicit artificial capacity addition does not invent lots',a(`InfrastructureInventory.family(c,'stoccaggio').status==='missing'`));
a=fresh();check('preview detached build never writes live inventory',a(`(()=>{const raw=JSON.stringify(c.infrastructureInventory),shadow=structuredClone(r);EquipmentEngine.craft(shadow,shadow.civ,{costruzione:100},EquipmentEngine.prepare(shadow.civ,{}),0,'construction',true);return raw===JSON.stringify(c.infrastructureInventory)})()`));
a('c.infrastructureInventory={version:99,future:[1,2]}');check('future version untouched by native producers',a(`(()=>{const raw=JSON.stringify(c.infrastructureInventory);build();cut(7);return raw===JSON.stringify(c.infrastructureInventory)&&inv().status==='unsupported'})()`));
check('future current reader explicitly unsupported and pure',a(`(()=>{const raw=JSON.stringify(S),v=ObservationReader.inventory(S,'r1');return v.status==='unsupported'&&v.value===null&&raw===JSON.stringify(S)})()`));
a=fresh();a(`S.regions.r2.pop=1;delete S.regions.r2.civ.infrastructureInventory;build()`);
check('mixed territorial total never treats unknown as zero',a(`InfrastructureInventory.read(S,'global').families.ripari.status==='missing'&&InfrastructureInventory.read(S,'global').families.ripari.count===null`));
a=fresh();a(`TechnologyEngine.ensure('prime-abitazioni').discovered=true;S.workDirectives.infrastructure={ripari:0,abitazioni:1};build(2000);TechnologyEngine.ensure('costruzione-terra-cruda').discovered=true;build(10);`);
check('fractional conversion preserves family number/nominal, unknown per-tech count',a(`(()=>{const x=InfrastructureInventory.family(c,'abitazioni');return x.count===40&&x.nominal===40&&x.techniques===null})()`));
a('build(1000)');check('complete proven conversion restores known technique allocation',a(`(()=>{const x=InfrastructureInventory.family(c,'abitazioni');return x.count===40&&x.nominal===40&&x.techniques.rawEarth.count===40})()`));
check('untracked technique reassignment is not mistaken for a native conversion',a(`(()=>{c.infrastructureByTechnique.housing={elementary:40,rawEarth:0,standardizedEarthBrick:0,stone:0};InfrastructureTechniqueEngine.sync(c);return InfrastructureInventory.family(c,'abitazioni').status==='missing'})()`));
a=fresh();a('build();S.day=1;ProtectionStockObservations.inventory(S,r)');
check('compact final history stores count and coverage, not inventory copy',a(`(()=>{const x=S.observations.protectionStock.days[1].regions.r1.inventory;return x.phase==='final'&&x.families.ripari[0]===10&&!('nominal'in x)&&ObservationHistory.daily(S,'inventory','r1').value.families.ripari[0]===10})()`));
a('S.day=361;ProtectionStockObservations.inventory(S,r);ObservationRetention.prune(S)');check('360-day history expires while permanent stock survives',a(`!S.observations.protectionStock.days[1]&&inv().count===10&&inv().nominal===40`));
a('r.pop=0;S.day=818;ObservationRetention.prune(S)');check('abandoned inventory remains beyond 360 without statistical rows',a(`inv().count===10&&inv().nominal===40`));
a=fresh();a(`build();S=JSON.parse(JSON.stringify(S));`);
check('JSON save format retains partial removal remainder exactly',a(`(()=>{const r=S.regions.r1,c=r.civ;c.shelterDismantleTarget=7;EquipmentEngine.dismantleShelters(r,c,1000);const restored=JSON.parse(JSON.stringify(S));return restored.regions.r1.civ.infrastructureInventory.families.ripari.equivalents===8.25&&InfrastructureInventory.read(restored,'r1').families.ripari.count===9})()`));
// Whole operational/P03.2A differential, only explicitly authorized B fields projected.
function strip(s){s=require('./ui01_p03_3_projection.cjs').project(s);for(const r of Object.values(s.regions||{}))if(r.civ)delete r.civ.infrastructureInventory;for(const d of Object.values(s.observations?.protectionStock?.days||{}))for(const r of Object.values(d.regions||{}))delete r.inventory;return s;}
const left=runtime(old),right=runtime(next);for(const r of [left,right])r(`S.regions.r1.civ.predatorInterruptions=[];`);
for(let day=12;day<=16;day++){for(const r of [left,right])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(strip(memoryFixture.project(JSON.parse(right('JSON.stringify(S)')))),JSON.parse(left('JSON.stringify(S)')));}
check('operational state and all P03.2A fields unchanged in controlled VM replay',true);
// Targeted B2 longevity fixture: no natural replay or extra game progress.
a=fresh();a('build()');
const longevity=a(`(()=>{const samples=[],permanent=JSON.stringify(c.infrastructureInventory),start=performance.now();for(let day=1;day<=818;day++){S.day=day;ProtectionStockObservations.inventory(S,r);ObservationRetention.prune(S);if([359,360,361,818].includes(day))samples.push({day,rows:Object.keys(S.observations.protectionStock.days).length,bytes:new TextEncoder().encode(JSON.stringify(S.observations.protectionStock)).length});}return {samples,ms:performance.now()-start,unchanged:permanent===JSON.stringify(c.infrastructureInventory),count:inv().count};})()`);
check('continuous 818 final samples bounded to360 with exact permanent stock',longevity.unchanged&&longevity.count===10&&longevity.samples.map(x=>x.rows).join(',')==='359,360,360,360');
console.log('P03_2B_LONGEVITY',JSON.stringify(longevity));
a=fresh();a('build();for(let i=0;i<1000;i++)cut(.001)');
check('1000 native fractional removals retain conservative count and nominal',a(`inv().count===10&&Math.abs(inv().nominal-39)<1e-8&&c.infrastructureInventory.families.ripari.equivalents>9`));
const {project}=require('./ui01_p03_2b_projection.cjs');
const example={regions:{r1:{civ:{infrastructureInventory:{version:1},skills:{manualita:50}}}},social:{all:'retained'},feed:['retained'],observations:{protectionStock:{days:{1:{regions:{r1:{inventory:{version:1},construction:{new:1}}}},2:{regions:{r1:{inventory:{version:1}}},operations:[1]},3:{regions:{r1:{}}}}}}};
const projected=project(example);
check('B projection preserves A social feed and preexisting empty containers',projected.social.all==='retained'&&projected.feed[0]==='retained'&&projected.regions.r1.civ.skills.manualita===50&&projected.observations.protectionStock.days[1].regions.r1.construction.new===1&&!('regions'in projected.observations.protectionStock.days[2])&&Object.hasOwn(projected.observations.protectionStock.days[3].regions,'r1')&&!!example.regions.r1.civ.infrastructureInventory);
console.log('P03_2B_VM_PASS',n);
