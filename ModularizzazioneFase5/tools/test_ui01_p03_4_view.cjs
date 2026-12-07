// P03.4: targeted canonical VM readers and exact P03.4 runtime differential.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),next=fs.readFileSync(path.join(root,m.output));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_CANDIDATO.html'));
assert.equal(crypto.createHash('sha256').update(old).digest('hex'),'d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8');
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
for(let day=12;day<=16;day++){for(const r of [left,right])r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);assert.deepEqual(memoryFixture.project(JSON.parse(right('JSON.stringify(S)'))),JSON.parse(left('JSON.stringify(S)')));}
check('P03.4 runtime differential exact including ALL observations and social/feed',true);
a(`S=normalizeSave(baseState('excel'));S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);ProtectionStockObservations.inventory(S,S.regions.r1);`);
const historyMeasure=a(`(()=>{const sample=structuredClone(S.observations.protectionStock.days[2].regions.r1);S.day=360;S.observations.protectionStock.days=Object.fromEntries(Array.from({length:360},(_,i)=>[i+1,{regions:{r1:structuredClone(sample)}}]));const before=JSON.stringify(S),start=performance.now(),html=InfrastructureView.history(S,InfrastructureView.rows(S));return {rows:360,ms:performance.now()-start,htmlBytes:new TextEncoder().encode(html).length,svg:(html.match(/<svg /g)||[]).length,pure:before===JSON.stringify(S)};})()`);
check('full 360-day history renders two charts without state writes',historyMeasure.pure&&historyMeasure.svg===2);
check('NUM01 indivisible counts and priorities',a(`PresentationNumbers.count(-0)==='0'&&PresentationNumbers.count(11)==='11'&&PresentationNumbers.count(11.5)===null&&PresentationNumbers.people(40)==='40'&&PresentationNumbers.priority(0)==='—'&&PresentationNumbers.priority(2)==='2'&&PresentationNumbers.priority(null)===null`));
check('NUM01 meaningful fractions, no trailing zeros or false zero',a(`PresentationNumbers.fraction(2.4)==='2,4'&&PresentationNumbers.fraction(.000001)!=='0'&&PresentationNumbers.fraction(-.000001)!=='0'&&PresentationNumbers.fraction(0)==='0'&&PresentationNumbers.exact(41.6)==='41,6'`));
check('NUM01 floor slots, ratio denominator and incomplete percent',a(`PresentationNumbers.places(41.6)==='41'&&PresentationNumbers.percent(41.6/44)==='94,5%'&&PresentationNumbers.progress(1.999999,2)!=='2'&&PresentationNumbers.percent(.999999)!=='100%'&&PresentationNumbers.percent(.000001)!=='0%'&&PresentationNumbers.ratio(1,0)===null&&PresentationNumbers.ratio(Infinity,1)===null`));
a(`S=normalizeSave(baseState('excel'));{const c=S.regions.r1.civ;c.infrastructure.ripari=41.6;c.infrastructureDamage={ripari:{elementary:2.4}};c.infrastructureInventory={version:1,baseline:'virgin',families:{ripari:{coverage:'complete',equivalents:11,nominal:44,techniques:{elementary:{equivalents:11,nominal:44}}}}};}`);
check('FP02 measured11 N44 C41.6 remains unmodified by presentation',a(`(()=>{const raw=JSON.stringify(S),data=InfrastructureView.rows(S),h=InfrastructureView.housing(S,data),v=InfrastructureView.aggregate(data,'ripari');return v.count===11&&v.status==='measured'&&v.nominal===44&&v.capacity===41.6&&h.places===41&&h.nominalPlaces===44&&h.residents===40&&raw===JSON.stringify(S)})()`));
a(`for(const id of ['r1','r2']){const r=S.regions[id],c=r.civ;r.pop=20;c.infrastructure.ripari=.6;c.infrastructureDamage={ripari:{elementary:0}};c.infrastructureInventory={version:1,baseline:'virgin',families:{ripari:{coverage:'complete',equivalents:.15,nominal:.6,techniques:{elementary:{equivalents:.15,nominal:.6}}}}};}`);
check('FP06 fractions cannot become a whole slot across territories',a(`(()=>{const x=InfrastructureView.housing(S,InfrastructureView.rows(S));return x.capacity===1.2&&x.places===0&&InfrastructureView.totalCount(S,InfrastructureView.rows(S)).count===2;})()`));
a(`S.regions.r2.pop=0;`);
check('FP06 abandoned inventory excluded even from physical presentation totals',a(`InfrastructureView.rows(S).length===1&&InfrastructureView.totalCount(S,InfrastructureView.rows(S)).count===1`));
a(`TechnologyEngine.ensure('prime-abitazioni').discovered=true;TechnologyEngine.ensure('costruzione-terra-cruda').discovered=true;{const c=S.regions.r1.civ;c.infrastructure.abitazioni=4;c.infrastructureByTechnique.housing={elementary:2,rawEarth:2,standardizedEarthBrick:0,stone:0};c.infrastructureDamage.abitazioni={elementary:0,rawEarth:0};c.infrastructureInventory.families.abitazioni={coverage:'complete',equivalents:1,nominal:4,techniques:null};}`);
check('FP03 conversion attribution never duplicates family count into two techniques',a(`(()=>{const data=InfrastructureView.rows(S,'r1'),types=InfrastructureView.catalog(S).filter(e=>e.key==='abitazioni'),family=InfrastructureView.aggregate(data,'abitazioni');return family.count===1&&types.length===2&&new Set(types.map(x=>x.id)).size===2&&types.every(e=>InfrastructureView.typeStats(e,data).count===null);})()`));

