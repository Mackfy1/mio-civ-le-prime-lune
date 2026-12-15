// P04.2: real compiled runtime, intercepted modal shell; no browser test claim.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),next=fs.readFileSync(path.join(root,m.output));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_FIX_02_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2');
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


let n=0;const check=(label,value)=>{assert.ok(value,label);n++;console.log('PASS',label);};
const a=runtime(next);
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;let markup='',routeKey='';openModal=(html,kind,route)=>{markup=html;routeKey=route.key;};modalShell=(section,title,body)=>body;`);
function render(area,scope='global'){a(`CommunityView.show(${JSON.stringify(area)},${JSON.stringify(scope)})`);return a('markup');}
const start=a('JSON.stringify(S)'),rngStart=a('seed');
check('initial overview canonical, census and no undefined',render('overview').includes('Popolazione complessiva')&&!a('markup').includes('undefined')&&a('routeKey')==='overview:community');
check('compact community toolbar without redundant intro',render('overview').includes('p04-toolbar')&&!a('markup').includes('La vita del nostro popolo.'));
check('needs initial missing distinct from zero',render('needs').includes('Ancora da conoscere')&&a('routeKey')==='needs');
check('consultation pure in actual runtime',a('JSON.stringify(S)')===start&&a('seed')===rngStart);
a(`S.regions.r2.food=98765;S.regions.r2.wood=98765;S.regions.r2.pop=0;`);
check('abandoned resource sentinel and scope absent',!render('needs').includes('98765')&&!a('markup').includes('value="r2"')&&!a(`CommunityView.show('needs','r2')`));
a(`S.settings.technical=true`);check('technical still excludes abandoned',!render('needs').includes('98765')&&!a('markup').includes('value="r2"'));
a(`S.settings.technical=false;S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);
check('native dawn meal and protection read',a(`(()=>{const r=CommunityView.readRegion(S.regions.r1);return r.meal!==null&&r.fuel!==null&&r.protection!==null&&r.stock!==null})()`));
check('compact needs removes redundant intro, retains content',render('needs').includes('Posti al riparo / abitanti')&&!a('markup').includes('Ciò di cui il nostro popolo ha bisogno per vivere.'));
check('offline category icons: all overview cards, distinct semantic keys',(()=>{const html=render('overview');return ['needs','food','health','housing','morale','community','capacity','skills'].every(k=>html.includes('data-category-icon="'+k+'"'))&&a(`ManagementIcons.svg('unknown')`)==='';})());
check('needs icons preserve text labels and omit unknown categories',(()=>{const html=render('needs');return ['food','housing','clothes','heat'].every(k=>html.includes('data-category-icon="'+k+'"'))&&html.includes('aria-hidden="true" focusable="false"')&&html.includes('Protezione e condizioni di vita');})());
check('management header uses matching icons for canonical routes only',a(`ManagementIcons.route('info:food')===ManagementIcons.svg('food')&&ManagementIcons.route('needs:r1')===ManagementIcons.svg('needs')&&ManagementIcons.route('infrastructure:overview')===ManagementIcons.svg('housing')&&ManagementIcons.route('expeditions')===ManagementIcons.svg('logistics')&&ManagementIcons.route('confirm:1')===''`));
const day=a('JSON.stringify(S)');check('native values rendered and distinct heat/cooking',render('needs').includes('Legna usata / necessaria per cucinare')&&!a('markup').includes('undefined')&&a('JSON.stringify(S)')===day);
a(`{const r=S.regions.r2;r.pop=20;r.civ=CivEngine.createState(20);CivEngine.ensure(r);r.food=0;r.wood=0;r.civ.infrastructure.ripari=0;}`);
check('second inhabited camp local shortfall and partial observations',render('overview').includes('p04-compare')&&a('markup').includes('value="r2"')&&a('markup').includes('ripari permanenti oggi sono meno')&&render('needs').includes('1 su 2 campi'));
check('local scope and route',render('overview','r2').includes('Abitanti del campo')&&a('routeKey')==='overview:community:r2');
a(`{const m=S.observations.nutritionHealth.regions.r1[S.day].meal; m.target=m.required*.8;m.allocated=m.target;m.voluntary=true;m.shortfall=false;}`);
check('voluntary ration distinguished from shortage',render('needs','r1').includes('ha scelto razioni ridotte')&&!a('markup').includes('inferiore alla razione stabilita'));
a(`{const m=S.observations.nutritionHealth.regions.r1[S.day].meal;m.allocated=m.target*.5;m.shortfall=true;}`);
check('actual ration failure is visible alongside voluntary reduction',render('needs','r1').includes('inferiore alla razione stabilita')&&a('markup').includes('ha scelto razioni ridotte'));
const left=runtime(old),right=runtime(next);
for(let day=12;day<=14;day++){for(const r of [left,right])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(memoryFixture.project(JSON.parse(right('JSON.stringify(S)'))),JSON.parse(left('JSON.stringify(S)')));}
check('exact differential of real regional producers across three dawns',true);
console.log('P04_2_VM_PASS',n);

