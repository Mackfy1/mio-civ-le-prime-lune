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
