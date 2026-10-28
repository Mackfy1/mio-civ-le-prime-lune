const ResourceMetricsEngine={
 keys:['commestibile','foraggio','legname','medicinale'],limit:360,
 names:{commestibile:'Commestibile',foraggio:'Foraggio',legname:'Legname',medicinale:'Piante medicinali'},
 storage(r,k){return Math.max(0,Number(k==='commestibile'?r.food:k==='foraggio'?r.forage:k==='legname'?r.wood:r.medicinal)||0);},
 normalize(o){
  const source=o.resourceMetrics&&typeof o.resourceMetrics==='object'?o.resourceMetrics.byRegion:{};
  const byRegion={};
  for(const [id,list] of Object.entries(source||{})){
   if(!o.regions[id]||!Array.isArray(list))continue;
   const cleaned=[];
   for(const x of list){
    const day=Number(x?.day);
    if(!Number.isInteger(day)||day<1||day>Number(o.day)||(cleaned.length&&day<=cleaned.at(-1).day))continue;
    if(!x.resources||typeof x.resources!=='object')continue;
    const resources={};
    for(const k of this.keys){
     const val=x.resources[k]||{};
     resources[k]={};
     for(const key of ['natural','max','regen','gathered','stored'])resources[k][key]=Math.max(0,Number(val[key])||0);
    }
    cleaned.push({day,resources});
   }
   if(cleaned.length)byRegion[id]=cleaned.slice(-this.limit);
  }
  o.resourceMetrics={byRegion};
 },
 before(r,id,seasonName){
  const eco=RegionEngine.ensure(r,id),regen=RegionEngine.dailyRegeneration(id,seasonName,eco);
  return Object.fromEntries(this.keys.map(k=>{
   const x=eco.resources[k];const before=Math.max(0,Number(x?.stock)||0),max=Math.max(0,Number(x?.max)||0);
   return [k,{regen:Math.min(Math.max(0,max-before),Math.max(0,Number(regen[k])||0))}];
  }));
 },
 captureRegion(r,id,before){
  if(!before)return;
  if(!S.resourceMetrics)S.resourceMetrics={byRegion:{}};
  const entries=S.resourceMetrics.byRegion||(S.resourceMetrics.byRegion={});
  const records=entries[id]||(entries[id]=[]);
  if(records.length&&records.at(-1).day===S.day)return;
  const last=r.civ?.last?.lastAlba===S.day?r.civ.last:null;
  const eco=r.ecology;
  const resources={};
  for(const k of this.keys){
   const x=eco?.resources?.[k]||{};
   const harvested=last?.harvestByType?.[k==='medicinale'?'medicinali':k]||0;
   resources[k]={natural:Math.max(0,Number(x.stock)||0),max:Math.max(0,Number(x.max)||0),regen:Math.max(0,Number(before[k]?.regen)||0),gathered:Math.max(0,Number(harvested)||0),stored:this.storage(r,k)};
  }
  records.push({day:S.day,resources});
  if(records.length>this.limit)records.splice(0,records.length-this.limit);
 },
 history(id){return S.resourceMetrics?.byRegion?.[id]||[];},
 latest(id){return this.history(id).at(-1)||null;},
 status(ratio){return ratio<=.01?'Quasi esaurita':ratio<.20?'Molto scarsa':ratio<.40?'Scarsa':ratio<.65?'Disponibile':ratio<.85?'Abbondante':'Molto abbondante';},
 statusClass(ratio){return ratio<.20?'mc-res-low':ratio<.45?'mc-res-med':'mc-res-high';},
 reason(r,id,k,amount,ratio){
  if(amount>1e-5)return '';
  const prio=Number(effectiveHarvest(id)?.[k==='medicinale'?'medicinali':k])||0;
  if(prio<=0)return 'La direttiva non ne prevede la raccolta.';
  const last=r.civ?.last?.lastAlba===S.day?r.civ.last:null;
  if(!last)return 'La comunità non ha ancora svolto una nuova alba.';
  if(!(Number(last.workByActivity?.raccolta)>1e-5))return 'Non è stata svolta la Raccolta.';
  if(ratio<=1e-5)return 'La risorsa è esaurita nei luoghi accessibili.';
  return 'Questa risorsa non è stata raccolta nell’ultima alba.';
 },
 trend(id,k,cap){
  const arr=this.history(id).filter(x=>x.day>=S.day-14);
  if(arr.length<5||!(cap>0))return '';
  const diff=arr.at(-1).resources[k].natural-arr[0].resources[k].natural;
  if(diff<-cap*.02)return 'In diminuzione nelle ultime albe.';
  if(diff>cap*.02)return 'In recupero nelle ultime albe.';
  return '';
 },
 chart(id,k,days=90){
  const source=this.history(id).map(x=>({day:x.day,...x.resources[k]}));
  const title=this.names[k];
  return MetricsEngine.chart(`${title} · disponibilità naturale`,[{key:'natural',label:'Presente in natura'},{key:'max',label:'Capacità del territorio'}],days,'unità naturali',source)+
   MetricsEngine.chart(`${title} · raccolta e ricrescita`,[{key:'gathered',label:'Raccolto'},{key:'regen',label:'Ricrescita effettiva'}],days,'unità / alba',source);
 },
 panel(id){
  const r=reg(id);
  if(!r||r.known<2)return '';
  if(r.pop<=0){
   const last=this.latest(id),flora=ensureKnowledge(r).flora.level;
   return `<div class="region-block mc-res-panel"><h3>LE RISORSE DELLA TERRA</h3><p class="mc-res-note">${flora>=2?'Gli esploratori hanno osservato la vegetazione di questa terra, ma non vi abita nessuno che possa controllarne oggi le quantità.':'Le risorse vegetali non sono state ancora studiate a sufficienza.'}${last?` Ultime misurazioni risalenti all’alba ${last.day}; la terra potrebbe essere cambiata nel frattempo.`:''}</p></div>`;
  }
  const latest=r.civ?.last?.lastAlba===S.day?r.civ.last:null;
  const tech=!!S.settings.technical,eco=r.ecology;
  let rows='';
  for(const k of this.keys){
   const x=eco?.resources?.[k];if(!x)continue;
   const ratio=x.max>0?clamp(x.stock/x.max,0,1):0;
   const gathered=latest?.harvestByType?.[k==='medicinale'?'medicinali':k];
   const got=Number(gathered)||0;
   const reason=this.reason(r,id,k,got,ratio),trend=this.trend(id,k,Number(x.max)||0);
   const note=k==='commestibile'?'Le scorte di Cibo comprendono anche Caccia, Pesca e altre fonti.':k==='foraggio'?'Anche gli erbivori selvatici consumano il foraggio presente in natura.':'';
   if(tech){
    const observed=this.latest(id)?.resources?.[k];
    const theoretical=RegionEngine.dailyRegeneration(id,seasons[season()],eco)[k];
    rows+=`<tr><td><strong>${esc(this.names[k])}</strong></td><td class="mc-res-facts"><div><span>Nella terra / limite</span><strong>${fmt(x.stock,2)} / ${fmt(x.max,2)}</strong></div><div><span>Raccolto nell’alba</span><strong>${latest?fmt(got,2):'—'}</strong></div><div><span>Ricrescita nell’alba</span><strong>${observed?.regen!=null&&this.latest(id).day===S.day?fmt(observed.regen,3):'—'}</strong></div><div><span>In magazzino</span><strong>${fmt(this.storage(r,k),2)}</strong></div></td></tr>`;
   }else{
    rows+=`<tr><td><strong>${esc(this.names[k])}</strong><small>Conservati: ${fmt(this.storage(r,k),1)}</small>${reason?`<small>${esc(reason)}</small>`:''}${trend?`<small>${esc(trend)}</small>`:''}</td><td>${latest?fmt(got,2):'—'}</td><td><span class="${this.statusClass(ratio)}">${esc(this.status(ratio))}</span></td></tr>`;
   }
  }
  const headers=tech?'<th>Risorsa</th><th>Quantità e flussi</th>':'<th>Risorsa</th><th>Raccolto</th><th>Nella terra</th>';
  const note='<p class="mc-res-note">Le scorte sono ciò che il campo conserva; la disponibilità naturale indica quanto ne rimane nell’ambiente. Il Cibo immagazzinato comprende anche le prede e le altre fonti alimentari.</p>';
  let extra='';
  if(tech){
   extra='<p class="mc-res-note">Le quantità naturali sono lette dall’ecosistema. La ricrescita effettiva è quella entrata nel territorio prima della Raccolta e del consumo animale; può essere inferiore alla crescita potenziale quando l’ambiente è già pieno. Il foraggio viene consumato anche dalla fauna.</p>'+
    this.keys.map(k=>`<details class="mc-res-charts"><summary>Grafici · ${esc(this.names[k])}</summary>${this.chart(id,k,90)}<details class="mc-chart-details"><summary>Confronta 360 albe</summary>${this.chart(id,k,360)}</details></details>`).join('');
  }
  return `<div class="region-block mc-res-panel"><h3>LE RISORSE DELLA TERRA</h3>${note}<div class="mc-res-scroll"><table class="mc-res-table ${tech?'mc-res-table-tech':'mc-res-table-simple'}"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>${extra}</div>`;
 }
};