// P04.3: retain all17 P04.2 checks above and reuse the exact runtime fixture.
const p043Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
for(const area of ['nutrition','health','protection'])check('P043 initial missing '+area,!render(area).includes('undefined')&&render(area).includes('Ancora da conoscere')&&a('routeKey')==='community:'+area+':global');
check('R2 missing thermal is never low or zero',a(`CommunityView.coldStatus('r1').includes('Ancora da conoscere')&&!CommunityView.coldStatus('r1').includes('Bassa')&&!CommunityView.coldStatus('r1').includes('0%')`));
a(`delete S.observations;NutritionHealthObservations.meal(S,'r1',{required:40,target:30,allocated:20,planned:18,withdrawn:16,categories:{meat:6,seedsGrains:10},reserveProtected:100,reserveUsed:2,seedProtected:3,seedReleased:1,reserveShortfall:8,voluntary:true,shortfall:true,rule:'fixture',hunterNeed:4,hunterReceived:2});S.regions.r1.food=999;`);
check('P043 categories reconcile withdrawal not allocation or current stock',a(`(()=>{const v=CommunityView.nutritionData([CommunityView.readRegion(S.regions.r1)]);return v.withdrawn===16&&v.categories.meat===6&&v.categories.seedsGrains===10&&Object.values(v.categories).reduce((a,b)=>a+b,0)===16})()`));
const foodHtml=render('nutrition');
check('P043 voluntary ration and failed target both visible',foodHtml.includes('ha scelto razioni ridotte')&&foodHtml.includes('Non è stata soddisfatta la razione stabilita'));
check('P043 all meal stages and real reserve seed constraints remain distinct',foodHtml.includes('Prelievo previsto')&&foodHtml.includes('Prelievo effettivo')&&foodHtml.includes('Razione stabilita')&&foodHtml.includes('rimasto indisponibile per la riserva')&&foodHtml.includes('Sementi rese disponibili')&&foodHtml.includes('999'));
check('P043 stock and policies use separate canonical links',foodHtml.includes('data-p04-target="food"')&&foodHtml.includes('data-p04-target="policies"'));
a(`{const m=S.observations.nutritionHealth.regions.r1[S.day].meal;m.shortfall=false;m.allocated=m.target;m.planned=m.target;}`);
check('P043 reduced successful ration not falsely reported failed',!render('nutrition').includes('La razione stabilita è stata soddisfatta.')&&!render('nutrition').includes('Non è stata soddisfatta')&&a(`ObservationReader.meal(S,'r1').value.shortfall===false`));
a(`S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);S.regions.r2.pop=5;S.regions.r3.pop=0;S.regions.r3.food=987654;S.regions.r3.medicinal=987654;S.regions.r3.wood=987654;`);
for(const technical of [false,true]){a(`S.settings.technical=${technical}`);for(const area of ['nutrition','health','protection'])check('P043 partial and abandoned excluded '+area+' technical='+technical,render(area).includes('1 su 2 campi')&&!render(area).includes('987654')&&!a(`CommunityView.show('${area}','r3')`));}
a(`delete S.observations;S.settings.technical=false;S.regions.r2.pop=0;S.regions.r1.civ.wounds=[{severity:'lieve',remaining:2,origin:'incidente',created:S.day,ageBand:null},{severity:'grave',remaining:10,origin:'predatore',created:S.day,ageBand:null}];NutritionHealthObservations.care(S,'r1',{required:2,treatment:1,routine:.02,coverage:.5,atCare:{lieve:2,seria:0,grave:2},healedBySeverity:{lieve:1,seria:0,grave:0},healed:1,fatalities:1});NutritionHealthObservations.injury(S,'r1',{severity:'grave',origin:'predatore'});`);
check('P043 current wound counts use HealthEngine without mutation',a(`(()=>{const raw=JSON.stringify(S),h=CommunityView.healthData(CommunityView.readRegion(S.regions.r1));return h.counts.count===2&&h.counts.lieve===1&&h.counts.grave===1&&raw===JSON.stringify(S)})()`));
check('P043 care routine cure deaths and injury cause are separate',render('health').includes('Rimedi usati per le cure quotidiane')&&render('health').includes('Vite perdute per ferite')&&render('health').includes('Incontri con animali')&&render('health').includes('non da sommare')===false&&render('health').includes('Cause delle perdite ancora da conoscere'));
a(`S.demographySeason={startDay:1,events:[{day:S.day,regionId:'r1',type:'wounds',count:1}]};`);
check('P043 deaths from care and demographic source not summed',render('health').includes('non da sommare al riepilogo delle cure')&&a(`ObservationReader.demographicCauses(S,'r1').value.deaths.wounds===1`));
a(`ProtectionStockObservations.once(S,'r1','protection',{population:40,uncovered:0,housing:{ripari:{capacity:4,modelCovered:4}},clothing:{rudimentary:0,sewn:0,covered:0,uncovered:40},emergency:{capacity:36,built:1},thermal:{housingProtection:0,clothingProtection:0,debtAfterFuel:0}});S.regions.r1.civ.last.lastAlba=S.day;S.regions.r1.civ.last.emergencyShelters={workUsed:.5};`);
check('R2 capacity never called protected people and work is real',a(`CommunityView.coldStatus('r1').includes('Capacità dei ripari improvvisati')&&CommunityView.coldStatus('r1').includes('0,5')&&!CommunityView.coldStatus('r1').includes('persone protette')`));
check('R2 thermal diagnostics hidden in ordinary even DEV',a(`(()=>{S.devMode=true;return !CommunityView.coldStatus('r1').includes('Esposizione accumulata')})()`));
a(`S.settings.technical=true`);
check('R2 explicit thermal zero is available in technical',a(`CommunityView.coldStatus('r1').includes('0%')&&CommunityView.coldStatus('r1').includes('Esposizione accumulata dopo il riscaldamento')`));
a(`S.settings.technical=false;S.regions.r2.pop=20;S.regions.r1.civ.infrastructure.ripari=100;S.regions.r2.civ.infrastructure.ripari=8;`);
check('P043 permanent surplus does not compensate local missing12',render('protection').includes('12 posti mancanti')&&render('protection').includes('Posti nei ripari improvvisati'));
a(`ProtectionStockObservations.once(S,'r1','fuel',{requested:4,consumed:3,deficit:1,woodBeforeDomestic:5,cooking:{requested:3,consumed:3,deficit:0},heating:{requested:1,consumed:0,deficit:1}});`);
check('P043 heating zero use and cooking3 remain separate observed quantities',render('protection','r1').includes('0 / 1')&&render('protection','r1').includes('3 / 3')&&render('protection','r1').includes('Legna usata / necessaria per cucinare'));
a(`delete S.regions.r1.civ.last.lastAlba;`);
check('R2 stale emergency work never used as current observation',a(`CommunityView.coldStatus('r1').includes('Lavoro impiegato nei ripari improvvisati</span><strong>Ancora da conoscere')`));
const untouched=a('JSON.stringify(S)'),rng=a('seed');for(const area of ['nutrition','health','protection'])render(area);
check('P043 all views pure state and RNG',a('JSON.stringify(S)')===untouched&&a('seed')===rng);
const certified=runtime(fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P04_2_GUI_ICONS_01_FIX_01_CANDIDATO.html'))),current=runtime(next);
for(let day=12;day<=14;day++){for(const r of [certified,current])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.equal(memoryFixture.raw(current('JSON.stringify(S)')),certified('JSON.stringify(S)'));assert.equal(current('seed'),certified('seed'));}
check('P043 exact full-state differential versus certified P04.2',true);
console.log('P04_3_VM_PASS',n-p043Start);

const polishStart=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
check('SA missing care never called unnecessary',!render('health').includes('Non necessaria')&&render('health').includes('Ancora da conoscere'));
check('SA current measured wound zero uses one natural sentence',render('health').includes('Non ci sono ferite da curare')&&!render('health').includes('salute perfetta'));
check('AL missing meal has no composition percentages',!render('nutrition').includes('p043-meal-bar'));
a(`NutritionHealthObservations.meal(S,'r1',{required:40,target:40,allocated:40,planned:40,withdrawn:40,categories:{meat:10,seedsGrains:30},reserveProtected:0,reserveUsed:0,seedProtected:0,seedReleased:0,reserveShortfall:0,voluntary:false,shortfall:false,rule:'fixture',hunterNeed:null,hunterReceived:null});NutritionHealthObservations.care(S,'r1',{required:0,treatment:0,routine:.02,coverage:null,atCare:{lieve:0,seria:0,grave:0},healedBySeverity:{lieve:0,seria:0,grave:0},healed:0,fatalities:0});`);
check('AL one proportional bar, legend quantities and percentages reconcile',(()=>{const h=render('nutrition');return h.includes('width:25%')&&h.includes('width:75%')&&h.includes('p043-meal-legend')&&h.includes('Composizione dei pasti')&&!h.includes('Composizione del prelievo per i pasti')})());
check('AL stable category colors, not shortage state',(()=>{const h=render('nutrition');a(`S.observations.nutritionHealth.regions.r1[S.day].meal.shortfall=true`);const next=render('nutrition');return h.includes('background:#ad91ac')&&next.includes('background:#ad91ac')&&!h.includes('La razione non è stata ridotta')&&!h.includes('La razione stabilita è stata soddisfatta')&&next.includes('Non è stata soddisfatta')})());
check('SA verified empty care and last dawn use natural summaries',render('health').includes('Non necessaria')&&render('health').includes('non ci sono state guarigioni né vite perdute per ferite'));
a(`S.regions.r2.pop=5`);
check('SA partial care zero not generalized unnecessary',!render('health').includes('Non necessaria')&&render('health').includes('1 su 2 campi'));
a(`S.regions.r2.pop=0;ProtectionStockObservations.once(S,'r1','protection',{population:40,uncovered:0,housing:{ripari:{capacity:40,modelCovered:40}},clothing:{rudimentary:0,sewn:0,covered:0,uncovered:40},emergency:{capacity:0,built:0,uncovered:0},thermal:{}})`);
check('PR confirmed temporary shelter zero shown not necessary',render('protection').includes('Non necessari')&&render('protection').includes('Posti al riparo')&&render('protection').includes('ultima alba'));
a(`delete S.observations.protectionStock.days[S.day].regions.r1.protection.emergency.uncovered`);
check('PR incomplete temporary shelter record not interpreted unnecessary',!render('protection').includes('Non necessari'));
check('PR infrastructure and maintenance links grouped with shared icons',render('protection').includes('p043-related-links')&&render('protection').includes('data-category-icon="housing"')&&render('protection').includes('data-category-icon="work"'));
a(`S.unlocked.artigianato=true;`);
check('AR canonical internal controls include read-only summary and local link',a(`(()=>{const before=JSON.stringify(S),h=professionInternalControls('artigianato',S.regions.r1);return h.includes('Indumenti e protezione')&&h.includes('data-p04-scope="r1"')&&h.includes('Approfondisci: Protezione e ripari')&&before===JSON.stringify(S)})()`));
console.log('P04_3_POLISH_VM_PASS',n-polishStart);

const polish02Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;NutritionHealthObservations.meal(S,'r1',{required:40,target:40,allocated:40,planned:40,withdrawn:40,categories:{meat:10,seedsGrains:30},reserveProtected:0,reserveUsed:0,seedProtected:0,seedReleased:0,reserveShortfall:0,voluntary:false,shortfall:false,rule:'fixture',hunterNeed:null,hunterReceived:null});`);
check('AL07 full actual need fulfilled, not inferred current stock',render('nutrition').includes('Il fabbisogno alimentare è stato soddisfatto nell’ultima alba'));
a(`{const m=S.observations.nutritionHealth.regions.r1[S.day].meal;m.target=m.allocated=m.planned=m.withdrawn=30;m.categories={meat:10,seedsGrains:20};m.voluntary=true;}`);
check('AL07 voluntary reduced ration alone never full need success',!render('nutrition').includes('Il fabbisogno alimentare è stato soddisfatto')&&render('nutrition').includes('ha scelto razioni ridotte'));
check('SA06/07 ordinary omits diagnostic disclosures but retains health data',!render('health').includes('Sul conteggio delle ferite')&&!render('health').includes('Sulle guarigioni')&&render('health').includes('Ferite presenti oggi'));
a(`S.settings.technical=true`);
check('SA06/07 technical retains both diagnostic disclosures',render('health').includes('Sul conteggio delle ferite')&&render('health').includes('Sulle guarigioni'));
a(`S.settings.technical=false`);
check('PR05/08 context sentence gone and observed quantity renamed',!render('protection').includes('Posti permanenti attuali; indumenti')&&render('protection').includes('Necessità di riparo non soddisfatta nell’ultima alba'));
a(`S.regions.r1.pop=10;S.regions.r1.civ.clothing.rudimentary=3.2;ProtectionStockObservations.once(S,'r1','protection',{population:40,uncovered:0,housing:{ripari:{capacity:40,modelCovered:40}},clothing:{rudimentary:0,sewn:0,covered:20,uncovered:20},emergency:{capacity:0,built:0,uncovered:0},thermal:{}});`);
check('AR10 uses observed population40 despite current10, with50percent bar',a(`CommunityView.craftProtection('r1').includes('20 / 40')&&CommunityView.craftProtection('r1').includes('width:50%')`));
check('AR11 genuine observed clothing shortfall uses natural sentence',a(`CommunityView.craftProtection('r1').includes('gli indumenti non hanno soddisfatto tutte le necessità')`));
check('AR12 current stock uses NUM01 and unknown sewn type stays absent',a(`CommunityView.craftProtection('r1').includes('3,2')&&!CommunityView.craftProtection('r1').includes('Indumenti cuciti disponibili oggi')`));
a(`TechnologyEngine.ensure('cucitura-pelli').discovered=true;S.regions.r1.civ.last={lastAlba:S.day,toolProduction:0};`);
check('AR12 known sewn zero remains displayed and clothing quantities not duplicated',a(`(()=>{const h=professionInternalControls('artigianato',S.regions.r1);return h.includes('Indumenti cuciti disponibili oggi')&&(h.match(/Indumenti rudimentali/g)||[]).length===1&&!h.includes('0,00')&&h.includes('Oggetti realizzati nell’ultima alba: 0.')})()`));
a(`delete S.observations.protectionStock.days[S.day].regions.r1.protection.population`);
check('AR10 missing observed denominator never uses current population',a(`CommunityView.craftProtection('r1').includes('Ancora da conoscere')&&!CommunityView.craftProtection('r1').includes('width:')`));
console.log('P04_3_POLISH02_VM_PASS',n-polish02Start);


// P04.4: deterministic projections, canonical producers/readers and certified P04.3 differential.
const p044Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
for(const area of ['demography','spirit','skills','capacity'])check('P044 initial '+area,!render(area).includes('undefined')&&render(area).includes('p04-territory'));
check('P044 equivalent global population/morale routes preserved',(()=>{render('demography');const pop=a('routeKey');render('spirit');return pop==='info:population'&&a('routeKey')==='info:morale';})());
a(`S.expeditions=[{crew:4,survivors:3}];S.migrations=[{people:2,delivered:false}];S.transfers=[{carriers:1,returned:false}];`);
check('P044 travelers counted once, no invented travel composition',a(`(()=>{const v=CommunityView.demographicData('global').census.value;return v.total===v.camps+6&&v.travellers===6&&v.sexUncoveredPeople===6})()`));
check('P044 six canonical sex/age bands and travel exclusion',(()=>{const h=render('demography');return (h.match(/class="p044-age-row"/g)||[]).length===7&&['0–5','6–11','12–15','16–49','50–59','60+','I viaggiatori non sono ripartiti'].every(t=>h.includes(t));})());
a(`S.regions.r2.pop=5;S.regions.r2.civ={};`);
check('P044 partial sex coverage explicit and not reconstructed',a(`(()=>{const c=CommunityView.demographicData('global').census.value;return c.sexCoveredResidents===S.regions.r1.pop&&c.camps===S.regions.r1.pop+5})()`)&&render('demography').includes('su '+a('S.regions.r1.pop+5')+' abitanti'));
a(`delete S.regions.r1.civ.sexMonths;`);
check('P044 missing sex never synthesized, age coverage separate',render('demography').includes('Composizione per donne e uomini ancora da conoscere')&&a('markup').includes('Età conosciute per'));
a(`S.demographySeason={startDay:1,events:[{day:1,regionId:'r1',type:'birth',count:2},{day:1,regionId:'r1',type:'hunger',count:1},{day:1,regionId:'r1',type:'transfer',count:4}]};DemographyObservations.movement(S,'relocation-departure','r1','r2',4);DemographyObservations.movement(S,'relocation-arrival','r1','r2',4);`);
check('P044 registered births/deaths independent of movement and population delta',a(`(()=>{const d=CommunityView.demographicData('global');return d.causes.value.births===2&&d.causes.value.recordedDeaths===1&&d.causes.value.recordedNaturalBalance===1&&d.movements.value.reduce((n,v)=>n+v.people,0)===8})()`)&&render('demography').includes('non necessariamente persone diverse'));
a(`S.eventLab.ledger={fixture:{key:'fixture-1',day:1,resolvedDay:1,status:'done',demographicChanges:[{regionId:'r1',delta:3,before:40,after:43}]}};`);
check('P044 generic event population delta separate from births and deaths',a(`CommunityView.demographicData('global').events.value[0].delta===3&&CommunityView.demographicData('global').causes.value.births===2`)&&render('demography').includes('Variazioni non classificate come nascite o morti'));
a(`S=normalizeSave(baseState('excel'));S.day=400;S.settings.technical=false;S.observations={version:1,samples:{},demography:{version:1,days:{}}};for(const d of [41,43,400]){S.day=d;DemographyObservations.capture(S);}S.day=400;`);
check('P044 360 dawn history bounded and gaps not interpolated',a(`(()=>{const p=ObservationHistory.series(S,'census','global').points;return p.length===360&&p[0].day===41&&p.at(-1).day===400&&p[1].status!=='measured'})()`)&&a(`CommunityView.populationHistory('global').includes('<circle')&&!CommunityView.populationHistory('global').includes('<polyline')`));
a(`S=normalizeSave(baseState('excel'));S.day=2;S.settings.technical=false;S.regions.r2.pop=10;S.regions.r2.civ=CivEngine.createState(10);CivEngine.ensure(S.regions.r2);const moraleFixture={before:25,after:26,dayStart:25,equilibrium:25,foodImpact:1,stockImpact:0,housingImpact:0,idleImpact:0,deathImpact:0,saltImpact:0,foodFactor:1,stockDays:3,housingCoverage:1,idleRatio:0};WorkLifeObservations.once(S,'r1','morale',moraleFixture);WorkLifeObservations.once(S,'r2','morale',{...moraleFixture,after:24,foodImpact:-1});S.regions.r1.civ.morale=63.123456789;S.regions.r1.civ.skills.manualita=87.123456789;S.devMode=true;`);
check('P044 opposing local morale trends and true signed contributors',(()=>{const h=render('spirit');return ['In miglioramento','In peggioramento','data-trend="up"','data-trend="down"','I pasti'].every(t=>h.includes(t))&&!h.includes('63.123456789');})());
a(`delete S.observations.workLife.days[2].regions.r2.morale;`);
check('P044 missing morale distinct from actual stable zero trend',render('spirit').includes('Contributi dell’ultima alba ancora da conoscere')&&!a('markup').includes('Stabile nella rilevazione'));
a(`WorkLifeObservations.once(S,'r2','morale',{...moraleFixture,after:25,foodImpact:0});`);
check('P044 actual zero morale trend is stable not missing',render('spirit').includes('Stabile nella rilevazione'));
a(`S.settings.technical=true`);
check('P044 technical morale retains both factors and original diagnostics',render('spirit').includes('I pasti')&&a('markup').includes('63.123456789')&&a('markup').includes('foodImpact'));
a(`S.settings.technical=false;S.unlocked={raccolta:true,caccia:true,pesca:false,estrazione:false,artigianato:false,coltivazione:false,allevamento:false};S.priorities.raccolta=0;`);
check('P044 known inactive skill remains, unknown fishing absent, Manualita unique',(()=>{const h=render('skills');return h.includes('data-skill="raccolta"')&&h.includes('senza priorità attuale')&&!h.includes('data-skill="pesca"')&&(h.match(/data-skill="manualita"/g)||[]).length===1&&!h.includes('87.123456789')&&!h.includes('moraleFactor');})());
a(`for(const k of WORK_NAMES)S.unlocked[k]=true;`);
check('P044 all nine canonical skill cards and shared learning semantics',(()=>{const h=render('skills');return (h.match(/class="p044-skill"/g)||[]).length===9&&h.includes('Artigianato · Costruzione')&&h.includes('L’esperienza è locale ai campi');})());
a(`S.settings.technical=true`);
check('P044 technical skills visible only through reader',render('skills').includes('87.123456789')&&a('markup').includes('Vista tecnica · apprendimento'));
a(`S.settings.technical=false;S.regions.r3.pop=0;S.regions.r3.food=987654321;S.regions.r3.civ.morale=987654321;`);
for(const technical of [false,true]){a(`S.settings.technical=${technical}`);for(const area of ['demography','spirit','skills','capacity'])check('P044 inhabited scope '+area+' technical='+technical,!render(area).includes('987654321')&&!a(`CommunityView.show('${area}','r3')`));}
a(`S.settings.technical=false;EnvironmentEngine.step(S.environment,S.world,2);S.day=3;EnvironmentEngine.step(S.environment,S.world,3);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);const preCapacity=JSON.stringify(S),preCapacitySeed=seed;const capacityResult=CommunityView.capacityData(CommunityView.readRegion(S.regions.r1));const cc=CivEngine.read(S.regions.r1);`);
check('P044 physical uses original motor on copy, no double penalty',a(`capacityResult.physical===CivEngine.workers(cc)&&capacityResult.potential===CivEngine.theoreticalWorkers(cc)&&JSON.stringify(S)===preCapacity&&seed===preCapacitySeed`));
check('P044 today physical separate from dawn and morale hidden ordinarily',render('capacity').includes('Capacità lavorativa attuale')&&a('markup').includes('Potenziale lavorativo dell’ultima alba')&&!a('markup').includes('Fattore del morale applicato'));
a(`S.settings.technical=true`);check('P044 observed morale factor technical only',render('capacity').includes('Fattore del morale applicato'));
a(`S.settings.technical=false;S.regions.r1.civ.hungerDebt.fill(15);HealthEngine.add(S.regions.r1,'grave');const impairedBefore=JSON.stringify(S);`);
check('P044 actual deprivation and wound limitations on copy',a(`(()=>{const d=CommunityView.capacityData(CommunityView.readRegion(S.regions.r1));return d.observed.nutritionCapacity<d.potential&&d.observed.healthLoss>0&&d.physical===Math.max(0,d.observed.nutritionCapacity-d.observed.healthLoss*d.observed.healthLossFactor)&&JSON.stringify(S)===impairedBefore})()`)&&render('capacity').includes('Le privazioni limitano')&&a('markup').includes('Le ferite limitano'));
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.regions.r1.civ.ageMonths.fill(0);S.regions.r1.civ.sexMonths.f.fill(0);S.regions.r1.civ.sexMonths.m.fill(0);S.regions.r1.civ.ageMonths[0]=S.regions.r1.pop;S.regions.r1.civ.sexMonths.f[0]=S.regions.r1.pop;`);
check('P044 zero work denominator has no ratio graphic',render('capacity').includes('Capacità disponibile / potenziale')&&!a('markup').includes('infra-meter'));
const p044State=a('JSON.stringify(S)'),p044Seed=a('seed');for(const area of ['demography','spirit','skills','capacity'])render(area);a(`CommunityView.populationHistory('global')`);
check('P044 all consultation live state and RNG pure',a('JSON.stringify(S)')===p044State&&a('seed')===p044Seed);
const certified043=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P04_3_FINAL_POLISH_02_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(certified043).digest('hex'),'c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade');
const p044Left=runtime(certified043),p044Right=runtime(next);
for(let d=12;d<=14;d++){for(const r of [p044Left,p044Right])r(`S.day=${d};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.equal(memoryFixture.raw(p044Right('JSON.stringify(S)')),p044Left('JSON.stringify(S)'));assert.equal(p044Right('seed'),p044Left('seed'));}
check('P044 full live and RNG differential vs certified P04.3',true);
console.log('P04_4_VM_PASS',n-p044Start,'TOTAL',n);


// P04.4 FINAL-POLISH-01: all24 approved presentation changes, no new observation.
const polish044Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
check('DE01 principal census indicators without redundant container',render('demography').includes('Popolazione complessiva')&&!a('markup').includes('Gli abitanti e i viaggiatori'));
check('DE02 complete resident census without travelers omits coverage explanation',!render('demography').includes('Composizione dei residenti conosciuta per')&&!a('markup').includes('I viaggiatori non sono ripartiti'));
check('DE03 missing demographic facts explicit not zero',render('demography').includes("Non ci sono ancora informazioni sulle nascite e sui decessi dell&#39;ultima alba"));
check('DE04 resident women and men exact totals above columns',a(`(()=>{const v=CommunityView.demographicData('global').census.value;CommunityView.show('demography');return ['f','m'].every(k=>markup.includes('<span class="p044-sex-total">'+v.sex[k].reduce((n,v)=>n+v,0)+'</span>'))})()`));
a(`S.regions.r2.pop=5;S.regions.r2.civ={};`);
check('DE02/04 partial resident coverage and observed sex totals explicit',render('demography').includes(' osservati</span>')&&a('markup').includes('Composizione dei residenti conosciuta per')&&!a('markup').includes('I viaggiatori non sono ripartiti'));
a(`S.expeditions=[{crew:3,survivors:3}];`);
check('DE02 travelers retain coverage explanation, never included in pyramid',render('demography').includes('I viaggiatori non sono ripartiti')&&a(`CommunityView.demographicData('global').census.value.sexCoveredResidents===S.regions.r1.pop`));
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.morale=0;`);
check('MO01 male canonical descriptor without threshold changes',render('spirit').includes('Spirito del popolo')&&a('markup').includes('Scoraggiato')&&!a('markup').includes('Scoraggiata'));
a(`S.day=2;const mf={before:25,after:26,dayStart:25,equilibrium:25,foodImpact:1,stockImpact:-1,housingImpact:0,idleImpact:0,deathImpact:0,saltImpact:0,foodFactor:1,stockDays:3,housingCoverage:1,idleRatio:0};WorkLifeObservations.once(S,'r1','morale',mf);`);
check('MO02 regional observed trend beside state with shared icon',render('spirit').includes('p044-spirit-summary')&&a('markup').includes('data-trend="up"')&&a('markup').includes('data-category-icon="trend-up"')&&a('markup').includes('Andamento nei campi · ultima alba'));
check('MO03/04 compact signed sections without repeated labels',render('spirit').includes('p044-positive')&&a('markup').includes('p044-negative')&&a('markup').includes('I pasti')&&a('markup').includes('Le scorte alimentari')&&!a('markup').includes('Contributo favorevole')&&!a('markup').includes('Contributo sfavorevole'));
check('MO05 compact contextual destination-specific links',render('spirit').includes('p044-factor-line')&&a('markup').includes('p044-context-link')&&a('markup').includes('>Alimentazione</button>')&&a('markup').includes('>Scorte alimentari</button>')&&!a('markup').includes('Approfondisci'));
a(`for(const k of WORK_NAMES)S.unlocked[k]=true;`);
check('AB01/02 nine grid cards each with shared monochrome pictogram',(()=>{const h=render('skills');return h.includes('p044-skill-grid')&&a(`SkillsEngine.keys.every(k=>ManagementIcons.svg('skill-'+k).includes('data-category-icon="skill-'+k+'"'))`)&&(h.match(/data-category-icon="skill-/g)||[]).length===9;})());
check('AB03/04 concise descriptions and known applications directly visible',render('skills').includes('Lavorare con cura e dare forma agli oggetti.')&&a('markup').includes('<p class="p044-skill-apps">Artigianato · Costruzione</p>'));
check('AB05 individual disclosures and compact activity links remain',render('skills').includes('id="p04-skill-manualita"')&&a('markup').includes('Pratica nei campi')&&a('markup').includes('p044-context-link'));
a(`S.unlocked.artigianato=false;S.unlocked.coltivazione=false;S.unlocked.allevamento=false;S.unlocked.pesca=false;`);
check('AB04 only known applications, no unlock spoiler through descriptions',(()=>{const h=render('skills');return !h.includes('Artigianato')&&!h.includes('Coltivazione')&&!h.includes('Allevamento')&&!h.includes('data-skill="pesca"')&&h.includes('<p class="p044-skill-apps">Costruzione</p>');})());
check('CL01-07 exact labels units and temporal distinction, redundant explanations removed',(()=>{const h=render('capacity');return ['Potenziale lavorativo','Capacità lavorativa attuale','Capacità disponibile / potenziale','Capacità lavorativa nell’ultima alba','unità di lavoro · oggi'].every(t=>h.includes(t))&&!h.includes('Potenziale lavorativo umano')&&!h.includes('Sono unità di lavoro, non un conteggio')&&!h.includes('Le condizioni del lavoro all’alba');})());
check('CL08 absence only for complete precise observation, zero healthy base valid',a(`(()=>{const o={healthyBase:20,nutritionCapacity:20,healthLoss:0,healthLossFactor:1,physicalCapacity:20};return CommunityView.physicalNotes(o).includes('Nessuna limitazione fisica rilevata')&&!CommunityView.physicalNotes({...o,nutritionCapacity:19.999999}).includes('Nessuna limitazione')&&!CommunityView.physicalNotes({...o,healthLoss:.000001}).includes('Nessuna limitazione')&&!CommunityView.physicalNotes({...o,physicalCapacity:null}).includes('Nessuna limitazione')&&CommunityView.physicalNotes({...o,healthyBase:0,nutritionCapacity:0,physicalCapacity:0}).includes('Nessuna limitazione')})()`));
check('NA01 short navigation labels, full screen titles preserved',(()=>{const h=render('demography');return ['>Panoramica</button>','>Bisogni</button>','>Protezione</button>','>Demografia</strong>','>Morale</button>','>Capacità lavorativa</button>'].every(t=>h.includes(t));})());
const polish044State=a('JSON.stringify(S)'),polish044Seed=a('seed');for(const area of ['demography','spirit','skills','capacity'])render(area);
check('FINAL-POLISH01 all four views pure full state and RNG',a('JSON.stringify(S)')===polish044State&&a('seed')===polish044Seed);
console.log('P04_4_POLISH01_VM_PASS',n-polish044Start,'TOTAL',n);


// P04.5: pure projections and metamorphic territorial stock filtering.
const p045Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);S.regions.r2.pop=20;S.regions.r2.civ=CivEngine.createState(20);CivEngine.ensure(S.regions.r2);S.regions.r2.foodLots=[];FoodLotEngine.add(S.regions.r2,'gathering','seedsGrains',10);FoodLotEngine.sync(S.regions.r2);S.regions.r2.protectedFood=2;S.regions.r2.wood=7;S.regions.r2.material=12;S.regions.r2.animalMaterial=3;S.regions.r3.pop=0;S.regions.r3.known=2;`);
function resourceRender(area,scope='global'){a(`ResourceView.show(${JSON.stringify(area)},${JSON.stringify(scope)})`);return a('markup');}
const p045Areas=['overview','food','materials','work','production','logistics'];
for(const area of p045Areas)check('P045 actual projection '+area,resourceRender(area).includes('p045-resources')&&!a('markup').includes('undefined'));
check('P045 animal materials subset not additive',a(`(()=>{const r=ResourceView.data('r2')[0],x=ResourceView.currentMaterials(r);return x.commonMaterial===9&&x.animalMaterial===3&&r.stock.material===12})()`));
a(`function hiddenStocks(q){const r=S.regions.r3;for(const k of ['food','wood','material','animalMaterial','fibers','medicinal','forage','clay','stone','salt'])r[k]=q;r.advancedStocks={charcoal:q,ceramics:q,copper:q};r.foodLots=[{quantity:q,reserved:0,method:'fresh',source:'gathering',category:'meat'}];}globalThis.innerWidth=1920;const headerEls=new Map();const oldEl=document.getElementById;document.getElementById=id=>{if(!headerEls.has(id))headerEls.set(id,oldEl(id));return headerEls.get(id);};`);
for(const technical of [false,true]){
 a(`S.settings.technical=${technical};hiddenStocks(1234567.89);`);
 const outputs=p045Areas.map(area=>resourceRender(area));a(`renderHeader()`);const header=a(`JSON.stringify([...headerEls].map(([id,e])=>[id,e.textContent,e.title,e.hidden]))`);
 const legacy=a(`resourceStockOverview('food-condition')+resourceStockOverview('thermal')+MetricsEngine.charts('food')+ResourceMetricsEngine.panel('r3')`);
 a(`hiddenStocks(9876543.21)`);
 check('P045 metamorphic all six stock views technical='+technical,outputs.every((html,i)=>resourceRender(p045Areas[i])===html));
 a(`renderHeader()`);check('P045 header quantities tooltip and aria do not reveal abandoned technical='+technical,a(`JSON.stringify([...headerEls].map(([id,e])=>[id,e.textContent,e.title,e.hidden]))`)===header&&!header.includes('disabitati'));
 check('P045 legacy summaries charts and abandoned natural panel invariant technical='+technical,a(`resourceStockOverview('food-condition')+resourceStockOverview('thermal')+MetricsEngine.charts('food')+ResourceMetricsEngine.panel('r3')`)===legacy&&!legacy.includes('1234567'));
 check('P045 scope cannot query abandoned stock technical='+technical,!a(`ResourceView.show('food','r3')`)&&!a(`ResourceView.show('materials','r3')`)&&!resourceRender('food').includes('value="r3"'));
}
a(`const abandonedBefore=JSON.stringify(S.regions.r3);ResourceView.show('materials');const abandonedAfter=JSON.stringify(S.regions.r3);S.regions.r3.pop=1;`);
check('P045 reoccupation reveals unchanged actual quantities',a(`abandonedBefore===abandonedAfter&&ResourceView.data('r3')[0].stock.wood===9876543.21`));
a(`S.regions.r3.pop=0;S.settings.technical=false;`);
check('P045 no global possessed/uninhabited stock projected',!resourceRender('food').includes('possessedFood')&&!a('markup').includes('uninhabitedFood'));
check('P045 storage domestic and built max not sum',a(`(()=>{const r=ResourceView.data('r2')[0];return r.capacity===Math.max(2,r.pop*.25)})()`));
a(`TechnologyEngine.ensure('depositi-dedicati').discovered=true;S.regions.r2.civ.infrastructure.stoccaggio=30;`);
check('P045 known dedicated capacity exactly max domestic built',a(`ResourceView.data('r2')[0].capacity===30`));
check('P045 distinct storage phase and political reserve seed overlap',resourceRender('food').includes('prima del deterioramento')&&a('markup').includes('Riserva politica e sementi possono sovrapporsi')&&a('markup').includes('data-stock-open="r1"'));
check('P045 lot composition does not normalize mutate or allocate storage',a(`(()=>{const raw=JSON.stringify(S),seedBefore=seed,allocate=DedicatedStorageEngine.allocate;DedicatedStorageEngine.allocate=()=>{throw Error('renderer allocation forbidden')};try{ResourceView.show('food');return raw===JSON.stringify(S)&&seedBefore===seed}finally{DedicatedStorageEngine.allocate=allocate}})()`));
a(`const recordedWork=structuredClone(ResourceView.data('r1')[0].work);for(const k of WORK_NAMES)S.priorities[k]=0;`);
check('P045 past work never recalculated from current priorities',a(`JSON.stringify(ResourceView.data('r1')[0].work)===JSON.stringify(recordedWork)`));
check('P045 work ledger used reconciles done without lost double-count',a(`(()=>{const w=ResourceView.data('r1')[0].work;return Math.abs(Object.values(w.done).reduce((n,v)=>n+v,0)-w.used)<1e-8&&Math.abs(w.capacity-w.used-w.unused)<1e-8})()`)&&resourceRender('work').includes('non da sommare'));
check('P045 food transformed not production, decay distinct',resourceRender('food').includes('non nuova produzione')||a('markup').includes('non è nuova produzione'));
check('P045 production separates supplied outputs transformations and works',resourceRender('production').includes('Cibo procurato')&&a('markup').includes('Materiali ottenuti')&&a('markup').includes('Ciò che abbiamo realizzato'));
a(`S.migrations=[{from:'r1',to:'r2',people:3,started:1,total:true,cargo:{wood:4,food:6},delivered:false}];S.transfers=[{from:'r2',to:'r1',carriers:2,started:1,cargo:{wood:9,food:8},delivered:false,returned:false}];`);
check('P045 transit origins destinations kinds and actual people',a(`(()=>{const all=ResourceView.journeys();return all.length===2&&ResourceView.journeys('r2').length===2&&ResourceView.journeys('global','relocation').length===1&&all.reduce((n,x)=>n+x.people,0)===5})()`));
a(`S.transfers[0].delivered=true;S.migrations[0].delivered=true;`);
check('P045 delivery removes cargo but returning carriers remain travelers',a(`ResourceView.journeys().length===1&&ResourceView.journeys()[0].people===2&&ResourceView.journeys()[0].cargo===null&&ResourceView.journeys()[0].food===null`));
a(`S.transfers[0].returned=true`);check('P045 returned carriers no longer displayed',a(`ResourceView.journeys().length===0`));
const p045State=a('JSON.stringify(S)'),p045Seed=a('seed');for(const area of p045Areas)resourceRender(area);a(`resourceStockOverview('thermal');resourceStockOverview('food-condition');`);
check('P045 all projection consultation full state and RNG pure',a('JSON.stringify(S)')===p045State&&a('seed')===p045Seed);
const certified044=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P04_4_FINAL_POLISH_01_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(certified044).digest('hex'),'34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5');
const old044=runtime(certified044),new045=runtime(next);
for(let d=12;d<=14;d++){for(const r of [old044,new045])r(`S.day=${d};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.equal(memoryFixture.raw(new045('JSON.stringify(S)')),old044('JSON.stringify(S)'));assert.equal(new045('seed'),old044('seed'));}
check('P045 exact differential vs certified P04.4 state and RNG',true);

check('P045 R1 exact wording, B2.2 hooks and approved P05.4 pause/recovery delta only',(()=>{const p=path.join(root,'src/gioco/runtime/176-tech_pie_colors.jsfrag'),original=require('node:child_process').execFileSync('git',['show','1211e6ec583baeef6af1cd236ef4ff6f22874eef:ModularizzazioneFase5/src/gioco/runtime/176-tech_pie_colors.jsfrag'],{cwd:path.dirname(root)}).toString('utf8');let expected=original.replace('Prima conta la priorità del gruppo, poi quella del singolo edificio.','Prima conta la priorità del gruppo, poi quella del tipo di struttura.').replace('Scegli quali edifici riparare quando sono danneggiati.','Scegli quali tipi di struttura riparare quando sono danneggiati.').replace('Manutenzione degli edifici','Manutenzione delle strutture');
 for(const [before,after] of [[" const raw=S.pending,selected=sample?[...ch,sample.value]:ch;"," const raw=S.pending,selected=sample?[...ch,sample.value]:ch;\n const memoryBefore=typeof NarrativeMemoryEngine!=='undefined'?NarrativeMemoryEngine.beforeNativeSocial(S):null;"],[" S.pending=null;\n if(pending.kind==='social'&&pending.eventId==='first-voice'"," S.pending=null;\n if(memoryBefore&&outcome.candidate===S)NarrativeMemoryEngine.nativeSocial(memoryBefore,S,outcome,selected[2]);\n if(pending.kind==='social'&&pending.eventId==='first-voice'"]]){assert.equal(expected.split(before).length,2,'P05.2-B2.2 causal hook nonunique');expected=expected.replace(before,after);}
 // P05.4 DEC06/10/11: preserve the entire P05.3 historical oracle, then allow only the reviewed pause/recovery delta.
 assert.equal(crypto.createHash('sha256').update(expected,'utf8').digest('hex'),'a1896ef247fef046fcb5cc9e3f8391d9a788f09334d55ee6ea6b37497fdb5ad3','P05.3 reconstructed 176 baseline');
 const approvedP054=[
  ["async function acknowledgeDiscoveryAsync(lease=null,navigation=null){const result=await Operations.async('conferma-scoperta-asincrona',owner=>PersistenceFlow.run(acknowledgeDiscoveryFlow(owner,navigation),owner),lease);if(result!==false&&!S.pending)window.parent.MioCivShell?.gameDecisionResolved?.();return result;}",
   "async function acknowledgeDiscoveryAsync(lease=null,navigation=null){const result=await Operations.async('conferma-scoperta-asincrona',owner=>PersistenceFlow.run(acknowledgeDiscoveryFlow(owner,navigation),owner),lease);if(result!==false&&!S.pending)window.parent.MioCivShell?.gameDecisionResolved?.();PauseCoordinator.finishAutoResume();return result;}"],
  ["async function resolveEventAsync(i,lease=null){const result=await Operations.async('decisione-asincrona',owner=>PersistenceFlow.run(resolveEventFlow(i,owner),owner),lease);if(result!==false)window.parent.MioCivShell?.gameDecisionResolved?.();return result;}",
   "async function resolveEventAsync(i,lease=null){const result=await Operations.async('decisione-asincrona',owner=>PersistenceFlow.run(resolveEventFlow(i,owner),owner),lease);if(result!==false)window.parent.MioCivShell?.gameDecisionResolved?.();PauseCoordinator.finishAutoResume();return result;}\nfunction* continueFoundationFlow(target=null){\n const activated=yield {call:()=>EventLab.evaluateNow('governo-riconoscimento'),async:owner=>EventLab.evaluateNowAsync('governo-riconoscimento',target,owner)};\n if(activated){renderAll();modalEvent();announce('Scegli come riconoscere le guide.');}\n return activated;\n}\nfunction foundationRecovery({ledgerId,eventId,occurrenceKey},day){\n return async (state,owner)=>{\n  Operations.assertOwner(owner);\n  const row=state.eventLab?.ledger?.[ledgerId||eventId];\n  if(S!==state||state.day!==day||row?.key!==occurrenceKey||row.status!=='done')return false;\n  const id='governo-riconoscimento';\n  const registered=()=>{\n   const p=S.pending,r=S.eventLab.ledger[id];\n   return p?.kind==='registry-lab'&&p.eventId===id&&p.ledgerId===id&&\n    r?.status==='pending'&&!!r.key&&p.occurrenceKey===r.key&&r.day===day;\n  };\n  if(SaveManager.status().blocked)return false;\n  const prior=state.eventLab.ledger[id];\n  if(state.pending)return registered();\n  if(prior)return prior.status==='done'&&state.social?.formative?.institutionSelection===true;\n  // A catalogue without a follow-up has no second decision to publish.\n  const events=state.unifiedCatalog?.events;\n  if(!Array.isArray(events))return false;\n  const follow=events.find(e=>e.id===id);\n  if(!follow)return true;\n  if(follow.mode!=='registry'||follow.delivery!=='decision'||!EventLab.institutionPilotReady())return false;\n  if(!EventLab.availableChoices(follow).length)return true;\n  const target={id};\n  const activated=await PersistenceFlow.run(continueFoundationFlow(target),owner);\n  Operations.assertOwner(owner);\n  if(SaveManager.status().blocked||target.error)return false;\n  if(activated)return registered();\n  // Only an explicit unmet prerequisite can explain an eligible catalogue's refusal.\n  return !S.pending&&!!target.missing?.length;\n };\n}"],
  [" const outcome=yield {call:()=>UnifiedEventDispatcher.resolve(raw,ev,i,selected,lease),\n   async:owner=>UnifiedEventDispatcher.resolveAsync(raw,ev,i,selected,owner,true)};",
   " const outcome=yield {call:()=>UnifiedEventDispatcher.resolve(raw,ev,i,selected,lease),\n   async:owner=>UnifiedEventDispatcher.resolveAsync(raw,ev,i,selected,owner,true,\n    raw.kind==='registry-lab'&&ev.id==='governo-fondazione'?foundationRecovery(raw,S.day):null)};"],
  ["  if(ev.id==='governo-fondazione'&&(yield {call:()=>EventLab.evaluateNow('governo-riconoscimento'),async:owner=>EventLab.evaluateNowAsync('governo-riconoscimento',null,owner)})){\n   renderAll();modalEvent();announce('Scegli come riconoscere le guide.');return;\n  }",
   "  if(ev.id==='governo-fondazione'&&(yield* continueFoundationFlow()))return;"],
 ];
 for(const [before,after] of approvedP054){assert.equal(expected.split(before).length,2,'P05.4 approved 176 delta nonunique');expected=expected.replace(before,after);}
 return fs.readFileSync(p,'utf8')===expected;})());
a(`S.settings.technical=false;S.regions.r2.animalMaterial=0;`);
check('P045 zero hidden animal subset never loses known common material',a(`ResourceView.currentMaterials(ResourceView.data('r2')[0]).commonMaterial===12`));
a(`const storageSaved=structuredClone(S.observations.protectionStock.days[S.day].regions.r1.stock.storage);delete S.observations.protectionStock.days[S.day].regions.r1.stock.storage.foodCovered;`);
check('P045 partial storage data never invent ratio or NaN',!resourceRender('food','r1').includes('NaN')&&!a('markup').includes('infra-meter'));
a(`S.observations.protectionStock.days[S.day].regions.r1.stock.storage=storageSaved;S.transfers=[];S.migrations=[];const deliverWood=S.regions.r1.wood,manifest=FoodLotEngine.takeTravelFood(S.regions.r2,5);const delivery={from:'r2',to:'r1',carriers:1,started:S.day-1,travelDays:1,cargo:{food:5,wood:3},foodManifest:manifest,delivered:false,returned:false};S.transfers.push(delivery);deliverTransfer(delivery);const deliveredState=JSON.stringify(S);deliverTransfer(delivery);`);
check('P045 actual canonical cargo delivery once, no transit duplication',a(`delivery.delivered&&S.regions.r1.wood===deliverWood+3&&ResourceView.journeys()[0].cargo===null&&JSON.stringify(S)===deliveredState`));
a(`const realModalEvent=modalEvent;let guardedExpedition=0;modalEvent=()=>guardedExpedition++;S.pending={kind:'expedition'};ui.pendingConsultation=false;const guardedResult=ResourceView.show('logistics');modalEvent=realModalEvent;S.pending=null;`);
check('P045 logistics preserves original pending expedition guard',a(`guardedResult===false&&guardedExpedition===1`));
console.log('P04_5_VM_PASS',n-p045Start,'TOTAL',n);


// P04.5 FINAL-POLISH-01: no mechanics or observation producers changed.
const polish045Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);
check('PA six real overview cards and no repeated single-camp comparison',(()=>{const h=resourceRender('overview');return h.includes('Le risorse e le attività del nostro popolo')&&(h.match(/class="ui-section-card"/g)||[]).length===6&&!h.includes('id="p045-compare"');})());
check('AL themes and key quantities visible immediately, localized states',(()=>{const h=resourceRender('food');return ['Composizione delle provviste','Conservazione degli alimenti','Protezione delle scorte','Come sono cambiate le provviste','Cibo in riserva','Cibo fuori riserva','Spazio disponibile al riparo','p045-legend'].every(t=>h.includes(t))&&!/>missing</.test(h)&&!h.includes('non disponibili: missing');})());
check('MA responsive icon cards preserve visible quantity and independent details',(()=>{const h=resourceRender('materials');return h.includes('p045-card-grid')&&h.includes('data-material="wood"')&&h.includes('p045-amount')&&h.includes('data-category-icon=')&&h.includes('id="p045-material-wood"')&&h.includes('Risorse utilizzate nell’ultima alba');})());
check('LA exact unrounded work statuses, extras and incompatible bases',a(`ResourceView.workStatus(1,.999999)==='Parzialmente svolto'&&ResourceView.workStatus(1,1)==='Lavoro previsto svolto'&&ResourceView.workStatus(1,1.000001)==='Lavoro aggiuntivo rispetto al previsto'&&ResourceView.workStatus(1,0)==='Non svolto'&&ResourceView.workStatus(0,0)==='Non previsto'&&ResourceView.workStatus(0,1)==='Lavoro aggiuntivo'&&ResourceView.workStatus(1,0,false)==='Sospeso o impedito'&&ResourceView.workStatus(undefined,1).includes('non confrontabile')`));
check('LA labeled available-work bar only on complete common basis',resourceRender('work').includes('Utilizzo delle forze disponibili')&&a('markup').includes('p045-legend')&&!a('markup').includes('Lavoro effettuato · risultati in Produzione'));
a(`S.regions.r2.pop=5;S.regions.r2.civ=CivEngine.createState(5);CivEngine.ensure(S.regions.r2);`);
check('LA partial regional coverage suppresses misleading global utilization bar',!resourceRender('work').includes('Utilizzo delle forze disponibili')&&a('markup').includes('1 su 2 campi'));
a(`S.regions.r2.pop=0;const p045row=S.observations.protectionStock.days[2].regions.r1.stock;p045row.food.production={gathering:2,hunting:3,fishing:4,livestock:1};p045row.production.wood=4;p045row.production.material=3;S.observations.protectionStock.days[2].regions.r1.postWork={changes:{},harvest:5};p045row.food.treatment.preservedOutput=9000;`);
check('PR food includes later harvest once and excludes food transformations',a(`(()=>{const d=ResourceView.productionData(ResourceView.data('r1'));return d.food===15&&d.sources.agriculture===5&&d.complete===true&&d.wood===4&&d.material===3})()`));
a(`delete S.observations.protectionStock.days[2].regions.r1.postWork;`);
check('PR missing later harvest remains explicitly partial, not invented zero',a(`ResourceView.productionData(ResourceView.data('r1')).complete===false`)&&resourceRender('production').includes('Solo apporti registrati · rilevazione parziale'));
a(`const knownMaterialsProbe=[];for(const k of ['clay','stone']){const engine=k==='clay'?ClayEngine:StoneEngine;const id=Object.keys(EXCEL_REGION_MODEL.regions).find(id=>engine.potential(EXCEL_REGION_MODEL.regions[id])>=.12);const r=S.regions[id];r.pop=5;r.civ=CivEngine.createState(5);CivEngine.ensure(r);r.knowledge={...r.knowledge,territorio:{...r.knowledge?.territorio,level:1}};r[k]=0;const d=ResourceView.data(id)[0];knownMaterialsProbe.push(ResourceView.knownMaterial(d,k)&&ResourceView.currentMaterials(d)[k]===0);} `);
check('PR08 canonical known clay/stone zero visible in stock projection',a('knownMaterialsProbe.every(Boolean)'));
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.day=2;S.regions.r1.knowledge.territorio.level=0;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);ProtectionStockObservations.construction(S,S.regions.r1,'new','ripari','elementary',{lots:0,capacity:0,work:0,clay:0,stone:0});`);
check('PR08 unknown zero clay stone hidden also in construction detail',!resourceRender('production').includes('Argilla')&&!a('markup').includes('Pietra'));

a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
check('LO empty global state affirmed only by complete census and no queues',resourceRender('logistics').includes('Nessun gruppo attualmente in viaggio')&&a('markup').includes('Tutte le persone della comunità si trovano nei campi'));
a(`S.expeditions=[{id:'p045-exp',from:'r1',region:'r2',survivors:4,crew:4,food:5,started:1,phase:'outbound',log:[]}];S.migrations=[{from:'r1',to:'r2',people:3,started:1,total:true,cargo:{food:4},delivered:false}];S.transfers=[{from:'r1',to:'r2',carriers:2,started:1,cargo:{food:8},delivered:false}];S.feed=[{id:'generic',day:1,region:'r1',title:'Notizia territoriale generica'},{id:'specific',day:1,region:'r1',expeditionId:'p045-exp',title:'Notizia specifica verificata'}];`);
check('LO independent group counters and unique persons in recorded journeys',a(`(()=>{const d=ResourceView.logisticsSummary('global');return d.exploration===1&&d.peopleGroups===1&&d.transfers===1&&d.people===9})()`));
check('LO only proven journey news, compact filters and actual cards',(()=>{const h=resourceRender('logistics');return h.includes('data-p045-kind="all"')&&h.includes('aria-pressed="true"')&&h.includes('Notizia specifica verificata')&&!h.includes('Notizia territoriale generica');})());
a(`S.transfers[0].delivered=true;`);
check('LO delivery drops cargo while return carrier remains counted',a(`ResourceView.logisticsSummary('global').people===9&&ResourceView.journeys('global','transfer')[0].cargo===null`)&&resourceRender('logistics').includes('Carico già consegnato'));
a(`S.migrations=[];S.transfers=[];S.returnDecisions=[{type:'expedition',expeditionId:'p045-exp',from:'r1',target:'r2',people:3,started:1,tools:{esplorazione:1}}];S.pending={kind:'abandoned-return',group:S.returnDecisions[0]};`);
check('LO queued explorer no false delivered cargo and no duplicate active identity',a(`ResourceView.logisticsSummary('global').people===3&&ResourceView.journeys().length===1`)&&!resourceRender('logistics').includes('Carico già consegnato')&&!a('markup').includes('Tutte le persone'));
a(`S.pending.group=structuredClone(S.returnDecisions[0]);`);
check('LO same identified return stays unique after JSON-style separation',a(`ResourceView.logisticsSummary('global').people===3&&ResourceView.journeys().length===1`));
const polish045State=a('JSON.stringify(S)'),polish045Seed=a('seed');for(const area of p045Areas)resourceRender(area);
check('POLISH all new projections pure state and RNG including queues',a('JSON.stringify(S)')===polish045State&&a('seed')===polish045Seed);
check('PR empty production record never certifies complete coverage',a(`ResourceView.productionData([{last:{food:{production:{}},postWork:{harvest:0},production:{wood:0,material:0}}}]).complete===false`));
console.log('P04_5_POLISH01_VM_PASS',n-polish045Start,'TOTAL',n);


// P04.5 FINAL-POLISH-02: isolated formatting and approved presentation only.
const p045Polish02Start=n;
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;`);
check('PA06-08 scoped six-card grid and natural infrastructure description',resourceRender('overview').includes('p045-overview-grid')&&a('markup').includes('Le strutture dei nostri campi')&&!a('markup').includes('Il patrimonio dei nostri insediamenti'));
check('AL08-09 one inhabited camp uses full storage grid with paired indicators',resourceRender('food').includes('p045-storage-single')&&a('markup').includes('p045-storage-kpis'));
check('AL10 chart legend contains quantities once; zero or missing preserves rows',a(`(()=>{const h=ResourceView.storageShares('Cibo',8,2),z=ResourceView.storageShares('Cibo',0,0),m=ResourceView.storageShares('Cibo',null,2);return h.includes('p045-legend')&&!h.includes('class="region-data"')&&!z.includes('p045-stack')&&z.includes('Cibo protetto')&&z.includes('Cibo esposto')&&m.includes('Ancora da conoscere')&&m.includes('Cibo esposto')})()`));
a(`S.settings.technical=false`);check('MA10 material accounting absent ordinary',!resourceRender('materials').includes('Sul conteggio dei materiali'));
a(`S.settings.technical=true`);check('MA10 material accounting retained technical',resourceRender('materials').includes('Sul conteggio dei materiali'));
a(`S.settings.technical=false`);
check('MA07-08 distinct shared material pictograms',a(`(()=>{const keys=['wood','common-material','clay','stone'],icons=keys.map(k=>ManagementIcons.svg(k));return icons.every(Boolean)&&new Set(icons).size===4})()`));
check('LA09 PR11 scoped nearest one-decimal percentages, global formatter unchanged',a(`ResourceView.percentLabel(.829)==='82,9%'&&ResourceView.percentLabel(.171)==='17,1%'&&ResourceView.percentLabel(.82855)==='82,9%'&&ResourceView.percentLabel(1)==='100,0%'&&ResourceView.percentLabel(0)==='0,0%'&&ResourceView.percentLabel(.000001)==='< 0,1%'&&PresentationNumbers.percent(.82855)==='82,8%'`));
check('LA09 independent rounding never artificially repairs the sum',a(`[.3335,.3335,.333].map(ResourceView.percentLabel).join('|')==='33,4%|33,4%|33,3%'`));
check('LA10 management and directives use separate labeled groups',resourceRender('work').includes('p045-work-management')&&a('markup').includes('p045-work-directives')&&a('markup').includes('Direttive delle attività'));
a(`S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);const roundingStock=S.observations.protectionStock.days[2].regions.r1.stock;roundingStock.food.production={gathering:2.824,hunting:4.432,fishing:0,livestock:0};S.observations.protectionStock.days[2].regions.r1.postWork={changes:{},harvest:0};`);
check('PR12 full precision reconciles7.256; displayed components may sum7.25',a(`(()=>{const d=ResourceView.productionData(ResourceView.data('r1'));return Math.abs(d.food-7.256)<1e-12&&PresentationNumbers.fraction(d.food)==='7,26'&&PresentationNumbers.fraction(d.sources.gathering)==='2,82'&&PresentationNumbers.fraction(d.sources.hunting)==='4,43'})()`));
check('PR09-10 certified panel classes and no redundant single-camp food fold',resourceRender('production').includes('p04-need-group')&&a('markup').includes('p04-group-title')&&!a('markup').includes('id="p045-food-production-r1"'));
a(`S.observations.protectionStock.days[2].regions.r1.postWork.harvest=3;`);
check('PR10 extra later-harvest information keeps regional detail',resourceRender('production').includes('id="p045-food-production-r1"')&&a('markup').includes('Raccolti successivi al lavoro'));
check('LO08 four KPI wrapper scoped to logistics only',resourceRender('logistics').includes('p045-logistics-metrics')&&!resourceRender('food').includes('p045-logistics-metrics'));
check('CO01-03 Construction shares compact header and renamed maintenance',a(`ManagementIcons.route('directive:costruzione')===ManagementIcons.svg('work')&&constructionDirectiveControls().includes('Manutenzione delle strutture')&&constructionDirectiveControls().includes('Prima conta la priorità del gruppo, poi quella del tipo di struttura')&&constructionDirectiveControls().includes('Scegli quali tipi di struttura riparare')`));
const p045Polish02State=a('JSON.stringify(S)'),p045Polish02Seed=a('seed');for(const area of p045Areas)resourceRender(area);
check('FINAL POLISH02 all projections and formatting pure state RNG',a('JSON.stringify(S)')===p045Polish02State&&a('seed')===p045Polish02Seed);
console.log('P04_5_POLISH02_VM_PASS',n-p045Polish02Start,'TOTAL',n);
