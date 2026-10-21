const RationPolicy={
 modes:[
  ['normale','Mangiare secondo il bisogno',1,'Il popolo cerca di soddisfare ogni giorno il proprio fabbisogno.'],
  ['moderazione','Mangiare con moderazione',.90,'Ognuno rinuncia a una piccola parte del cibo per custodire provviste per il futuro.'],
  ['ridotte','Ridurre le razioni',.75,'Le porzioni si fanno più piccole; la fame si fa sentire e le privazioni, se prolungate, indeboliscono il popolo.'],
  ['minimo','Sopravvivere con il minimo',.50,'Si distribuisce soltanto il minimo stabilito: il sacrificio è grave e può diventare pericoloso.']
 ],
 valid(id){return this.modes.some(m=>m[0]===id);},
 current(){return this.valid(S?.rationPolicy)?S.rationPolicy:'normale';},
 factor(){return this.modes.find(m=>m[0]===this.current())[2];},
 label(){return this.modes.find(m=>m[0]===this.current())[1];}
};
const StockEngine={
 initial(){return {known:POLICY.map(p=>p[0]),originDone:true,originChoice:'senza-evento',originDay:null};},
 normalize(raw,policy='libero',regions={}){
  const existed=raw&&typeof raw==='object',v=existed?{...this.initial(),...raw}:this.initial();
  if(!existed){v.originDone=true;v.originChoice='partita-precedente';}
  const valid=POLICY.map(p=>p[0]);
  const known=new Set(['libero',...(Array.isArray(v.known)?v.known:[])]);
  // Salvataggi precedenti: preservare sia la scelta generale sia quelle regionali.
  if(valid.includes(policy))known.add(policy);
  // v1.51: migrazione retrocompatibile per i prologhi già affrontati.
  if(v.originDone&&v.originChoice&&v.originChoice!=='partita-precedente')for(const id of valid)known.add(id);
  for(const r of Object.values(regions||{}))if(valid.includes(r?.local?.policy))known.add(r.local.policy);
  // Rimossa la scelta narrativa che sbloccava le politiche: rendi disponibili
  // tutte le regole economiche, senza cambiare la politica scelta né le scorte.
  v.known=[...valid];
  v.originDone=true;
  if(!v.originChoice)v.originChoice='senza-evento';
  return v;
 },
 known(id){return id==='libero'||(S.stockTradition?.known||[]).includes(id);},
 label(id){return POLICY.find(x=>x[0]===id)?.[1]||'Consumo ordinario';},
 days(id){const base={stagionale:15,inverno:45,emergenza:30};return Object.hasOwn(base,id)?(S.unifiedCatalog?.events?.find(e=>e.id==='memoria-scorte')?.reserveDays?.[id]??base[id]):0;},
 ruleText(id){
  if(id==='stagionale')return `Si accumula gradualmente fino a ${this.days(id)} albe di fabbisogno; utilizzabile se le scorte ordinarie non bastano`;
  if(id==='inverno')return `Si accumula fino a ${this.days(id)} albe di fabbisogno; utilizzabile in inverno se le scorte ordinarie non bastano`;
  if(id==='emergenza')return `Si accumula fino a ${this.days(id)} albe di fabbisogno; ogni prelievo richiede una tua autorizzazione`;
  return 'Nessuna scorta protetta';
 },
 canSpend(policy,seasonName){return policy==='stagionale'||(policy==='inverno'&&seasonName==='Inverno');},
 canAccumulate(policy,seasonName){return policy!=='libero'&&!(policy==='inverno'&&seasonName==='Inverno');},
 held(r){return Math.min(Math.max(0,Number(r?.protectedFood)||0),Math.max(0,Number(r?.food)||0));},
 free(r){return Math.max(0,(Number(r?.food)||0)-this.held(r));},
 plan(id,need,foodStart,seasonName){
  const policy=effectivePolicy(id),days=this.days(policy),target=Math.max(0,need*days),r=reg(id);
  // La riserva NON si ricava retroattivamente dal contenuto del magazzino.
  // La protezione è la sola quantità realmente accantonata nelle albe precedenti.
  const protectedStart=policy==='libero'?0:Math.min(Math.max(0,foodStart),Math.max(0,Number(r?.protectedFood)||0),target);
  return {policy,days,target,protectedStart,accessibleStart:Math.max(0,foodStart-protectedStart),canSpend:this.canSpend(policy,seasonName),canAccumulate:this.canAccumulate(policy,seasonName)};
 },
 release(r,albe){
  const held=this.held(r),need=CivEngine.ration(CivEngine.ensure(r));
  const amount=albe==='tutto'?held:Math.min(held,Math.max(0,Number(albe)||0)*need);
  r.protectedFood=Math.max(0,held-amount);return amount;
 },
 // v1.57: autorizzazione puntuale per le provviste di una spedizione.
 // Riclassifica il cibo già posseduto, senza aumentare il magazzino né alterare la politica.
 releaseExact(r,requested){
  if(!r)return 0;
  const amount=Math.min(this.held(r),Math.max(0,Number(requested)||0));
  if(!(amount>0))return 0;
  r.protectedFood=Math.max(0,this.held(r)-amount);
  return amount;
 },
 event(){return {title:'La fame alle nostre spalle',text:`Da molte stagioni il popolo vive in queste terre. Sa che l'abbondanza non dura sempre e che nessuna stagione offre esattamente le stesse possibilità della precedente.

Qualcuno teme che le provviste possano scarseggiare in futuro e vorrebbe custodirne una parte. Altri ricordano che mettere da parte il cibo significa anche rinunciarvi oggi, quando il lavoro per procurarselo è ancora faticoso.

Le possibilità sono quattro: consumare liberamente; mettere progressivamente da parte fino a 15 albe per le stagioni difficili; preparare fino a 45 albe per l'inverno; oppure custodire fino a 30 albe da aprire soltanto per tua decisione. Le riserve crescono soltanto dal cibo realmente risparmiato e possono deteriorarsi. Una riserva stagionale può essere usata quando il cibo ordinario non basta; quella invernale soltanto durante i freddi.

La comunità conosce anche una regola per le cure: Cure per tutti. I feriti ricevono assistenza secondo le piante medicinali realmente disponibili in ciascun campo, con precedenza sull'impiego ordinario. Per ora non esistono altre politiche sanitarie attive.

Con questa prima decisione tutte le politiche delle scorte diventano selezionabili nel pannello Politiche; scegline una per cominciare. Subito dopo potrai decidere anche quanto mangiare: secondo il bisogno, con moderazione, con razioni ridotte oppure con il minimo indispensabile. La fame prolungata indebolisce davvero la popolazione. Potrai anche leggere la regola delle cure, già attiva. Chi riceve prima il cibo quando manca è invece una diversa consuetudine, affrontata in seguito.

Come cominceremo a custodire le provviste?`,choices:[
  ['Consumare liberamente','Non separiamo riserve protette: il cibo disponibile resta accessibile al consumo ordinario.','libero','Nessuna scorta protetta. Tutte le politiche resteranno comunque disponibili nelle Politiche.'],
  ['Conservare qualcosa per i cambiamenti delle stagioni','Una parte del cibo resterà da parte, anche quando qualcuno vorrebbe consumarla oggi.','stagionale','Si accantona gradualmente il surplus fino a 15 albe di fabbisogno; utilizzabile in caso di scarsità ordinaria.'],
  ['Prepararci al prossimo inverno','Cercheremo di arrivare al freddo con provviste da distribuire durante la stagione difficile.','inverno','Si accantona gradualmente il surplus fino a 45 albe; si può prelevare durante l’inverno se le provviste ordinarie non bastano.'],
  ['Tenere da parte le provviste per una vera emergenza','Custodiremo una scorta da aprire soltanto quando qualcuno prenderà esplicitamente questa decisione.','emergenza','Si accantona gradualmente il surplus fino a 30 albe; nessun prelievo senza una tua autorizzazione.']
 ]};},
 choose(policy){if(!POLICY.some(x=>x[0]===policy))return '';
  const v=S.stockTradition=this.normalize(S.stockTradition,'libero',S.regions);
  // v1.51: tutte le strategie di conservazione vengono spiegate e sbloccate dal tutorial.
  v.known=POLICY.map(([id])=>id);v.originDone=true;v.originChoice=policy;v.originDay=S.day;S.policy=policy;
  const label=this.label(policy),memory=policy==='libero'?'Il popolo ha deciso di non imporre ancora una riserva protetta.':'Il popolo ha riconosciuto la pratica: '+label.toLowerCase()+'.';
  const learned='Le quattro politiche delle scorte sono ora disponibili nelle Politiche. È stata illustrata anche la regola Cure per tutti, già in vigore.';
  S.social=SocialEngine.normalize(S.social);
  S.social.customs.push({id:'stock-memory-v120',day:S.day,name:label,kind:'consuetudine alimentare',origin:'riflessione sulle scorte nella patria del popolo',status:'precedente'});
  SocialEngine.remember('scorte',memory+' '+learned);note('cronaca','Il ricordo della fame',memory+' '+learned);return memory+' '+learned;
 }
};
let REGION_DEFS=[
 {id:"r1",name:"Prateria dei Primi Fuochi",unknown:"Regione 1 sconosciuta",type:"Prateria",climate:"Temperato",rainfall:50.0,fertility:50.0,flora:50,water:50,fauna:["Cervo", "Cavallo", "Coniglio", "Cinghiale", "Mucca", "Topo", "Lupo", "Volpe", "Orso"],polygon:"623.6,154.2 591.7,36.5 714.3,72.7",cx:643,cy:88,known:3,pop:150,food:0,wood:0,material:0,medicinal:0,neighbors:["r2", "r3"],story:"Una grande prateria temperata di mille chilometri quadrati. Qui vive la comunità del giocatore."},
 {id:"r2",name:"Prateria Meridionale",unknown:"Regione 2 sconosciuta",type:"Prateria",climate:"Temperato",rainfall:40.0,fertility:75.0,flora:58,water:40,fauna:["Mucca", "Topo"],polygon:"482.6,259.4 598.2,240.5 623.6,154.2 591.7,36.5 367.9,95.6",cx:533,cy:157,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r1", "r3", "r6", "r7"],story:"Una prateria temperata più piccola, fertile e collegata a numerose piste."},
 {id:"r3",name:"Colline Fertili",unknown:"Regione 3 sconosciuta",type:"Collina",climate:"Temperato",rainfall:60.0,fertility:80.0,flora:70,water:60,fauna:["Cervo", "Cinghiale", "Topo", "Coniglio"],polygon:"598.2,240.5 685.0,319.1 870.3,243.7 714.3,72.7 623.6,154.2",cx:698,cy:206,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r1", "r2", "r4", "r7"],story:"Colline temperate, molto fertili e ricche di legname."},
 {id:"r4",name:"Monti delle Piogge",unknown:"Regione 4 sconosciuta",type:"Montagna",climate:"Temperato",rainfall:80.0,fertility:60.0,flora:70,water:80,fauna:[],polygon:"685.0,319.1 677.7,436.0 756.2,480.1 878.1,475.1 870.3,243.7",cx:773,cy:391,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r3", "r5", "r7", "r8"],story:"Una vasta regione montuosa temperata, piovosa e difficile da attraversare."},
 {id:"r5",name:"Palude Profonda",unknown:"Regione 5 sconosciuta",type:"Palude",climate:"Temperato",rainfall:100.0,fertility:100.0,flora:100,water:100,fauna:[],polygon:"756.2,480.1 878.1,475.1 815.5,586.6",cx:817,cy:514,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r4", "r8"],story:"Una palude temperata estremamente umida e fertile."},
 {id:"r6",name:"Costa Tropicale",unknown:"Regione 6 sconosciuta",type:"Costa",climate:"Tropicale",rainfall:90.0,fertility:70.0,flora:80,water:90,fauna:["Cinghiale", "Leopardo"],polygon:"425.3,361.6 482.6,259.4 367.9,95.6 225.7,349.1",cx:375,cy:266,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r2", "r7", "r9"],story:"Una costa tropicale ricca d’acqua, con accesso alla pesca."},
 {id:"r7",name:"Deserto Interno",unknown:"Regione 7 sconosciuta",type:"Deserto",climate:"Arido",rainfall:5.0,fertility:10.0,flora:8,water:5,fauna:["Cammello"],polygon:"482.6,259.4 598.2,240.5 685.0,319.1 677.7,436.0 581.8,503.2 469.4,470.1 425.3,361.6",cx:560,cy:370,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r2", "r3", "r4", "r6", "r8", "r9", "r10"],story:"Un vasto deserto arido, povero d’acqua e vegetazione."},
 {id:"r8",name:"Steppe Aride",unknown:"Regione 8 sconosciuta",type:"Prateria",climate:"Arido",rainfall:25.0,fertility:30.0,flora:28,water:25,fauna:["Elefante"],polygon:"677.7,436.0 581.8,503.2 614.1,700.6 815.5,586.6 756.2,480.1",cx:689,cy:541,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r4", "r5", "r7", "r10"],story:"Praterie aride estese, con risorse distribuite su grandi distanze."},
 {id:"r9",name:"Pianura Fredda",unknown:"Regione 9 sconosciuta",type:"Pianura",climate:"Freddo",rainfall:35.0,fertility:60.0,flora:48,water:35,fauna:["Renna"],polygon:"469.4,470.1 425.3,361.6 225.7,349.1 335.2,618.4",cx:364,cy:450,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r6", "r7", "r10"],story:"Una pianura fredda, adatta alle specie delle regioni settentrionali."},
 {id:"r10",name:"Montagne Artiche",unknown:"Regione 10 sconosciuta",type:"Montagna",climate:"Artico",rainfall:10.0,fertility:10.0,flora:10,water:10,fauna:["Lepre Artica"],polygon:"581.8,503.2 469.4,470.1 335.2,618.4 614.1,700.6",cx:500,cy:573,known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:["r7", "r8", "r9"],story:"Montagne artiche, vaste e severe, con rigenerazione naturale molto lenta."}
];
// Rischi illustrativi delle regioni, non mostrati prima che la civiltà li conosca.
let REGION_HAZARD={r1:.05,r2:.19,r3:.12,r4:.20,r5:.34,r6:.25,r7:.32,r8:.13};
/* MIO CIV 0.38 — generatore procedurale regionale, senza celle.
   Questo modulo cambia gli INPUT territoriali, non le formule dei motori VBA.
   La rete idrica è un modello REGIONALE semplificato, non una simulazione fisica del deflusso.
*/
/* MIO CIV 0.38 — generatore procedurale regionale, senza celle.
   Questo modulo cambia gli INPUT territoriali, non le formule dei motori VBA.
   La rete idrica è un modello REGIONALE semplificato, non una simulazione fisica del deflusso.
*/
/* MIO CIV 0.38 — generatore procedurale regionale, senza celle.
   Questo modulo cambia gli INPUT territoriali, non le formule dei motori VBA.
   La rete idrica è un modello REGIONALE semplificato, non una simulazione fisica del deflusso.
*/
const LEGACY_WORLD_V038={
 mode:'excel',seed:'EXCEL-10',generatorVersion:0,
 defs:JSON.parse(JSON.stringify(REGION_DEFS)),
 model:JSON.parse(JSON.stringify(EXCEL_REGION_MODEL.regions)),
 faunaInitial:JSON.parse(JSON.stringify(EXCEL_FAUNA_MODEL.initialPopulations)),
 hazard:{...REGION_HAZARD},rivers:[]
};

/* v1.48 — Il seed genera la geografia; la patria viene selezionata fra le regioni
   realmente sostenibili e viene rinumerata r1 per compatibilità con i motori esistenti. */