/* v1.38 — CONOSCENZA FAUNISTICA: il mondo ecologico e le informazioni
 * realmente riportate dagli abitanti sono due livelli distinti. Questo registro
 * contiene SOLTANTO contatti legati a caccia, raccolta, predatori o spedizioni.
 * Nessuna serie numerica interna viene convertita retroattivamente in osservazioni.
 * Le opportunità di contatto dipendono da lavoro, densità locale e abilità, senza
 * simulare una sorveglianza dell'intera regione. Le assenze NON sono estinzioni. */
const FaunaKnowledgeV138={
 maxReports:480,maxEffort:360,
 normalize(r,day){
  if(!r.faunaSightings||typeof r.faunaSightings!=='object')r.faunaSightings={};
  const state=r.faunaSightings;
  if(!Array.isArray(state.reports))state.reports=[];
  if(!Array.isArray(state.effort))state.effort=[];
  if(!state.last||typeof state.last!=='object')state.last={};
  state.reports=state.reports.filter(x=>x&&EXCEL_FAUNA_MODEL.species[x.name]&&Number.isInteger(x.day)&&x.day>=1&&x.day<=day&&['tracce','avvistamento'].includes(x.kind)&&['caccia','raccolta','campo','spedizione'].includes(x.source)).slice(-this.maxReports);
  state.effort=state.effort.filter(x=>x&&Number.isInteger(x.day)&&x.day>=1&&x.day<=day&&Number.isFinite(Number(x.work))).slice(-this.maxEffort);
  for(const [name,x] of Object.entries(state.last))if(!EXCEL_FAUNA_MODEL.species[name]||!x||!Number.isInteger(x.day)||x.day>day||x.day<1)delete state.last[name];
  return state;
 },
 state(r){if(!r.faunaSightings)return this.normalize(r,S.day);return r.faunaSightings;},
 record(r,id,name,kind='avvistamento',source='raccolta'){
  if(!EXCEL_FAUNA_MODEL.species[name])return;
  const state=this.state(r),day=S.day;
  const rank={ignoto:0,tracce:1,avvistamento:2,conosciuta:3,studiata:4};
  if(!r.faunaKnowledge)r.faunaKnowledge={};
  const newLevel=kind==='tracce'?'tracce':'avvistamento';
  if((rank[r.faunaKnowledge[name]]||0)<rank[newLevel])r.faunaKnowledge[name]=newLevel;
  if(!state.reports.some(x=>x.day===day&&x.name===name&&x.source===source&&x.kind===kind)){
   SpeciesExperience.testimony(name,kind,source);
   state.reports.push({day,name,kind,source});
   if(state.reports.length>this.maxReports)state.reports.splice(0,state.reports.length-this.maxReports);
  }
  state.last[name]={day,kind,source};
 },
 /* v1.51 — Osservazione passiva presso gli insediamenti. La sola presenza
  * degli abitanti offre rare occasioni di trovare tracce o vedere fauna comune.
  * Non equivale a ricognizione sistematica dei 1.000 km²: nessuna garanzia
  * di conoscere ogni specie, nessuna nuova fauna creata, nessuna nuova risorsa.
  * Un primo indizio tende a precedere il riconoscimento della specie. */
 observeCamp(r,id){
  const inhabitants=Math.max(0,Math.floor(Number(r.pop)||0));if(inhabitants<=0)return;
  const populations=Object.entries(r.faunaState?.populations||{}).filter(([name,p])=>
   EXCEL_FAUNA_MODEL.species[name]&&Number(p?.value)>0);
  if(!populations.length)return;
  const area=Math.max(1,Number(EXCEL_REGION_MODEL.regions[id]?.areaKm2)||1000);
  const skills=r.civ?.skills||{};
  const experience=clamp(((Number(skills.animali)||0)*.7+(Number(skills.esplorazione)||0)*.3)/100,0,1);
  const candidates=populations.map(([name,p])=>{
   const density=Math.max(0,Number(p.value))/area;
   const species=EXCEL_FAUNA_MODEL.species[name];
   // Popolazioni diffuse vicino ai campi si notano più spesso, anche se
   // possono vivere altre specie lontano dagli insediamenti.
   const visibility=clamp(1-.38*(Number(species.aggressivita)||0)/100,.56,1);
   return {name,density,weight:(1-Math.exp(-density*.14))*visibility};
  }).filter(x=>x.weight>.00001);
  const total=candidates.reduce((a,x)=>a+x.weight,0);if(total<=0)return;
  const regionNumber=Number(id.slice(1))||1,seed=S.day*91.217+regionNumber*83.41;
  const chance=clamp((.012+.008*Math.sqrt(inhabitants/40))*(.75+.25*experience)*Math.min(1,total/1.5),0,.028);
  if(rand(seed) >=chance)return;
  let selection=rand(seed+11.77)*total,chosen=candidates[candidates.length-1];
  for(const candidate of candidates){selection-=candidate.weight;if(selection<=0){chosen=candidate;break;}}
  const stage=r.faunaKnowledge?.[chosen.name]||'ignoto';
  // La densità favorisce i contatti verificabili; le specie rare possono
  // lasciare solo tracce e restare non identificate per anni.
  const clear=clamp((.12+.50*(1-Math.exp(-chosen.density*.11))+.18*experience),.08,.75);
  const kind=stage==='tracce'&&rand(seed+29.37)<.55+clear*.35?'avvistamento':rand(seed+19.83)<clear?'avvistamento':'tracce';
  this.record(r,id,chosen.name,kind,'campo');
 },
 // Le occasioni di ricerca sono registrate; non equivalgono ad avvistamenti.
 observeWork(r,id){
  if(r.pop<=0)return;
  const last=r.civ?.last?.lastAlba===S.day?r.civ.last:null;if(!last)return;
  const hunt=Math.max(0,Number(last.workByActivity?.caccia)||0),gather=Math.max(0,Number(last.workByActivity?.raccolta)||0);
  const state=this.state(r);
  if(hunt+gather>0){state.effort.push({day:S.day,work:hunt+gather});if(state.effort.length>this.maxEffort)state.effort.shift();}
  // Gli abbattimenti sono stime CONTINUE del motore; 0,02 esemplari non
  // equivale ad aver catturato un animale reale. Il resoconto di un contatto
  // concreto è quindi campionato dalla pressione venatoria, non inventato
  // quotidianamente ogni volta che il modello contabilizza una frazione.
  for(const [name,value] of Object.entries(last.huntBySpecies||{})){
   const amount=Math.max(0,Number(value)||0);if(amount<=1e-6)continue;
   const salt=[...name].reduce((v,ch)=>v*17+ch.charCodeAt(0),0)%10009;
   const actualContact=1-Math.exp(-amount*1.25);
   if(rand(S.day*49.119+Number(id.slice(1))*67.11+salt)<actualContact)this.record(r,id,name,'avvistamento','caccia');
  }
  if(hunt<=1e-4&&gather<=1e-4)return;
  const regionModel=EXCEL_REGION_MODEL.regions[id],area=Math.max(1,regionModel?.areaKm2||1000);
  const skill=clamp(((Number(r.civ?.skills?.animali)||0)*.55+(Number(r.civ?.skills?.caccia)||0)*.25+(Number(r.civ?.skills?.esplorazione)||0)*.20)/100,.1,1);
  const populations=Object.entries(r.faunaState?.populations||{}).filter(([name,p])=>EXCEL_FAUNA_MODEL.species[name]&&Number(p?.value)>1);
  if(!populations.length)return;
  const encounters=(activity,workers,salt)=>{
   if(workers<=1e-4)return;
   const candidates=populations.map(([name,p])=>{
    const density=Math.max(0,Number(p.value))/area;
    const aggressiveness=EXCEL_FAUNA_MODEL.species[name].aggressivita||0;
    const accessibility=activity==='raccolta'?(1-.55*clamp(aggressiveness/100,0,1)):1;
    return {name,weight:Math.pow(density,.56)*accessibility};
   }).filter(x=>x.weight>0);
   const total=candidates.reduce((a,x)=>a+x.weight,0);if(total<=0)return;
   // La superficie è vasta: anche molti lavoratori campionano solo una parte
   // del territorio, non tutti gli animali presenti.
   const opportunity=clamp(total/(total+5),0,1);
   const chance=clamp((activity==='caccia'?.105:.073)*Math.sqrt(workers)*(.55+.45*skill)*opportunity,0,.37);
   const seed=S.day*37.137+Number(id.slice(1))*53.77+salt;
   if(rand(seed)>=chance)return;
   let draw=rand(seed+19.7)*total;
   for(const candidate of candidates){draw-=candidate.weight;if(draw<=0){
    const clear=rand(seed+47.93)<clamp(.25+.65*skill,0,1);
    this.record(r,id,candidate.name,clear?'avvistamento':'tracce',activity);
    break;
   }}
  };
  encounters('raccolta',gather,2);encounters('caccia',hunt,7);
 },
 reports(r,name,earliest=0){return (this.state(r).reports||[]).filter(x=>x.name===name&&x.day>=earliest);},
 mapRecent(r,name){const last=this.state(r).last?.[name];return !!last&&S.day-last.day<=100;},
 impression(r,name){
  const state=this.state(r),last=state.last?.[name];
  if(!last)return {label:'Specie già riconosciuta',detail:'La comunità conosce questa specie, ma non dispone di nuove testimonianze registrate. La sua presenza attuale resta da verificare.'};
  const age=Math.max(0,S.day-last.day);
  if(age>180)return {label:'Notizie molto lontane',detail:`L’ultima testimonianza risale a ${age} albe fa. Non sappiamo se la specie frequenti ancora questi luoghi.`};
  if(age>90)return {label:'Notizie non recenti',detail:'Da diverse lune non arrivano nuovi racconti. Il silenzio non dimostra che gli animali siano scomparsi.'};
  const recent=this.reports(r,name,S.day-90).filter(x=>x.kind==='avvistamento');
  const distinct=new Set(recent.map(x=>x.day)).size;
  const label=last.kind==='tracce'&&distinct===0?'Tracce recenti':distinct>=9?'Avvistamenti ripetuti nei luoghi battuti':distinct>=3?'Più avvistamenti nei luoghi battuti':distinct>=1?'Avvistamento nei luoghi battuti':'Segni della sua presenza';
  const channels=[...new Set(this.reports(r,name,S.day-90).map(x=>x.source))];
  const source=channels.includes('spedizione')?'Gli esploratori':channels.includes('caccia')?'I cacciatori':channels.includes('raccolta')?'I raccoglitori':'Gli abitanti vicino al campo';
  const detail=`${source} ${last.kind==='tracce'?'hanno trovato segni della sua presenza':'ne hanno riportato notizia'} ${age===0?'in questa alba':age<=30?'nelle ultime lune':'negli ultimi mesi'}. Queste testimonianze riguardano solo le aree percorse, non l’intera regione.`;
  return {label,detail};
 },
 // Confronto solo delle segnalazioni raccolte mentre si lavora, con sforzo
 // documentato in entrambi i periodi. Mai interpretarlo come censimento faunistico.
 localChange(r,name){
  const state=this.state(r),day=S.day;
  const old=state.effort.filter(x=>x.day>day-180&&x.day<=day-90),recent=state.effort.filter(x=>x.day>day-90);
  if(old.length<30||recent.length<30)return '';
  const n0=this.reports(r,name,day-180).filter(x=>x.day<=day-90&&x.kind==='avvistamento'&&x.source!=='spedizione').length;
  const n1=this.reports(r,name,day-90).filter(x=>x.kind==='avvistamento'&&x.source!=='spedizione').length;
  if(n0+n1<12||n0<3||n1<3)return '';
  const w0=old.reduce((a,x)=>a+x.work,0),w1=recent.reduce((a,x)=>a+x.work,0);
  if(w0<=0||w1<=0)return '';
  const ratio=(n1/w1)/(n0/w0);
  if(ratio<.47)return 'Gli incontri sono diventati meno frequenti nei luoghi percorsi. Potrebbero essere cambiati gli spostamenti degli animali.';
  if(ratio>2.2)return 'Gli incontri sono diventati più frequenti nei luoghi percorsi. Non sappiamo se i branchi siano aumentati o si siano spostati.';
  return '';
 }
};