// FIX.01–FIX.10: same real renderer, intercepted only at the DOM shell boundary.
a(`S=normalizeSave(baseState('excel'));S.settings.technical=false;S.origin.seen=true;S.origin.activated=true;let fixMarkup='';openModal=(html)=>{fixMarkup=html;};modalShell=(section,title,body)=>body;`);
function render(area='overview',type=null){a(`InfrastructureView.show(${JSON.stringify(area)},'r1',${JSON.stringify(type)})`);return a('fixMarkup');}
check('FIX04 standard fractions round two decimals and preserve signed small values',a(`PresentationNumbers.fraction(.3513)==='0,35'&&PresentationNumbers.fraction(.1753)==='0,18'&&PresentationNumbers.fraction(2.4009)==='2,4'&&PresentationNumbers.fraction(.0000001)!=='0'&&PresentationNumbers.fraction(-.0000001).startsWith('-')&&PresentationNumbers.exact(.3513)==='0,3513'`));
check('FIX04 unequal comparative quantities cannot look identical',a(`PresentationNumbers.distinct(2.00001,2.00002)!==PresentationNumbers.distinct(2.00002,2.00001)&&PresentationNumbers.progress(1.999999,2).startsWith('< ')`));
a(`{const c=S.regions.r1.civ;c.infrastructure.ripari=41.5991;c.infrastructureDamage={ripari:{elementary:2.4009}};c.infrastructureInventory={version:1,baseline:'virgin',families:{ripari:{coverage:'complete',equivalents:11,nominal:44,techniques:{elementary:{equivalents:11,nominal:44}}}}};}`);
const fixBefore=a('JSON.stringify(S)');
for(const area of Object.keys(a('InfrastructureView.areas'))){const html=render(area);check('FIX01/03 ordinary '+area+' including collapsed and accessible text',!/posti interi|arrotondamento|Patrimonio permanente misurato|Capacità nominale|Quantità attribuita/.test(html));}
const ordinaryType=render('types','ripari|elementary');
check('FIX07 canonical compact recipe card uses original contextual recipe',ordinaryType.includes('infra-recipe')&&ordinaryType.includes('Posti per struttura')&&ordinaryType.includes('Lavoro necessario')&&ordinaryType.includes('Materiali')&&ordinaryType.includes('Legname')&&!ordinaryType.includes('Lavoro efficace richiesto:'));
check('FIX05/06 known empty results distinct from absent observations',render().includes('Nuove costruzioni')&&render().includes('Riparazioni')&&!render().includes('Nessun intervento registrato in questa categoria')&&render().includes('Informazioni non disponibili'));
check('FIX08 local surplus and zero difference are concrete, never protection estimates',render('territories').includes('+1 posti disponibili rispetto agli abitanti')&&a(`(()=>{const c=S.regions.r1.civ;c.infrastructure.ripari=40;return true;})()`)&&render('territories').includes('Posti sufficienti per tutti gli abitanti'));
a(`S.regions.r1.civ.infrastructure.ripari=41.5991;S.settings.technical=true`);
const technical=render('types','ripari|elementary');
check('FIX03/04 technical exact capacities and losses remain available',technical.includes('41,5991')&&technical.includes('2,4009')&&technical.includes('Vista tecnica'));
check('FIX03 representation explanation is technical only',render().includes('prima dell’arrotondamento'));
a(`S.settings.technical=false`);
check('FIX presentation has no persistent side effects',a('JSON.stringify(S)')===fixBefore);
a(`let fixConfig=structuredClone(S.regions.r1.civ.infrastructureConfig.ripari);Object.assign(S.regions.r1.civ.infrastructureConfig.ripari,{workLot:3.125,capacityLot:7,materialCost:2.4444,woodCost:1.7777});`);
const contextualRecipe=render('types','ripari|elementary');
check('FIX07 regional recipe values are not fixed example constants',contextualRecipe.includes('<strong>7</strong>')&&contextualRecipe.includes('<strong>3,13</strong>')&&contextualRecipe.includes('<strong>2,44</strong>')&&contextualRecipe.includes('<strong>1,78</strong>'));
a(`S.regions.r1.civ.infrastructureConfig.ripari=fixConfig;`);
a(`delete S.observations;ProtectionStockObservations.once(S,'r1','protection',{population:40,uncovered:0,housing:{ripari:{capacity:40,modelCovered:40}},clothing:{rudimentary:0,sewn:0},thermal:{}});`);
check('FIX02 observed zero shelter need is fully covered without invented occupants',render().includes('Fabbisogno di riparo soddisfatto')&&render().includes('il fabbisogno di riparo è stato interamente coperto.')&&!render().includes('scoperto 0'));
a(`S.observations.protectionStock.days[S.day].regions.r1.protection.uncovered=.000001;`);
check('FIX04 tiny uncovered need remains positive and uses equivalent coverage units',render().includes('0,000001 unità equivalenti di copertura')&&!render().includes('Fabbisogno di riparo soddisfatto'));
// Initial payload stays byte-identical to FINAL-POLISH-01, not only parsed-equivalent.
const payload=bytes=>bytes.toString('utf8').match(/<script[^>]*id="canonicalInitialProject"[^>]*>([\s\S]*?)<\/script>/)[1];
check('FIX10 initial payload and all99 event identities are unchanged',payload(next)===payload(old)&&JSON.parse(payload(next)).catalog.events.length===99);
console.log('P03_4_HISTORY_MEASURE',JSON.stringify(historyMeasure));
console.log('P03_4_VM_PASS',n);
