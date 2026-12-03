// P04.2: real compiled runtime, intercepted modal shell; no browser test claim.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),next=fs.readFileSync(path.join(root,m.output));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_FIX_02_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'c51a306680398f5fc6a0a6400de2ef2080c12108f9ca42750216b72526c13ba2');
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
for(let day=12;day<=14;day++){for(const r of [left,right])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(JSON.parse(right('JSON.stringify(S)')),JSON.parse(left('JSON.stringify(S)')));}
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
for(let day=12;day<=14;day++){for(const r of [certified,current])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.equal(current('JSON.stringify(S)'),certified('JSON.stringify(S)'));assert.equal(current('seed'),certified('seed'));}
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