/* v1.38 — Serie storiche interne del motore registrate nei campi abitati. Le popolazioni sono
 * stime ecologiche interne (possono essere frazionarie), NON persone.
 * Gli spostamenti sono misurati sul saldo finale, dopo la migrazione regionale. */
const FaunaMetricsEngine={
 limit:360,
 known(r){return Object.keys(r.faunaKnowledge||{}).filter(n=>EXCEL_FAUNA_MODEL.species[n]&&['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge[n]));},
 fields:['population','births','naturalDeaths','hungerDeaths','predationDeaths','hunted','migration'],
 normalize(o){
  const raw=o.faunaMetrics?.byRegion||{},byRegion={};
  for(const [id,entries] of Object.entries(raw)){
   if(!o.regions?.[id]||!Array.isArray(entries))continue;
   const cleaned=[];
   for(const item of entries){
    const day=Number(item?.day);
    if(!Number.isInteger(day)||day<1||day>Number(o.day)||(cleaned.length&&day<=cleaned.at(-1).day))continue;
    if(!item.species||typeof item.species!=='object')continue;
    const species={};
    for(const [name,values] of Object.entries(item.species)){
     if(!EXCEL_FAUNA_MODEL.species[name]||!values||typeof values!=='object')continue;
     const v={};
     for(const f of this.fields){const n=Number(values[f]);v[f]=Number.isFinite(n)?(f==='migration'?n:Math.max(0,n)):0;}
     species[name]=v;
    }
    cleaned.push({day,species});
   }
   if(cleaned.length)byRegion[id]=cleaned.slice(-this.limit);
  }
  o.faunaMetrics={byRegion};
 },
 before(r){const pops=r.faunaState?.populations||{};return Object.fromEntries(Object.entries(pops).map(([n,p])=>[n,Math.max(0,Number(p.value)||0)]));},
 captureRegion(r,id,before){
  if(r.pop<=0||!before)return;
  const names=Object.keys(r.faunaState?.populations||{}).filter(name=>EXCEL_FAUNA_MODEL.species[name]);
  if(!names.length)return;
  if(!S.faunaMetrics)S.faunaMetrics={byRegion:{}};
  const byRegion=S.faunaMetrics.byRegion||(S.faunaMetrics.byRegion={}),history=byRegion[id]||(byRegion[id]=[]);
  if(history.length&&history.at(-1).day===S.day)return;
  const species={},pops=r.faunaState?.populations||{};
  for(const name of names){
   const p=pops[name]||{};const v={population:Math.max(0,Number(p.value)||0)};
   for(const f of ['births','naturalDeaths','hungerDeaths','predationDeaths','hunted'])v[f]=Math.max(0,Number(p[f])||0);
   v.migration=v.population-(Number(before[name])||0)-v.births+v.naturalDeaths+v.hungerDeaths+v.predationDeaths+v.hunted;
   if(Math.abs(v.migration)<1e-8)v.migration=0;
   species[name]=v;
  }
  history.push({day:S.day,species});
  if(history.length>this.limit)history.splice(0,history.length-this.limit);
 },
 history(id){return S.faunaMetrics?.byRegion?.[id]||[];},
 latest(id){return this.history(id).at(-1)||null;},
 charts(id,name,days){
  // Nessuna ricostruzione retroattiva: i dati del motore sono salvati soltanto quando il campo era abitato.
  const source=this.history(id).filter(x=>x.species[name]).map(x=>({day:x.day,...x.species[name]}));
  const title=esc(name);
  return MetricsEngine.chart(`${name} · popolazione del modello`,[{key:'population',label:'Popolazione stimata'}],days,'animali stimati',source)+
    MetricsEngine.chart(`${name} · nascite e perdite`,[{key:'births',label:'Nascite'},{key:'naturalDeaths',label:'Morti naturali'},{key:'hunted',label:'Prelievo venatorio'}],days,'animali / alba',source)+
    MetricsEngine.chart(`${name} · altri fattori`,[{key:'hungerDeaths',label:'Morti per fame'},{key:'predationDeaths',label:'Morti per predazione'},{key:'migration',label:'Saldo migrazioni'}],days,'animali / alba',source);
 },
 panel(id){
  const r=reg(id);if(!r||(r.known<2&&faunaDocumentedLevel(r)===0))return '';
  const technical=!!S.settings.technical;
  const known=this.known(r).sort((a,b)=>a.localeCompare(b,'it'));
  if(!known.length&&!technical)return `<div class="region-block mc-fauna-panel"><h3>LA FAUNA DEL TERRITORIO</h3><p class="mc-fauna-note">${tracceVisibili(def(id),r).length?'Sono state trovate tracce, ma non è stata ancora riconosciuta alcuna specie.':'Non sono ancora stati registrati avvistamenti o tracce identificabili.'} La conoscenza generale del terreno non equivale a conoscere gli animali: una ricognizione dedicata alla fauna può aggiungere osservazioni. L’assenza di notizie non indica assenza di animali.</p></div>`;
  const last=r.civ?.last?.lastAlba===S.day?r.civ.last:null;
  const names=technical?[...new Set([...known,...Object.keys(r.faunaState?.populations||{})])].sort((a,b)=>a.localeCompare(b,'it')):known;
  const observed=this.latest(id),current=observed?.day===S.day;
  const cards=names.map(name=>{
   const sp=EXCEL_FAUNA_MODEL.species[name];if(!sp)return '';
   const p=r.faunaState?.populations?.[name],value=Math.max(0,Number(p?.value)||0);
   const observedStatus=FaunaKnowledgeV138.impression(r,name),localChange=FaunaKnowledgeV138.localChange(r,name);
   const localStage=r.faunaKnowledge?.[name]||'ignoto';
   const breedingKnown=BreedingDiscovery.known();
   const speciesKnowledgeHtml=`<div class="mc-fauna-knowledge${breedingKnown?' mc-fauna-knowledge--breeding':''}" aria-label="Conoscenza di ${esc(name)}"><div class="mc-fauna-knowledge-item"><span>Rilevamento in questa regione</span><strong>${esc(speciesKnowledgeLabel(localStage))}${localStage==='avvistamento'?' · nel passato':''}</strong></div><div class="mc-fauna-knowledge-item"><span>Conoscenza della specie · civiltà</span><strong>${esc(SpeciesExperience.format(name))}</strong></div>${breedingKnown?`<div class="mc-fauna-knowledge-item"><span>Allevamento della specie · civiltà</span><strong>${esc(SpeciesExperience.format(name,'breeding'))}</strong></div>`:''}</div>`;

   const history=FaunaKnowledgeV138.reports(r,name,S.day-90);
   const huntingToday=history.some(x=>x.day===S.day&&x.source==='caccia'&&x.kind==='avvistamento');
   const huntText=r.pop<=0?'Non vi è un campo abitato in questa regione':!last?'Nessuna alba di lavoro trascorsa':huntingToday?'Incontro segnalato durante la caccia':Number(last.workByActivity?.caccia)>1e-5?'Nessun incontro segnalato dai cacciatori in quest’alba':'Nessuna battuta di caccia nell’ultima alba';
   const line=`<div class="mc-fauna-card-summary"><span>Notizie: <b>${esc(observedStatus.label)}</b></span><span>${esc(huntText)}</span></div>`;
   const tech=technical?`<div class="mc-fauna-tech"><span><b>Dati interni del motore ecologico, non conosciuti dalla comunità:</b> popolazione simulata ${fmt(value,2)} · alimentazione ${esc(sp.dieta)} · priorità venatoria ${huntPriority(effectiveHunt(id)?.[name])||'—'}</span>${current&&observed?.species?.[name]?(()=>{const v=observed.species[name];return `<span>Nascite ${fmt(v.births,3)} · morti naturali ${fmt(v.naturalDeaths,3)} · fame ${fmt(v.hungerDeaths,3)} · predazione ${fmt(v.predationDeaths,3)} · caccia ${fmt(v.hunted,3)} · saldo migrazioni ${fmt(v.migration,3)}</span>`;})():''}<span>Testimonianze registrate nelle ultime 90 albe: ${history.length}. La loro assenza non implica assenza di animali.</span></div>`:'';
   return `<div class="mc-fauna-card"><div class="mc-fauna-card-header"><strong>${esc(name)}</strong><span>${esc(sp.dieta)}</span></div>${speciesKnowledgeHtml}${line}<p class="mc-fauna-note">${esc(observedStatus.detail)}</p>${localChange?`<p class="mc-fauna-note">${esc(localChange)}</p>`:''}${tech}</div>`;
  }).join('');
  const speciesKnowledgeHint='<p class="mc-fauna-knowledge-help">'+(BreedingDiscovery.known()?'Il rilevamento appartiene a questa regione. La conoscenza della specie e l’esperienza nell’allevamento sono condivise dalla civiltà, ma sono competenze distinte.':'Il rilevamento appartiene a questa regione; la conoscenza della specie è condivisa dalla civiltà. Un animale conosciuto non è necessariamente presente qui.')+'</p>';
  const note='<p class="mc-fauna-note">Queste sono testimonianze di caccia, raccolta, incontri e spedizioni. Descrivono soltanto i luoghi frequentati dalla comunità: non sono un censimento della fauna, e l’assenza di notizie non dimostra che una specie sia scomparsa. Le sagome sbiadite sulla mappa ricordano avvistamenti storici, non confermano presenze attuali.</p>';
  const graphs=technical?'<p class="mc-fauna-note"><b>Vista tecnica:</b> i grafici mostrano stime interne del motore ecologico, non avvistamenti della popolazione. Possono contenere valori frazionari e serie incomplete; fuori dai campi abitati il motore continua a evolvere anche senza registrazioni storiche.</p>'+names.map(n=>`<details class="mc-fauna-charts"><summary>Grafici ecologici · ${esc(n)}</summary>${this.charts(id,n,90)}<details class="mc-chart-details"><summary>Confronta 360 albe</summary>${this.charts(id,n,360)}</details></details>`).join(''):'';
  return `<div class="region-block mc-fauna-panel"><h3>LA FAUNA DEL TERRITORIO</h3>${r.pop<=0?'<p class="mc-fauna-note">La comunità non vive qui, ma conserva le informazioni riportate dalle spedizioni rientrate. Le notizie non sono aggiornate quotidianamente.</p>':''}${note}${speciesKnowledgeHint}<div class="mc-fauna-list">${cards||'<p class="mc-fauna-note">Non sono disponibili conoscenze faunistiche recenti.</p>'}</div>${graphs}</div>`;
 }
};

/* Allevamento B — panoramica locale in sola lettura, senza normalizzazioni né mutazioni. */
/* Allevamento D1 — trasferimento atomico autorizzato: nessuna cattura automatica. */
const LivestockAcquisitionD={
 // La formula del foglio Azioni!B2: ConoscenzaSpecie * Caccia * Addomesticabilita * Accessibilita.
 captureChance(regionId,name){
  const r=S.regions?.[regionId],sp=EXCEL_FAUNA_MODEL.species[name];
  if(!r||!sp||!r.civ||!(r.pop>0))return 0;
  const knowledge=Math.max(0,Math.min(1,(Number(S.speciesExperience?.knowledge?.[name])||0)/100));
  const hunting=Math.max(0,Math.min(1,(Number(r.civ.skills?.caccia)||0)/100));
  const aptitude=Math.max(0,Math.min(1,Number(sp.addomesticabilita)||0));
  const wild=Number(r.faunaState?.populations?.[name]?.value)||0;
  const accessible=wild>0?Math.max(0,Math.min(1,FaunaEngine.accessibility(name,wild,regionId))):0;
  return knowledge*hunting*aptitude*accessible;
 },
 // Una prova per specie e regione per alba, applicabile in seguito solo da azioni/eventi autorizzati.
 attempt(regionId,name,roll=Math.random()){
  if(!canSave()||!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return {ok:false,reason:'non autorizzato'};
  if(!(typeof roll==='number'&&Number.isFinite(roll)&&roll>=0&&roll<1))return {ok:false,reason:'estrazione non valida'};
  const r=S.regions?.[regionId],d=S.domestication?.species?.[name];
  if(!r?.civ||!(r.pop>0)||!d?.unlocked||(Number(d.progress)||0)<30||(Number(S.speciesExperience?.breeding?.[name])||0)<=0)return {ok:false,reason:'cattura non sbloccata'};
  const day=Number(S.day);
  if(!Number.isInteger(day)||day<0)return {ok:false,reason:'alba non valida'};
  const existing=Number(r.faunaState?.populations?.[name]?.value);
  if(!Number.isFinite(existing)||existing<1)return {ok:false,reason:'fauna insufficiente'};
  const history=S.captureAttempts&&typeof S.captureAttempts==='object'?S.captureAttempts:{};
  const key=regionId+'::'+name;
  if(history[key]===day)return {ok:false,reason:'tentativo già effettuato'};
  const chance=this.captureChance(regionId,name);
  const prior=S.captureAttempts;
  S.captureAttempts={...history,[key]:day};
  if(roll<chance){
   const transferred=this.transfer(regionId,name,1);
   if(transferred.ok)return {...transferred,attempted:true,success:true,chance};
   S.captureAttempts=prior;
   return transferred;
  }
  if(!save()){S.captureAttempts=prior;return {ok:false,reason:'salvataggio fallito'};}
  return {ok:true,attempted:true,success:false,chance};
 },
 transfer(regionId,name,amount){
  if(!canSave()||!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return {ok:false,reason:'non autorizzato'};
  if(!Number.isInteger(amount)||amount<=0)return {ok:false,reason:'quantità non valida'};
  const r=S.regions?.[regionId],progress=S.domestication?.species?.[name],competence=Number(S.speciesExperience?.breeding?.[name])||0;
  if(!(r?.pop>0)||!r.civ||!progress?.unlocked||competence<=0)return {ok:false,reason:'specie non sbloccata'};
  // Cattività accessibile soltanto a progresso almeno 30; l'acquisizione materiale
  // nella fase Gestita (10–29) richiederà un adattatore per gli eventi successivo.
  if((Number(progress.progress)||0)<30)return {ok:false,reason:'contenimento non sbloccato'};
  const existing=r.faunaState?.populations?.[name],wild=Number(existing?.value);
  if(!existing||!Number.isFinite(wild)||wild<amount)return {ok:false,reason:'fauna insufficiente'};
  const old= r.civ.herds?.[name],oldWild=existing.value,hadHerds=!!r.civ.herds;
  if(!hadHerds)r.civ.herds={};
  const herd=typeof old==='number'?{count:old}:old&&typeof old==='object'?{...old}:{count:0,knowledge:0,breedingSkill:0,careShare:0,grazing:false,slaughter:false,historicMax:0};
  const previousCount=Number(herd.count)||0;
  if(previousCount<0||!Number.isFinite(previousCount)||previousCount+amount>Number.MAX_SAFE_INTEGER)return {ok:false,reason:'mandria non valida'};
  herd.count=previousCount+amount;if(old===undefined)herd.domesticationGate=true;herd.historicMax=Math.max(Number(herd.historicMax)||0,herd.count);
  existing.value=oldWild-amount;r.civ.herds[name]=herd;
  if(!save()){
   existing.value=oldWild;
   if(old===undefined)delete r.civ.herds[name];else r.civ.herds[name]=old;
   if(!hadHerds)delete r.civ.herds;
   return {ok:false,reason:'salvataggio fallito'};
  }
  return {ok:true,transferred:amount,remainingWild:existing.value,herdCount:herd.count};
 }
};
function setHerdDirectiveC(regionId,name,field,raw){
 if(!canSave()||!BreedingDiscovery.known())return false;
 if(!['grazing','slaughter','careShare'].includes(field)||!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return false;
 const r=S.regions?.[regionId],h=r?.civ?.herds?.[name];
 if(!(r?.pop>0)||!h||(typeof h==='number'?h:Number(h.count)||0)<=0)return false;
 if(field==='careShare'&&WorkCustom.rule('allevamento')==='nessuno')return false;
 let value;
 if(field==='careShare'){value=Number(raw);if(!Number.isFinite(value)||value<0||value>1)return false;}
 else {if(raw!=='true'&&raw!=='false')return false;value=raw==='true';}
 const herd=typeof h==='number'?{count:h,knowledge:0,breedingSkill:0,careShare:0,grazing:false,slaughter:false,historicMax:h}:{...h};
 const previous=r.civ.herds[name];herd[field]=value;r.civ.herds[name]=herd;
 if(!save()){r.civ.herds[name]=previous;return false;}
 return true;
}
function renderHerdOverviewB(r){
 if(!(r?.pop>0)||!BreedingDiscovery.known())return '';
 const herds=Object.entries(r.civ?.herds||{}).filter(([name,h])=>Object.hasOwn(EXCEL_FAUNA_MODEL.species,name)&&
  (typeof h==='number'?h:Number(h?.count)||0)>0);
 const last=r.civ?.last;
 const recent=last?.lastAlba===S.day?last.livestock:null;
 const n=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?fmt(v,2):'—';
 const rows=herds.map(([name,raw])=>{
  const herd=typeof raw==='number'?{count:raw}:raw;
  const progress=S.domestication?.species?.[name];
  const stage=progress?DomesticationProgressA.stage(progress.progress):'non registrato';
  const skill=S.speciesExperience?.breeding?.[name];
  const knowledge=typeof skill==='number'&&Number.isFinite(skill)?fmt(skill,1)+'/100':'—';
  return `<div class="region-block"><h3>${esc(name)}</h3>
   <div class="region-data"><span>Animali presenti</span><strong>${n(herd.count)}</strong></div>
   <div class="region-data"><span>Esperienza condivisa</span><strong>${knowledge}</strong></div>
   <div class="region-data"><span>Domesticazione registrata</span><strong>${esc(stage)}${progress?' · '+n(progress.progress)+'/100':''}</strong></div>
   <div class="region-data"><span>Cura assegnata (quota della mandria)</span><strong>${n(herd.careShare)}</strong></div>
   <div class="region-data"><span>Pascolo consentito</span><strong>${herd.grazing?'Sì':'No'}</strong></div>
   <div class="region-data"><span>Macellazione automatica consentita</span><strong>${herd.slaughter?'Sì':'No'}</strong></div>
   <label class="region-data"><span>Quota di cura (0–100%)</span><select data-herd-field="careShare" data-herd-region="${esc(r.id)}" data-herd-name="${esc(name)}" ${WorkCustom.rule('allevamento')==='nessuno'?'disabled':''}>${[0,.25,.5,.75,1].map(v=>`<option value="${v}" ${Math.abs((Number(herd.careShare)||0)-v)<.001?'selected':''}>${Math.round(v*100)}%</option>`).join('')}</select></label>
   <label class="region-data"><span>Pascolo</span><select data-herd-field="grazing" data-herd-region="${esc(r.id)}" data-herd-name="${esc(name)}"><option value="false" ${!herd.grazing?'selected':''}>Vietato</option><option value="true" ${herd.grazing?'selected':''}>Consentito</option></select></label>
   <label class="region-data"><span>Macellazione automatica</span><select data-herd-field="slaughter" data-herd-region="${esc(r.id)}" data-herd-name="${esc(name)}"><option value="false" ${!herd.slaughter?'selected':''}>Vietata</option><option value="true" ${herd.slaughter?'selected':''}>Consentita</option></select></label>
   </div>`;
 }).join('');
 const summary=recent?`<div class="region-data"><span>Pastori effettivi, regione</span><strong>${n(recent.shepherds)}</strong></div>
 <div class="region-data"><span>Pascolo utilizzato, regione</span><strong>${n(recent.pasture)}</strong></div>
 <div class="region-data"><span>Foraggio dalle scorte, regione</span><strong>${n(recent.fromStock)}</strong></div>
 <div class="region-data"><span>Cibo prodotto, regione</span><strong>${n(recent.foodProduced)}</strong></div>
 <div class="region-data"><span>Nascite / fughe, regione</span><strong>${n(recent.births)} / ${n(recent.escaped)}</strong></div>
 <div class="region-data"><span>Morti per fame / naturali, regione</span><strong>${n(recent.hungerDeaths)} / ${n(recent.naturalDeaths)}</strong></div>
 <div class="region-data"><span>Copertura contenimento, regione</span><strong>${n(recent.containmentCoverage)}</strong></div>`: '<p class="local-desc">Il rapporto dell’alba corrente non è disponibile.</p>';
 return `<div class="region-block"><h3>MANDRIE DELLA COMUNITÀ</h3>
 <p class="local-desc">Dati osservati; le produzioni e i pastori sono totali regionali, non valori attribuiti alle singole specie.</p>
 ${rows||'<p class="local-desc">Nessuna mandria presente in questo insediamento.</p>'}
 <details class="report-disclosure"><summary>Risultati dell’alba corrente</summary><div class="report-disclosure-body">${summary}</div></details>
 </div>`;
}
function regionCropsDrawerHtml(r){
 // Campi conosciuti per esperienza diretta della comunità, anche se la regione
 // non ha ancora raggiunto il livello di esplorazione delle risorse naturali.
 const entries=Object.entries(r?.fieldCrops||{}).filter(([id,c])=>TerritorialCrops.species[id]&&c&&typeof c==='object');
 if(!entries.length)return '';
 const percent=value=>fmt(clamp(Number(value)||0,0,1)*100,0)+'%';
 const rows=entries.map(([id,c])=>{
  const sp=TerritorialCrops.species[id],age=Math.max(0,Number(c.age)||0);
  const remaining=c.harvestRemaining===undefined?null:Math.max(0,Number(c.harvestRemaining)||0);
  const stage=remaining!==null?(remaining>0?'Mietitura in corso':'Mietitura terminata'):
   age>=sp.growthDays?'Matura, da mietere':'In crescita';
  const pressures=c.pressures||{};
  return `<details class="report-disclosure" style="margin:9px 0"><summary>${esc(BotanicalSpeciesCatalog[id]?.name||id)} · ${esc(stage)}</summary>
   <div class="report-disclosure-body">
    <div class="region-data"><span>Semina effettuata</span><strong>${fmt(c.seeds,2)} unità di semi</strong></div>
    <div class="region-data"><span>Crescita</span><strong>${fmt(age,0)} / ${fmt(sp.growthDays,0)} albe</strong></div>
    <div class="region-data"><span>Condizione del campo</span><strong>${percent(c.condition)}</strong></div>
    <div class="region-data"><span>Stagione di mietitura</span><strong>${esc(sp.harvestSeason)}</strong></div>
    <div class="region-data"><span>Albe di cura</span><strong>${fmt(c.careDays,0)}</strong></div>
    ${remaining!==null?`<div class="region-data"><span>Raccolto ancora da mietere</span><strong>${fmt(remaining,2)}</strong></div>`:''}
    ${S.settings.technical?`<p class="local-desc">Pressioni simulate: erbacce ${percent(pressures.weeds)}, parassiti ${percent(pressures.pests)}, animali ${percent(pressures.animals)}, malattie ${percent(pressures.disease)}. Questi valori tecnici non rappresentano automaticamente conoscenze acquisite dalla comunità.</p>`:''}
   </div></details>`;
 }).join('');
 return `<div class="region-block"><h3>COLTURE PRESENTI</h3><p class="local-desc">Campi seminati dalla comunità in questo territorio. Restano legati alla regione anche dopo un trasferimento.</p>${rows}</div>`;
}
function regionAgricultureHistoryHtml(r){
 const hist=Array.isArray(r?.agricultureExperience?.cycleHistory)?r.agricultureExperience.cycleHistory:[];
 if(!hist.length)return '';
 const rows=hist.slice(-5).reverse().map(h=>`<div class="region-block"><strong>${esc(BotanicalSpeciesCatalog[h.speciesId]?.name||h.speciesId)}</strong><div class="region-data"><span>Esito e alba</span><strong>${esc(h.outcome)} · ${fmt(h.endedDay,0)}</strong></div><div class="region-data"><span>Sementi impiegate</span><strong>${fmt(h.seeds,2)}</strong></div><div class="region-data"><span>Raccolto totale effettivo</span><strong>${fmt(h.harvested,2)}</strong></div><div class="region-data"><span>Perdite non mietute</span><strong>${fmt(h.lost,2)}</strong></div><div class="region-data"><span>Albe di cura · lavoro</span><strong>${fmt(h.careDays,0)} · ${fmt(h.careWork,2)}</strong></div></div>`).join('');
 return `<details class="report-disclosure region-knowledge"><summary>STORICO AGRICOLO (${hist.length} cicli conservati)</summary><div class="report-disclosure-body"><p class="local-desc">Bilancio delle colture concluse; le scorte residue variano con consumi e deterioramento.</p>${rows}</div></details>`;
}
