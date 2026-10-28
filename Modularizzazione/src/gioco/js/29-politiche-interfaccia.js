const SeasonalPlanning={
 next(){
  const left=90-daySeason(),index=(season()+1)%4;
  return {left,index,name:seasonNames[index],start:S.day+left+1};
 },
 observations(start,end,minDays=18){
  const rows=(S.metrics?.history||[]).filter(x=>x.day>=start&&x.day<=end&&Number.isFinite(x.accessible));
  if(rows.length<minDays||rows.at(-1).day-rows[0].day<minDays-1)return null;
  // Confronta le scorte realmente prelevabili, non tutto il cibo posseduto.
  const first=rows[0],last=rows.at(-1),delta=last.accessible-first.accessible;
  const tolerance=Math.max(2,Math.max(first.accessible,last.accessible)*.06);
  const trend=delta>tolerance?'cresciute':delta< -tolerance?'diminuite':'rimaste simili';
  return {first,last,delta,trend,days:rows.length};
 },
 precedent(){
  const n=this.next(),start=n.start-360;
  if(start<1)return null;
  return this.observations(start,start+89,30);
 },
 recent(){return this.observations(Math.max(1,S.day-14),S.day,6);},
 headline(){
  const n=this.next();
  return NativeSlots.apply('il-cambio-di-stagione/intro',n.left===0?`La prossima alba aprirà la ${n.name.toLowerCase()}.`:
   `Fra ${n.left} ${n.left===1?'alba':'albe'} inizierà la ${n.name.toLowerCase()}.`);
 },
 recollection(){
  const n=this.next(),old=this.precedent();
  if(old)return `Nell’ultima ${n.name.toLowerCase()} documentata, le scorte alimentari prelevabili nei campi sono ${old.trend}. È il ricordo di ciò che è accaduto, non una previsione di ciò che accadrà.`;
  return n.start<=360?
   `Il popolo non ha ancora vissuto la ${n.name.toLowerCase()} in queste terre: non possiede esperienze locali con cui confrontarla.`:
   `La memoria delle scorte non conserva osservazioni sufficienti della precedente ${n.name.toLowerCase()}. Non possiamo ricostruirle.`;
 },
 panel(){
  const recent=this.recent(),n=this.next(),overview=foodAvailabilitySummary();
  const recentNote=recent?`Nelle ultime albe osservate, le scorte prelevabili nei campi sono ${recent.trend}.`:
   'Non ci sono ancora abbastanza albe registrate per descrivere l’andamento recente delle scorte.';
  const warning='Le scorte protette, le provviste custodite lontano dai campi e i futuri raccolti non sono inclusi nell’autonomia. Una stagione passata non garantisce che la prossima sarà uguale.';
  const technical=S.settings.technical&&this.precedent()?`<p class="option-desc">Vista tecnica · osservazioni precedenti: ${this.precedent().days} albe, scorte prelevabili ${fmt(this.precedent().first.accessible,2)} → ${fmt(this.precedent().last.accessible,2)} unità. Confronto fra stati registrati, non attribuzione causale alla stagione.</p>`:'';
  return `<div class="region-block mc-seasonal-planning"><h3>Il cammino delle stagioni</h3><p><strong>${esc(this.headline())}</strong></p><p class="option-desc">${esc(this.recollection())}</p><p class="option-desc">${esc(recentNote)}</p>${overview.need>0?`<p class="option-desc">Al fabbisogno attuale, le provviste utilizzabili nei campi coprono circa ${fmt(overview.autonomy,1)} albe senza procurarne altre. Ogni campo deve comunque nutrire i propri abitanti.</p>`:''}<p class="option-desc">${esc(warning)}</p>${technical}</div>`;
 },
 signal(){
  // Un avviso preventivo solo se la stagione fredda è imminente e qualche
  // campo è concretamente fragile; non supponiamo nuove carestie o tempeste.
  const n=this.next();
  if(n.index!==3||n.left>(S.unifiedCatalog?.events?.find(e=>e.id==='avvicinarsi-dell-inverno-v1-42')?.nativeThreshold??21)||n.left===0)return null;
  const fragile=[];
  for(const r of Object.values(S.regions))if(r.pop>0){
   const need=CivEngine.ration(CivEngine.ensure(r));
   if(need<=0)continue;
   const available=StockEngine.free(r);
   if(available/need<Math.min(12,n.left))fragile.push(displayName(r.id));
  }
  if(!fragile.length)return null;
  return {kind:'food',severity:'attention',title:'I lunghi freddi si avvicinano',text:`Fra ${n.left} ${n.left===1?'alba':'albe'} cambierà la stagione. Le provviste oggi prelevabili a ${fragile.slice(0,2).join(' e ')}${fragile.length>2?' e in altri campi':''} non coprirebbero tutte le albe mancanti senza nuova produzione. È un confronto con i bisogni presenti, non una previsione della stagione futura.`};
 }
};
function observedText(id){const r=reg(id);if(r.lastObserved<0)return 'Mai osservata';const dt=S.day-r.lastObserved;if(dt<=1)return 'Oggi';if(dt<30)return S.settings.technical?`${dt} giorni fa`:`${dt} ${dt===1?'alba':'albe'} fa`;if(dt<=90)return 'Una luna fa';return `${Math.floor(dt/90)} stagioni fa`}
function infoFreshness(id){const r=reg(id);if(r.lastObserved<0)return 'Non osservate';const age=S.day-r.lastObserved;return age<=30?'Recenti':age<=90?'Da verificare':'Datate'}
function narrativeRegionStory(d){
 const raw=String(d?.story||'');
 const size=regionNarrativeSizeFromArea(EXCEL_REGION_MODEL.regions[d?.id]?.areaKm2);
 const cleaned=raw.replace(/Un territorio di\s+[\d.]+(?:,[\d]+)?\s*km²/iu,`Un territorio ${size}`);
 if(cleaned!==raw)return cleaned;
 return raw.replace(/Un territorio di\s+[\d.]+(?:,[\d]+)?\s*km2/iu,`Un territorio ${size}`);
}
function environmentNarrative(d,r){const p=observedVegetationProfile(r),v=p.index;let foliage;if(v>=.82)foliage='La vegetazione è molto ricca e diffusa.';else if(v>=.62)foliage='La vegetazione è abbondante, con ampi spazi coperti.';else if(v>=.42)foliage='La copertura vegetale è discontinua, alternando aree produttive e terreno aperto.';else if(v>=.22)foliage='La vegetazione è rada e offre risorse limitate.';else foliage='La vegetazione è scarsa e il terreno appare in gran parte spoglio.';const detail=p.wood>=.65?' Sono presenti estese aree alberate.':p.wood>=.3?' Sono presenti gruppi di alberi e macchie boscose.':' La copertura arborea è molto scarsa.';const water=d.water>=85?' Sono presenti grandi masse d’acqua.':d.water>=60?' I corsi d’acqua attraversano parte del territorio.':'';return foliage+detail+water;}
function quality(x){return x>=80?'Rigogliosa':x>=65?'Abbondante':x>=48?'Ordinaria':x>=27?'Rada':'Impoverita'}
function moraleText(){return S.morale>=75?'Animata da speranza':S.morale>=60?'Fiduciosa':S.morale>=43?'Stabile':S.morale>=30?'Preoccupata':'Scoraggiata'}
function foodMood(){const blocked=Object.values(S.regions).filter(r=>r.pop>0&&r.civ?.last?.stockRestricted&&r.civ.last.lastAlba===S.day&&StockEngine.held(r)>0).length;if(blocked)return `${blocked} campo${blocked===1?'':'i'} affamato${blocked===1?'':'i'} · riserve protette`;let danger=Object.values(S.regions).filter(r=>r.pop>0&&r.food<r.pop*0.8).length;if(danger)return `${danger} regione${danger>1?'i':''} in crisi`;let days=foodTotal()/Math.max(1,populations()*.2);return days<10?'Riserve fragili':days<24?'Riserve sufficienti':'Riserve abbondanti'}
function techText(value,qual){return S.settings.technical?`${fmt(value,1)} ${qual||''}`:qual}
// Lo stato alimentare è sempre descrittivo nella vista narrativa.
function localFoodStatus(r){if(r.civ?.last?.stockRestricted&&r.civ?.last?.lastAlba===S.day&&StockEngine.held(r)>0)return 'Fame con riserva protetta';const days=r.food/Math.max(.01,r.pop*.2);return days<3?'Scorte critiche':days<10?'Riserve fragili':days<24?'Riserve sufficienti':'Riserve abbondanti'}
function localFoodAutonomy(r){const days=r.food/Math.max(.01,r.pop*.2);return days<3?'Quasi esaurita':days<10?'Breve':days<24?'Moderata':'Elevata'}
function foodTransferLabel(q){return q<=10?'Poche provviste':q<=20?'Una scorta moderata':q<=40?'Molte provviste':'Una grande riserva'}

function elapsedAlbe(n){n=Math.max(0,Math.floor(Number(n)||0));return S.settings.technical?`${n} ${n===1?'giorno':'giorni'}`:`${n} ${n===1?'alba':'albe'}`;}
function dayLabel(day){const d=Math.max(1,Math.floor(Number(day)||1));return S.settings.technical?`Giorno ${d}`:`${((d-1)%30)+1}ª alba della ${Math.floor((d-1)/30)+1}ª luna`;}
function dateText(day){if(S.settings.technical)return `Anno ${Math.floor((day-1)/360)+1} · ${seasons[Math.floor(((day-1)%360)/90)]} · ${((day-1)%90)+1}° giorno`;return `${((day-1)%30)+1}ª alba · ${Math.floor((day-1)/30)+1}ª luna · ${seasonNames[Math.floor(((day-1)%360)/90)]}`;}
function note(type,title,text,region=null,action=null){const stable=NativeSlots.chronicle(type,title,text),changed=UnifiedEvents.chronicle(type,stable.title,stable.text,region,title);S.feed.unshift({id:`f${S.day}-${++S.iteration}`,type,title:changed.title,text:changed.text,region,action,day:S.day});if(S.feed.length>180)S.feed.length=180}
function announce(msg){const el=$('toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)}
/* L'opzione vuota significa «eredita», mentre 0 è un divieto esplicito. */
function localOverrides(id){return reg(id)?.local||null;}
function effectiveMap(id,kind,global){const overrides=localOverrides(id)?.[kind]||{};return {...global,...overrides};}
function effectivePriorities(id){return effectiveMap(id,'priorities',S.priorities)}
function effectiveHarvest(id){return effectiveMap(id,'harvest',S.harvest)}
function effectiveHunt(id){return effectiveMap(id,'hunt',S.hunt)}
function effectiveExtraction(id){return effectiveMap(id,'extraction',S.extraction)}
function effectivePolicy(id){return localOverrides(id)?.policy??S.policy}
function setLocalDirective(id,kind,key,value){const r=reg(id);if(!r?.local)return;
 if(kind==='policy'){if(value==='inherit'||StockEngine.known(value))r.local.policy=value==='inherit'?null:value;return;}
 const map=r.local[kind]||(r.local[kind]={});
 if(value==='inherit')delete map[key];else map[key]=kind==='hunt'?huntPriority(value):Number(value);
}
function localOptions(current,base){return `<option value="inherit" ${current===undefined?'selected':''}>↳ Generale (${esc(base===0?'—':base)})</option>`+[0,1,2,3,4].map(n=>`<option value="${n}" ${Number(current)===n&&current!==undefined?'selected':''}>${n||'—'}</option>`).join('');}
function localGroupHtml(id,kind,title,items,base){const values=localOverrides(id)?.[kind]||{};return `<div class="local-group">${esc(title)}</div><div class="directive-grid">`+items.map(([k,label])=>`<label>${esc(label)}${kind==='hunt'?`<small class="hunt-evidence">${esc(huntHistoricalEvidence(reg(id),k))}</small>`:''}</label><select class="modal-select" data-local-kind="${kind}" data-local-key="${esc(k)}" data-local-region="${esc(id)}">${localOptions(values[k],base[k]??0)}</select>`).join('')+'</div>';}
function localDirectivesHtml(id){const r=reg(id);if(!r?.local)return '';
 const acts=allowedActions().map(k=>[k,ACTIVITIES[k]?.[0]||k]);
 const known=[...new Set(faunaVisibile(def(id),r).filter(n=>EXCEL_FAUNA_MODEL.species[n]))].sort((a,b)=>a.localeCompare(b,'it'));
 const pol=localOverrides(id)?.policy;
 return `<div class="local-regional-controls"><p class="local-desc">Modifica soltanto le eccezioni di questa regione. Le voci «Generale» seguiranno sempre le direttive della civiltà.</p>`+
 localGroupHtml(id,'priorities','ATTIVITÀ',acts,S.priorities)+
 localGroupHtml(id,'harvest','RACCOLTA PER RISORSA',Object.entries(GOODS),S.harvest)+
 localGroupHtml(id,'extraction','ESTRAZIONE MATERIALI', [['materiali','Materiali comuni'],...(reg(id)?.ecology?.deposits?.sale?.scoperto?[['sale','Sale naturale']]:[])],S.extraction)+
 (known.length?localGroupHtml(id,'hunt','CACCIA PER SPECIE · CONOSCENZE STORICHE',known.map(n=>[n,n]),S.hunt):'<p class="local-desc">Non sono ancora state identificate specie cacciabili in questa regione.</p>')+
 `<div class="local-group">POLITICA DELLE SCORTE</div><select class="modal-select" data-local-kind="policy" data-local-region="${esc(id)}"><option value="inherit" ${pol==null?'selected':''}>↳ Generale (${esc(POLICY.find(x=>x[0]===S.policy)?.[1]||S.policy)})</option>${POLICY.filter(([p])=>StockEngine.known(p)).map(([p,label])=>`<option value="${p}" ${pol===p?'selected':''}>${esc(label)}</option>`).join('')}</select></div>`;
}
function agricultureWorkAvailable(){
 // La semina territoriale e la cura dei campi possono precedere lo sblocco
 // della tecnologia agricola formale: i lavoratori devono poter essere assegnati.
 return !!(S.unlocked?.coltivazione||Object.values(S.regions||{}).some(r=>rPopHasFields(r)));
}
function allowedActions(){return Object.keys(ACTIVITIES).filter(k=>(k==='coltivazione'?agricultureWorkAvailable():S.unlocked?.[k])&&(k in S.priorities))}
function weightPriority(p){return p>0?1/p:0}
function allocate(pop,p){const entries=Object.keys(p).filter(k=>p[k]>0);const total=entries.reduce((a,k)=>a+weightPriority(+p[k]),0);return Object.fromEntries(entries.map(k=>[k,pop*(weightPriority(+p[k])/total)]))}

/* v1.41 · SEGNALI CONTESTUALI DELLA COMUNITÀ
 * Lettura dello stato già simulato, senza inventare eventi, ricostruire storie
 * o modificare scorte, direttive, politica sociale e salvataggi.
 * Le segnalazioni correnti non diventano cronaca storica automaticamente. */
/* v1.56 — Caccia senza prede: indizio basato sulle battute realmente svolte,
 * non sulla lettura onnisciente delle popolazioni del Laboratorio tecnico.
 * I dati si mantengono fra salvataggi e non cambiano mai le direttive. */
const HuntingWatch={
 get rule(){return S?.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource==='hunting.no-catch')||null;},
 get returnRule(){return S?.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource==='hunting.catch-resumed')||null;},
 get threshold(){return this.rule?.huntMissThreshold??4;},
 render(value,r,species,missed){return String(value||'').replaceAll('{{regione}}',displayName(r.id)).replaceAll('{{specie}}',species).replaceAll('{{giornate}}',String(missed)).replaceAll('{{giorno}}',String(S.day));},
 announce(r,species,missed){
  const e=this.rule;
  if(!e)return; // I vecchi eventi nativi sono stati rimossi: nessuna notizia in assenza di definizione Atlante.
  note('avvisi',this.render(e.title,r,species,missed),this.render(e.text,r,species,missed),r.id);
 },
 normalize(r){
  if(!r.huntWatch||typeof r.huntWatch!=='object'||Array.isArray(r.huntWatch))r.huntWatch={};
  for(const [species,entry] of Object.entries(r.huntWatch)){
   if(!entry||typeof entry!=='object'||!Number.isFinite(Number(entry.missed)))delete r.huntWatch[species];
   else {entry.missed=Math.max(0,Math.floor(Number(entry.missed)||0));entry.lastAttempt=Math.max(0,Math.floor(Number(entry.lastAttempt)||0));entry.notified=!!entry.notified;}
  }
  return r.huntWatch;
 },
 reset(id,species=null){
  const r=reg(id);if(!r)return;
  const record=this.normalize(r);if(species)delete record[species];else r.huntWatch={};
 },
 observed(r,species){return ['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species]||'');},
 selected(r){return Object.entries(effectiveHunt(r.id)).filter(([species,priority])=>
   huntPriority(priority)>0&&this.observed(r,species)&&Number(EXCEL_FAUNA_MODEL.species?.[species]?.resaCibo)>0).map(([species])=>species);},
 step(r,outcome){
  const record=this.normalize(r),selected=this.selected(r),valid=new Set(selected);
  for(const species of Object.keys(record))if(!valid.has(species))delete record[species];
  // Senza lavoro reale non è possibile dedurre nulla sulla disponibilità delle prede.
  const work=Number(outcome?.workByActivity?.caccia)||0;
  if(work<=0.01||!selected.length)return;
  const caught=outcome.huntBySpecies||{};
  for(const species of selected){
   const row=record[species]||(record[species]={missed:0,lastAttempt:0,notified:false});
   const success=Number(caught[species])>1e-9;
   if(success){
    // Racconta solo il recupero dopo un avviso già emesso per questa specie e regione.
    // La cattura e il bottino sono già stati calcolati dal motore.
    const recovery=this.returnRule;
    if(row.notified&&recovery){
     note('cronaca',this.render(recovery.title,r,species,row.missed),this.render(recovery.text,r,species,row.missed),r.id);
    }
    delete record[species];
    continue;
   }
   // Una lunga interruzione non vale come una serie continua di ricerche.
   if(row.lastAttempt&&S.day-row.lastAttempt>14){row.missed=0;row.notified=false;}
   row.missed++;row.lastAttempt=S.day;
   if(row.missed>=this.threshold&&!row.notified&&this.rule){
    row.notified=true;
    this.announce(r,species,row.missed);
   }
  }
 },
 current(){
  const list=[];
  if(!this.rule)return list;
  for(const r of Object.values(S.regions)){
   if(r.pop<=0||!r.civ?.last||r.civ.last.lastAlba!==S.day)continue;
   const work=Number(r.civ.last.workByActivity?.caccia)||0;
   if(work<=0.01)continue;
   const selected=this.selected(r),watch=this.normalize(r);
   for(const species of selected){
    const row=watch[species];
    if(!row?.notified||row.missed<this.threshold||S.day-row.lastAttempt>14)continue;
    const onlyThis=selected.length===1;
    list.push({region:r.id,species,missed:row.missed,severity:onlyThis?'critical':'attention',
     title:this.render(this.rule.title,r,species,row.missed),
     text:this.render(this.rule.text,r,species,row.missed)});
   }
  }
  return list;
 }
};

function communityWarningText(source,context,fallbackTitle,fallbackText){
 const event=S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource===source);if(!event)return {title:fallbackTitle,text:fallbackText};
 const repl=v=>String(v||'').replaceAll('{{regione}}',displayName(context.region)).replaceAll('{{giornate}}',fmt(context.days||0,1)).replaceAll('{{feriti}}',String(context.wounded||0)+(context.wounded===1?' persona ferita':' persone ferite')).replaceAll('{{dettaglio}}',context.detail||'');
 return {title:repl(event.title),text:repl(event.text)};
}
function catalogContextText(source,context={},fallback={title:'',text:''}){
 const event=S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource===source);if(!event)return fallback;
 const render=v=>String(v||'').replaceAll('{{regione}}',context.region?displayName(context.region):'la comunità').replaceAll('{{dettaglio}}',context.detail||'');return {title:render(event.title),text:render(event.text),event};
}
function journeyProvisionNotice(context){const out=catalogContextText('journey.notice.provisions-opened',context,{title:'Provviste aperte per un viaggio',text:context.detail});note('cronaca',out.title,out.text,context.region||null);return out;}
const CommunitySignals={
 camps(){return Object.values(S.regions).filter(r=>r.pop>0);},
 health(){
  const results=[];
  for(const r of this.camps()){
   const c=CivEngine.ensure(r),w=HealthEngine.totals(c);if(!w.count)continue;
   const needed=w.lieve*HealthEngine.config.need.lieve+w.seria*HealthEngine.config.need.seria+w.grave*HealthEngine.config.need.grave;
   const shortage=needed>1e-9&&r.medicinal+1e-9<needed;
   results.push({region:r.id,count:w.count,grave:w.grave,seria:w.seria,shortage,medicinal:r.medicinal,needed});
  }
  return results;
 },
 food(){
  const results=[];
  for(const r of this.camps()){
   const c=CivEngine.ensure(r),need=Math.max(0,CivEngine.ration(c));if(need<=0)continue;
   const food=Math.max(0,Number(r.food)||0);
   const protectedNow=StockEngine.held(r);
   const available=Math.max(0,food-protectedNow),days=available/need;
   const restricted=protectedNow>0&&c.last?.lastAlba===S.day&&!!c.last.stockRestricted;
   const hungry=c.last?.lastAlba===S.day&&!!c.last.rationShortfall;
   if((days<(S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource==='community.signal.food-shortage')?.foodDaysThreshold??
      S.unifiedCatalog?.events?.find(e=>e.id==='la-fame-si-avvicina')?.nativeThreshold??3)&&c.last?.lastAlba===S.day)||hungry)results.push({region:r.id,days,need,available,protectedNow,restricted,hungry,voluntary:!!c.last?.rationVoluntary});
  }
  return results;
 },
 morale(){
  const low=Number(S.morale)<(S.unifiedCatalog?.events?.find(e=>e.id==='morale-fragile')?.nativeThreshold??43);
  const camps=this.camps().filter(r=>r.civ?.last?.lastAlba===S.day);
  const hungry=camps.filter(r=>!!r.civ.last.rationShortfall);
  const deaths=camps.reduce((n,r)=>n+Math.max(0,Number(r.civ.last.hungerDeaths)||0)+Math.max(0,Number(r.civ.last.exposureDeaths)||0),0);
  return {low,hungry:hungry.length,deaths};
 },
 moraleFactors(){
  const rows=[];
  for(const r of this.camps()){
   const c=CivEngine.ensure(r),last=c.last||{};
   const observations=[];
   if(last.lastAlba===S.day){
    if(last.rationShortfall)observations.push('razioni ricevute inferiori a quelle stabilite');else if(last.rationVoluntary)observations.push('razionamento volontario');
    if(Number(last.housingCoverage)<.5)observations.push('ripari insufficienti');
    else if(Number(last.housingCoverage)<1)observations.push('ripari parziali');
    const deaths=(Number(last.hungerDeaths)||0)+(Number(last.exposureDeaths)||0);
    if(deaths>0)observations.push(`${deaths} ${deaths===1?'perdita':'perdite'} legate alla fame o all’esposizione nell’ultima alba`);
   }
   const need=CivEngine.ration(c),accessible=need>0?StockEngine.free(r):null;
   if(need>0&&accessible/need<3&&!observations.some(x=>x.includes('razioni')))observations.push('scorte alimentari ordinarie limitate');
   rows.push({region:r.id,morale:Number(c.morale)||0,observations});
  }
  return rows;
 },
 moraleFactorsHtml(){
  const rows=this.moraleFactors();
  if(!rows.length)return '';
  return `<div class="region-block"><h3>Condizioni che influenzano lo spirito del popolo</h3><p class="option-desc">Razioni, disponibilità delle scorte, ripari e perdite contribuiscono al Morale. Questi sono fatti attuali registrati, non un elenco inventato di contestazioni.</p>${rows.map(r=>`<div class="region-data"><span>${esc(displayName(r.region))}</span><strong>${esc(r.observations.join(' · ')||'Nessuna criticità materiale recente evidenziata')}</strong></div>`).join('')}<p class="option-desc">Il Morale risponde gradualmente alle condizioni di vita e può risentire anche di avvenimenti precedenti; l’assenza di problemi nell’ultima alba non significa che sia già tornato alto.</p></div>`;
 },
 expedition(){
  return (S.expeditions||[]).map(e=>{
   const survivors=Math.max(0,Number(e.survivors??e.crew)||0);
   const need=survivors*DAILY_RATION*Math.max(1,remainingExpeditionDays(e));
   return {expedition:e,injured:Math.max(0,Number(e.injured)||0),hunger:Math.max(0,Number(e.hungerDays)||0),lowFood:need>0&&e.food/need<((S.unifiedCatalog?.events?.find(e=>e.id==='spedizione-richiede-attenzione')?.nativeThreshold??85)/100)};
  }).filter(x=>x.injured||x.hunger||x.lowFood);
 },
 current(){
  const items=[];
  for(const f of this.food()){
   const region=displayName(f.region);
   const critical=f.hungry;
   const explanation=f.restricted?
    `A ${region} il cibo ordinario non copre la razione scelta e una parte del magazzino resta protetta. Puoi autorizzare un prelievo senza annullare la politica.`:
    `A ${region} le provviste utilizzabili coprono circa ${fmt(f.days,1)} albe al fabbisogno attuale, senza nuova produzione. Il cibo conservato in altri campi non arriva da solo.`;
   const source=f.restricted?'community.warning.reserves-block-rations':'community.signal.food-shortage',rendered=communityWarningText(source,{region:f.region,days:f.days,detail:f.hungry?'Nell’ultima alba le razioni sono già risultate insufficienti.':'Senza nuova produzione, il margine alimentare continua a ridursi.'},f.restricted?'Razioni ostacolate dalle riserve':f.hungry?'Razioni inferiori alla scelta del popolo':'Provviste ordinarie limitate',explanation);
   items.push({kind:'food',region:f.region,severity:critical?'critical':'attention',title:rendered.title,text:rendered.text,triggerSource:source});
  }
  for(const h of this.health()){
   const region=displayName(h.region),parts=[`${h.count} ${h.count===1?'persona ferita':'persone ferite'}`];
   if(h.grave)parts.push(`${h.grave} ${h.grave===1?'grave':'gravi'}`);
   const explanation=h.shortage?
    `A ${region}: ${parts.join(', ')}. Con le scorte attuali le piante medicinali non bastano per un trattamento completo. La guarigione naturale resta possibile.`:
    `A ${region}: ${parts.join(', ')}. È in vigore la politica «Cure per tutti»; l'assistenza dipende dalle scorte medicinali locali.`;
   const rendered=h.shortage?communityWarningText('community.warning.insufficient-remedies',{region:h.region,wounded:h.count,detail:h.grave?`${h.grave} ${h.grave===1?'ferito grave richiede':'feriti gravi richiedono'} particolare attenzione.`:'La guarigione naturale resta possibile, ma le cure complete non sono garantite.'},'Rimedi insufficienti per i feriti',explanation):{title:'Persone in convalescenza',text:explanation};
   items.push({kind:'population',region:h.region,severity:h.grave||h.shortage?'critical':'attention',title:rendered.title,text:rendered.text,triggerSource:h.shortage?'community.warning.insufficient-remedies':null});
  }
  const m=this.morale();
  if(m.low){
   const seen=[m.hungry?'razioni insufficienti nell’ultima alba':'',m.deaths?'perdite legate alla fame o all’esposizione':''].filter(Boolean);
   const detail=`${moraleText().toLowerCase()}${seen.length?'. Fra le condizioni registrate: '+seen.join(' e '):''}`,rendered=catalogContextText('community.warning.fragile-morale',{detail},{title:'Lo spirito della comunità è fragile',text:`La comunità appare ${detail}. Il Morale dipende anche dalle condizioni materiali; questo non equivale a una controversia sociale o a una ribellione.`});items.push({kind:'morale',severity:S.morale<30?'critical':'attention',title:rendered.title,text:rendered.text,triggerSource:'community.warning.fragile-morale'});
  }
  for(const x of this.expedition()){
   const messages=[x.injured?`${x.injured} ${x.injured===1?'ferito':'feriti'}`:'',x.hunger?'privazioni alimentari':'',x.lowFood?'provviste scarse rispetto al viaggio previsto':''].filter(Boolean);
   items.push({kind:'expeditions',severity:x.hunger||x.lowFood?'critical':'attention',title:S.unifiedCatalog?.events?.find(e=>e.triggerSource==='expedition.signal.attention')?.title||'Una spedizione richiede attenzione',text:(S.unifiedCatalog?.events?.find(e=>e.triggerSource==='expedition.signal.attention')?.text||`Il gruppo diretto a {{regione}} segnala: {{dettaglio}}.`).replaceAll('{{regione}}',displayName(x.expedition.region)).replaceAll('{{dettaglio}}',messages.join(', '))});
  }
  for(const h of HuntingWatch.current())items.push({kind:'hunting',severity:h.severity,title:h.title,text:h.text,region:h.region});
  const seasonal=SeasonalPlanning.signal();if(seasonal)items.push(seasonal);
  return items.filter(item=>{
   // Nessun duplicato: il segnale nativo è l'unica origine dell'avviso.
   const source=item.triggerSource||item.kind==='food'&&['Provviste ordinarie limitate','Razioni inferiori alla scelta del popolo'].includes(item.title)?'community.signal.food-shortage':
    item.title==='Rimedi insufficienti per i feriti'?'community.signal.health-shortage':
    item.title==='Lo spirito della comunità è fragile'?'community.signal.morale-fragile':null;
   if(!source)return true;
   const event=S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource===source);
   if(!event)return true; // cataloghi precedenti: comportamento nativo invariato
   return EventLab.communityGate(event,item.region||'global');
  }).map(item=>UnifiedEvents.bulletin(item,NativeSlots.bulletin(item)));
 },
 summary(kind){return this.current().filter(x=>x.kind===kind);},
 byCategory(kind){return this.current().filter(x=>x.kind===kind).map(x=>this.signalBox(x)).join('');},
 signalBox(x){return `<div class="mc-signal ${x.severity==='critical'?'critical':''}"><strong>${esc(x.title)}</strong>${esc(x.text)}</div>`;},
 header(id,message,alert=false){const el=$(id);el.hidden=!message;el.textContent=message||'';el.parentElement?.parentElement?.classList.toggle('exp-attention',!!message&&alert);}
};

function renderHeader(){const count=populations(),food=foodTotal(),prev=S.lastGlobalPop||count;$('timeLabel').textContent=S.settings.technical?`Anno ${year()} · Giorno ${S.day}`:`${((S.day-1)%30)+1}ª alba · ${Math.floor((S.day-1)/30)+1}ª luna · ${seasonNames[season()]}`;$('populationLabel').textContent=`${populationInt(count)} persone`;$('popTrend').textContent=count>prev+.1?'↗':count<prev-.1?'↘':'→';const overview=foodAvailabilitySummary();
 const materials=Object.values(S.regions).reduce((o,r)=>{const total=Math.max(0,Number(r.material)||0),animal=Math.min(total,Math.max(0,Number(r.animalMaterial)||0)),fibers=Math.max(0,Number(r.fibers)||0);o.total+=total;o.animal+=animal;o.fibers+=fibers;o.clay+=Math.max(0,Number(r.clay)||0);o.stone+=Math.max(0,Number(r.stone)||0);return o;},{total:0,animal:0,fibers:0,clay:0,stone:0});
 $('materialsTotalLabel').textContent=fmt(materials.total,1)+' totali';
 const clayVisible=materials.clay>1e-8||Object.values(S.regions).some(r=>r.pop>0&&ClayEngine.known(r,EXCEL_REGION_MODEL.regions[r.id]));$('materialsBreakdownLabel').textContent='Animali '+fmt(materials.animal,1)+' · Comuni '+fmt(materials.total-materials.animal,1)+' · Fibre '+fmt(materials.fibers,1)+(clayVisible?' · Argilla '+fmt(materials.clay,1):'')+((materials.stone>1e-8||Object.values(S.regions).some(r=>r.pop>0&&StoneEngine.known(r,EXCEL_REGION_MODEL.regions[r.id])))?' · Pietra '+fmt(materials.stone,1):'');
 $('foodLabel').textContent=`${fmt(overview.total,1)} Cibo`;
 $('foodAutonomy').textContent=`${innerWidth<=690?'≈ ':'Autonomia ≈ '}${overview.autonomy===null?'—':fmt(overview.autonomy,1)+' albe'}`;
 $('foodBtn').title=`Scorte complessive: ${fmt(overview.total,2)} Cibo, incluse eventuali riserve protette e depositi non abitati. Autonomia stimata: ${overview.autonomy===null?'non calcolabile':fmt(overview.autonomy,1)+' albe'} dalle sole provviste prelevabili nei campi abitati, senza futura produzione né deterioramento. I campi non condividono automaticamente il cibo.`;
 $('foodBtn').setAttribute('aria-label',$('foodBtn').title);
 const foodWarning=overview.atRisk>0||foodMood().includes('riserve protette');
 $('foodTrend').textContent=foodWarning?'⚠':'→';
 $('foodBtn').classList.toggle('exp-attention',foodWarning);$('moraleLabel').textContent=S.settings.technical?`${fmt(S.morale,1)} / 100`:moraleText();$('moraleTrend').textContent=S.morale<35?'↘':S.morale>60?'↗':'→';const expCount=S.expeditions.length,expProblem=S.expeditions.some(e=>e.food<=e.survivors*DAILY_RATION*2||e.injured>0),expDecision=S.pending?.kind==='expedition';$('expeditionsLabel').textContent=expCount?`${expCount} ${expCount===1?'in corso':'in corso'}`:'Nessuna in corso';$('expeditionsTrend').textContent=expDecision?'!':expProblem?'⚠':'→';$('expeditionsBtn').classList.toggle('exp-attention',expProblem&&!expDecision);$('expeditionsBtn').classList.toggle('exp-danger',!!expDecision);const health=CommunitySignals.health(),hurt=health.reduce((n,x)=>n+x.count,0),grave=health.reduce((n,x)=>n+x.grave,0),needsCare=health.some(x=>x.shortage);
 const foodIssues=CommunitySignals.food(),moreFood=foodIssues.some(x=>x.restricted||x.hungry||x.days<1);
 const mood=CommunitySignals.morale(),trips=CommunitySignals.expedition();
 const headerLabel=(id,msg)=>{const el=$(id);el.hidden=!msg;el.textContent=msg||'';};
 headerLabel('populationAttention',hurt?`${hurt} ${hurt===1?'ferito':'feriti'}${grave?' · '+grave+' gravi':''}${needsCare?' · cure scarse':''}`:'');
 $('populationBtn').classList.toggle('exp-attention',hurt>0);
 $('populationBtn').classList.toggle('exp-danger',grave>0||needsCare);
 $('populationBtn').title=hurt?`${hurt} persone ferite nei campi${grave?', di cui '+grave+' gravi':''}. ${needsCare?'In alcuni campi i medicinali non bastano.':'Apri per conoscere condizioni e cure.'}`:'Popolazione e condizioni degli abitanti';
 headerLabel('foodAttention',foodIssues.length?`${foodIssues.length} ${foodIssues.length===1?'campo da seguire':'campi da seguire'}`:'');
 $('foodBtn').classList.toggle('exp-danger',moreFood);
 headerLabel('moraleAttention',mood.low?'Morale fragile':'');
 $('moraleBtn').classList.toggle('exp-attention',mood.low);
 $('moraleBtn').title=mood.low?'Lo spirito del gruppo è fragile. Apri per conoscere le condizioni registrate.':'Morale e condizioni della comunità';
 headerLabel('expeditionsAttention',trips.length?`${trips.length} ${trips.length===1?'gruppo da seguire':'gruppi da seguire'}`:'');
 $('expeditionsBtn').classList.toggle('exp-attention',trips.length>0&&!expDecision);
 $('seasonLabel').textContent=seasonNames[season()];$('seasonDesc').textContent=SeasonalPlanning.headline();$('seasonDesc').title=SeasonalPlanning.recollection();$('dayBtn').textContent=S.settings.technical?'+ 1 giorno':'+ 1 alba';$('weekBtn').textContent=S.settings.technical?'+ 7 giorni':'+ 7 albe';$('dayCounter').textContent=S.settings.technical?`Giorno ${daySeason()} di 90`:`${daySeason()}ª alba della stagione`;$('progressPct').textContent=`${Math.floor(daySeason()/90*100)}%`;$('progressFill').style.width=`${daySeason()/90*100}%`}
/* v1.45 — Guida completa alle direttive: tutte le selezioni agiscono
   sulle vere configurazioni del motore. Le specie di caccia rimangono limitate
   a quelle identificate dalla comunità e gli strumenti sono locali al campo.
   Nessun automatismo cambia le priorità e nessuna alba fittizia viene creata. */
const WorkTutorial={
 state(){
  if(!S.tutorials||typeof S.tutorials!=='object')S.tutorials={};
  if(!S.tutorials.work)S.tutorials.work={seen:false,completed:false,lastDay:null};
  return S.tutorials.work;
 },
 start(){
  if(S.pending){modalEvent();return;}
  this.state().seen=true;save();this.show(1);
 },
 // La stessa selezione globale disponibile in Direttive > Specie cacciabili.
 knownHuntable(){
  const species=new Set();
  for(const d of REGION_DEFS){
   const r=reg(d.id);
   if(r&&r.known>=2)for(const name of faunaVisibile(d,r))species.add(name);
  }
  return [...species].sort((a,b)=>a.localeCompare(b,'it'));
 },
 select(kind,key,value,regionId=null){
  const n=Math.max(0,Math.min(4,Math.floor(Number(value)||0)));
  if(kind==='activity'){
   if(!allowedActions().includes(key))return;
   S.priorities[key]=n;renderPriorities();
  }else if(kind==='harvest'){
   if(!Object.hasOwn(S.harvest,key))return;
   S.harvest[key]=n;
  }else if(kind==='hunt'){
   if(!this.knownHuntable().includes(key))return;
   S.hunt[key]=huntPriority(n);
  }else if(kind==='extraction'){
   if(!S.unlocked?.estrazione||!['materiali','sale'].includes(key))return;
   if(key==='sale'&&!Object.values(S.regions).some(r=>r.pop>0&&r.ecology?.deposits?.sale?.scoperto))return;
   S.extraction[key]=huntPriority(n);
  }else if(kind==='equipment'){
   // Le priorità delle attrezzature sono proprie di ciascun campo.
   if(!regionId||!setCraftPriority(regionId,'equipment',key,n))return;
  }else return;
  save();
 },
 options(current){return [0,1,2,3,4].map(n=>`<option value="${n}" ${Number(current)===n?'selected':''}>${n||'—'}</option>`).join('');},
 row(kind,key,name,current,regionId=null){
  const region=regionId?` data-tutorial-region="${esc(regionId)}"`:'';
  const uid=`work-guide-${kind}-${regionId||'global'}-${key}`;
  return `<div class="work-guide-row"><label for="${esc(uid)}">${esc(name)}</label><select class="modal-select" id="${esc(uid)}" data-tutorial-kind="${kind}" data-tutorial-key="${esc(key)}"${region} aria-label="Priorità ${esc(name)}">${this.options(current)}</select></div>`;
 },
 rows(kind){
  let data=[];
  if(kind==='activity')data=allowedActions().map(k=>[k,ACTIVITIES[k]?.[0]||k,Number(S.priorities[k])||0]);
  if(kind==='harvest')data=['commestibile','foraggio','legname','medicinali'].map(k=>[k,GOODS[k]||k,Number(S.harvest[k])||0]);
  if(kind==='hunt')data=this.knownHuntable().map(k=>[k,k,huntPriority(S.hunt[k])]);
  if(kind==='extraction'&&S.unlocked?.estrazione){data=[['materiali','Materiali comuni',huntPriority(S.extraction.materiali)]];if(Object.values(S.regions).some(r=>r.pop>0&&r.ecology?.deposits?.sale?.scoperto))data.push(['sale','Sale naturale',huntPriority(S.extraction.sale)]);}
  if(!data.length){
   const empty=kind==='hunt'?'Non sono ancora state identificate specie cacciabili. La comunità potrà stabilire le preferenze quando avrà riconosciuto degli animali nel territorio.':'Questa attività non è disponibile alla comunità.';
   return `<div class="work-guide-grid"><p class="option-desc">${empty}</p></div>`;
  }
  return `<div class="work-guide-grid">${data.map(([key,name,current])=>this.row(kind,key,name,current)).join('')}</div>`;
 },
 craftRows(){
  if(!S.unlocked?.artigianato)return '<div class="work-guide-grid"><p class="option-desc">L’artigianato non è ancora disponibile.</p></div>';
  const keys=availableCraftCategories();
  const camps=Object.values(S.regions).filter(r=>r.pop>0);
  if(!keys.length||!camps.length)return '<div class="work-guide-grid"><p class="option-desc">Non ci sono ancora attrezzature conosciute da produrre in un campo abitato.</p></div>';
  return camps.map(r=>{
   const c=CivEngine.ensure(r);
   const title=`<div class="work-guide-camp"><strong>Campo: ${esc(displayName(r.id))}</strong></div>`;
   return `<div class="work-guide-grid">${title}${keys.map(k=>this.row('equipment',k,CRAFT_NAMES[k]||k,Number(c.equipmentConfig[k]?.priority)||0,r.id)).join('')}</div>`;
  }).join('');
 },
 results(){
  const inhabited=Object.values(S.regions).filter(r=>r.pop>0&&r.civ?.last?.lastAlba===S.day);
  const activities=['raccolta','caccia','artigianato','estrazione','pesca','coltivazione','allevamento'];
  const worked=activities.filter(k=>inhabited.some(r=>(Number(r.civ.last.workByActivity?.[k])||0)>.001)).map(k=>ACTIVITIES[k]?.[0]||k);
  const gather=Object.fromEntries(['commestibile','foraggio','legname','medicinali'].map(k=>[k,inhabited.reduce((sum,r)=>sum+(Number(r.civ.last.harvestByType?.[k])||0),0)]));
  const hunt=inhabited.reduce((sum,r)=>sum+(Number(r.civ.last.huntFood)||0),0);
  const extra=inhabited.reduce((sum,r)=>sum+(Number(r.civ.last.extracted)||0),0);
  const tools=inhabited.reduce((sum,r)=>sum+(Number(r.civ.last.toolProduction)||0),0);
  const species={};const produced={};
  for(const r of inhabited){
   for(const [name,n] of Object.entries(r.civ.last.huntBySpecies||{}))if(Number(n)>0)species[name]=(species[name]||0)+Number(n);
   for(const [key,n] of Object.entries(r.civ.last.equipment?.equipmentProduction||{}))if(Number(n)>0)produced[key]=(produced[key]||0)+Number(n);
  }
  const summary=`<p>Nei campi, quest'alba si è lavorato a: <strong>${worked.length?esc(worked.join(', ')):'nessuna attività produttiva'}</strong>.</p>`;
  const rows=['commestibile','legname','foraggio','medicinali'].map(k=>`<div class="work-guide-result"><span>${esc(GOODS[k]||k)} · raccolta</span><strong>${fmt(gather[k],2)}</strong></div>`).join('');
  const hunters=Object.entries(species).sort((a,b)=>a[0].localeCompare(b[0],'it')).map(([name,n])=>`<div class="work-guide-result"><span>${esc(name)} · esemplari cacciati</span><strong>${fmt(n,2)}</strong></div>`).join('');
  const equipment=Object.entries(produced).map(([key,n])=>`<div class="work-guide-result"><span>Attrezzature per ${esc(CRAFT_NAMES[key]||key)}</span><strong>${fmt(n,2)}</strong></div>`).join('');
  return `${summary}<div class="work-guide-grid">${rows}<div class="work-guide-result"><span>Cibo procurato con la caccia</span><strong>${fmt(hunt,2)}</strong></div>${hunters||'<p class="work-guide-small">Nessuna specie abbattuta durante quest’alba.</p>'}<div class="work-guide-result"><span>Materiali comuni estratti</span><strong>${fmt(extra,2)}</strong></div><div class="work-guide-result"><span>Attrezzature prodotte</span><strong>${fmt(tools,2)}</strong></div>${equipment||'<p class="work-guide-small">Nessuna nuova attrezzatura completata durante quest’alba.</p>'}</div><div class="work-guide-hint">Questi sono i risultati della <strong>vera alba appena trascorsa</strong>, non una previsione. La produzione dipende anche dalle persone presenti, dalle risorse della regione, dalla stagione e dalle abilità. Una priorità alta non garantisce un raccolto, una preda o un'attrezzatura completata.</div>`;
 },
 show(step){
  if(S.pending){modalEvent();return;}
  pause();ui.workTutorialStep=step;
  const title='I primi incarichi comuni';
  let body='';
  if(step===1)body=`<div class="work-guide-progress">PASSO 1 DI 6 · GLI INCARICHI</div><p>Le mani sono poche e ogni attività domanda tempo. La comunità segue le direttive che tu stabilisci: nessun lavoro riceverà maggiore precedenza soltanto perché il cibo comincia a scarseggiare.</p><p><strong>1</strong> significa precedenza massima, <strong>4</strong> minima. Due attività possono avere la stessa priorità; il segno <strong>—</strong> esclude del tutto l'incarico.</p>${this.rows('activity')}<div class="work-guide-hint">Le precedenze <strong>distribuiscono</strong> il lavoro: non significano «finire tutta la Raccolta prima di cominciare la Caccia». Per esempio, una priorità 1 pesa il doppio di una priorità 2, quando entrambe le attività sono fattibili.</div><p class="option-desc">Puoi provare a cambiarle oppure lasciarle come sono. Sono le direttive reali della partita, modificabili anche più avanti.</p><div class="modal-actions"><button class="btn-outline" data-work-tutorial="exit">Più tardi</button><button class="btn-main" data-work-tutorial="2">Le risorse della Raccolta →</button></div>`;
  else if(step===2)body=`<div class="work-guide-progress">PASSO 2 DI 6 · COSA RACCOGLIERE</div><p>Non basta decidere quante forze dedicare alla Raccolta. Anche chi si avventura fra gli alberi e nei prati ha bisogno di sapere che cosa cercare per prima cosa.</p>${this.rows('harvest')}<div class="work-guide-hint">Queste precedenze dividono la capacità <strong>all'interno della Raccolta</strong>. Se Commestibile ha priorità 1 e Legname 2, entrambi possono essere raccolti. Se una risorsa è esaurita, il lavoro può rivolgersi alle altre risorse autorizzate. Le tue direttive vengono sempre rispettate, anche nei momenti di difficoltà. Se le scorte alimentari diminuiscono, sarai tu a decidere se dedicare più attenzione alla ricerca di cibo.</div><p class="option-desc">Le scelte sono le stesse del pannello «Risorse da raccogliere». Le direttive locali dei campi restano valide come eccezioni.</p><div class="modal-actions"><button class="btn-outline" data-work-tutorial="1">← Torna indietro</button><button class="btn-main" data-work-tutorial="3">Le specie da cacciare →</button></div>`;
  else if(step===3)body=`<div class="work-guide-progress">PASSO 3 DI 6 · SPECIE CACCIABILI</div><p>Puoi scegliere quali <strong>specie riconosciute</strong> devono ricevere maggiore attenzione durante la Caccia. Le preferenze non garantiscono abbattimenti: contano anche la presenza reale degli animali, la loro accessibilità e la conoscenza che ne ha la comunità.</p>${this.rows('hunt')}<div class="work-guide-hint"><strong>1</strong> significa la preferenza più alta, <strong>4</strong> la più bassa e <strong>—</strong> vieta la caccia a quella specie. Le preferenze riguardano specie riconosciute in passato, non un censimento degli animali presenti oggi. Le specie non ancora identificate non compaiono nell'elenco.</div><p class="option-desc">Queste sono le priorità generali di «Specie cacciabili». Le eccezioni di una regione continuano a prevalere.</p><div class="modal-actions"><button class="btn-outline" data-work-tutorial="2">← Torna indietro</button><button class="btn-main" data-work-tutorial="4">Materiali da estrarre →</button></div>`;
  else if(step===4)body=`<div class="work-guide-progress">PASSO 4 DI 6 · MATERIALI DA ESTRARRE</div><p>La comunità può dedicare una parte del lavoro all'Estrazione. Al momento sa produrre soltanto <strong>Materiali comuni</strong>, registrati come un'unica risorsa.</p>${this.rows('extraction')}<div class="work-guide-hint">La priorità dei materiali stabilisce se l'estrazione è consentita (<strong>1–4</strong>) oppure esclusa (<strong>—</strong>). Rame, Stagno e Ferro non sono ancora estraibili: diventeranno disponibili solo quando esisteranno le relative conoscenze e meccaniche.</div><p class="option-desc">È la stessa direttiva del pannello «Materiali da estrarre». La quantità effettiva dipende dal lavoro, dagli strumenti e dal territorio; cambiare una priorità non crea materiali.</p><div class="modal-actions"><button class="btn-outline" data-work-tutorial="3">← Torna indietro</button><button class="btn-main" data-work-tutorial="5">Produzione attrezzature →</button></div>`;
  else if(step===5)body=`<div class="work-guide-progress">PASSO 5 DI 6 · PRODUZIONE ATTREZZATURE</div><p>Con il lavoro dedicato all'Artigianato, gli abitanti possono fabbricare <strong>attrezzature per le attività conosciute</strong>, purché dispongano di materiali, legname e capacità lavorativa.</p>${this.craftRows()}<div class="work-guide-hint">Le priorità qui indicano <strong>quali attrezzature produrre</strong>, non quante persone assegnare all'Artigianato: quello dipende dalla direttiva generale del primo passo. <strong>1–4</strong> regolano la preferenza; <strong>—</strong> esclude quella produzione.</div><p class="option-desc">Le configurazioni sono <strong>specifiche di ciascun campo</strong>, come in «Produzione attrezzature». Le attrezzature non devono necessariamente essere completate in un'alba e consumano risorse realmente presenti.</p><div class="modal-actions"><button class="btn-outline" data-work-tutorial="4">← Torna indietro</button><button class="btn-main" data-work-tutorial="6">Osserviamo il lavoro →</button></div>`;
  else if(step===6)body=`<div class="work-guide-progress">PASSO 6 DI 6 · IL PASSARE DI UN'ALBA</div><p>Le direttive sono stabilite, ma sono soltanto una scelta di precedenza. Saranno gli abitanti, i territori e la stagione a determinare che cosa si riuscirà davvero a ottenere.</p><p>Puoi ora lasciare trascorrere <strong>un'alba reale</strong> e vedere che cosa è stato raccolto, cacciato, estratto e prodotto, oppure terminare la guida senza far avanzare il tempo.</p><div class="work-guide-hint">Se non hai dato precedenza a un'attività, non sarà il motore a cambiare la tua volontà per proteggere la comunità. Potrai sempre modificare tu le direttive, in qualsiasi momento.</div><div class="modal-actions"><button class="btn-outline" data-work-tutorial="5">← Torna indietro</button><button class="btn-outline" data-work-tutorial="finish">Concludi senza avanzare</button><button class="btn-main" data-work-tutorial="observe">Fai trascorrere un'alba</button></div>`;
  else body=`<div class="work-guide-progress">PASSO 6 DI 6 · CIÒ CHE È ACCADUTO</div>${this.results()}<p>Da ora potrai rivedere tutte queste scelte nel pannello <strong>Direttive</strong> e consultare «Il lavoro del campo» per capire che cosa è successo davvero.</p><div class="modal-actions"><button class="btn-main" data-work-tutorial="finish">Concludi la guida</button></div>`;
  if(step===1)body=body.replace(/(<p>)([^<>]+)(<\/p>)/,(full,start,plain,end)=>start+esc(NativeSlots.apply('tutorial-lavoro/intro',plain))+end);
  openModal(modalShell('LE PRIME LUNE · GUIDA ALLE DIRETTIVE',NativeSlots.apply('tutorial-lavoro/title',title),body),'tutorial');
  $('closeModal').hidden=false;
 },
 observe(){
  if(S.pending)return;
  const before=S.day;
  ui.modal=null;$('overlay').hidden=true;
  advance(1);
  if(S.day>before&&!S.pending&&!S.expeditionReports?.length)this.show(7);
  else announce('L’alba è trascorsa. Potrai consultare il lavoro del campo una volta chiuso l’evento in corso.');
 },
 finish(){
  const state=this.state();state.seen=true;state.completed=true;state.lastDay=S.day;
  save();closeModal();announce('La guida è conclusa. Le direttive restano quelle scelte da te.');
 },
 exit(){this.state().seen=true;save();closeModal();}
};
function showPolicies(guided=false){
 ui.policiesGuided=!!guided;
 const choices=POLICY.filter(([id])=>StockEngine.known(id)).map(([id,label])=>
  `<button class="policy ${S.policy===id?'on':''}" data-policy="${esc(id)}" aria-pressed="${S.policy===id}"><span class="radio-mark"></span><span><strong>${esc(label)}</strong><small style="display:block;font-size:11px;line-height:1.5;margin-top:4px">${esc(StockEngine.ruleText(id))}</small></span></button>`).join('');
 const stockNote=POLICY.every(([id])=>StockEngine.known(id))?
  'Tutte le politiche delle scorte sono note. Puoi sceglierne una diversa quando vuoi: il cambiamento entra in vigore dalla prossima alba.':
  'Per ora è disponibile il consumo ordinario. Il tutorial «La fame alle nostre spalle» mostrerà e renderà disponibili tutte le forme di conservazione.';
 const stockRows=Object.values(S.regions).filter(r=>r.pop>0).map(r=>{
  const policy=effectivePolicy(r.id),local=localOverrides(r.id)?.policy!==null&&localOverrides(r.id)?.policy!==undefined;
  return `<div class="region-data"><span>${esc(displayName(r.id))}${local?' · scelta locale':''}</span><strong>${esc(StockEngine.label(policy))}</strong></div>`;
 }).join('');
 const careRows=Object.values(S.regions).filter(r=>r.pop>0).map(r=>{
  const c=CivEngine.ensure(r),w=HealthEngine.totals(c),last=c.lastHealth||{};
  return `<div class="region-block"><h4>${esc(displayName(r.id))}</h4>
   <div class="region-data"><span>Persone ferite</span><strong>${w.count} · ${w.lieve} lievi, ${w.seria} serie, ${w.grave} gravi</strong></div>
   <div class="region-data"><span>Piante medicinali custodite</span><strong>${fmt(r.medicinal,2)} unità</strong></div>
   <div class="region-data"><span>Uso ordinario nell'ultima alba</span><strong>${fmt(last.routine||0,3)} unità</strong></div>
   <div class="region-data"><span>Usate per le ferite nell'ultima alba</span><strong>${fmt(last.treatment||0,3)} unità</strong></div>
   ${w.count&&r.medicinal<=0?'<div class="notice">Le scorte di piante medicinali sono esaurite. La guarigione prosegue naturalmente, ma senza il sostegno dei rimedi.</div>':''}
  </div>`;
 }).join('');
 const rationChoices=RationPolicy.modes.map(([id,label,factor,desc])=>
  `<button class="policy ${RationPolicy.current()===id?'on':''}" data-ration="${esc(id)}" aria-pressed="${RationPolicy.current()===id}"><span class="radio-mark"></span><span><strong>${esc(label)}</strong><small style="display:block;font-size:11px;line-height:1.5;margin-top:4px">${esc(desc)}${S.settings.technical?` · ${fmt(factor*100,0)}% del fabbisogno`:''}</small></span></button>`).join('');
 const body=`<div class="policy-hub">
 ${guided?`<div class="notice"><strong>GUIDA · POLITICHE DELLA COMUNITÀ</strong><p>1. Scegli la conservazione delle scorte. Solo una politica generale è attiva per volta, ma puoi cambiarla in seguito: le altre non si perdono.</p><p>2. Le riserve crescono con il surplus realmente risparmiato, non bloccano il magazzino iniziale. La riserva stagionale può essere usata se necessario; quella invernale solo nei freddi; quella d'emergenza solo se autorizzi un prelievo. Tutte deperiscono.</p><p>3. Scegli quanto il popolo cerca di mangiare. Le razioni più ridotte permettono di risparmiare cibo, ma un sacrificio prolungato compromette salute e lavoro.</p><p>4. Scorri fino alle Cure: scoprirai come vengono assistiti i feriti e come si usano le piante medicinali. La politica «Cure per tutti» è già operativa.</p><p>5. Le regole su chi riceve prima le razioni quando manca il cibo sono distinte dalle riserve: saranno affrontate in un'altra scelta culturale.</p><button class="btn-outline" id="policyGuideCareJump" type="button">Vai alla politica delle cure ↓</button></div>`:''}
 <p>Qui sono raccolte le consuetudini che regolano l'uso delle risorse e l'assistenza alla comunità. Non cambiano le priorità dei lavori che hai stabilito. ${!guided?`<button class="btn-outline" id="policyGuideReplay" type="button" style="margin-top:8px">Rivedi la guida alle politiche</button>`:''}</p>
 <section class="policy-section" id="policyStockSection"><h3>Conservazione delle scorte</h3>
 <p>Le regole valgono in tutti i campi, salvo una scelta locale. Si accantona soltanto il cibo risparmiato nel corso delle albe: il magazzino non viene bloccato per intero. La riserva stagionale (fino a 15 albe) si usa se il cibo ordinario non basta; quella invernale (fino a 45) soltanto durante l’inverno; quella d’emergenza (fino a 30) si apre su tua autorizzazione. Ogni riserva deperisce realmente.</p>
 <div class="policy-list">${choices}</div><p class="option-desc">${esc(stockNote)}</p>
 ${stockRows?`<details class="report-disclosure"><summary>Politiche applicate nei campi</summary><div class="report-disclosure-body">${stockRows}</div></details>`:''}
 </section>
 <section class="policy-section" id="policyWoodAllocation"><h3>Destinazione della legna</h3>
 <p>Le direttive sono persistenti. Le attività produttive rispettano le priorità lavorative.</p>
 <label for="woodGeneral">Priorità generale</label>
 <select class="modal-select" id="woodGeneral">
 ${[['domestic','Necessità domestiche'],['balanced','Distribuzione equilibrata'],['production','Attività produttive']].map(([v,l])=>'<option value="'+v+'" '+(WoodAllocationEngine.settings().general===v?'selected':'')+'>'+l+'</option>').join('')}
 </select>
 <label for="woodDomestic">Priorità domestica</label>
 <select class="modal-select" id="woodDomestic">
 ${[['cooking','Cottura'],['balanced','Equilibrio'],['heating','Riscaldamento']].map(([v,l])=>'<option value="'+v+'" '+(WoodAllocationEngine.settings().domestic===v?'selected':'')+'>'+l+'</option>').join('')}
 </select>
 <button class="btn-main" id="saveWoodAllocation" type="button">Applica direttive sulla legna</button>
 </section>
 <section class="policy-section" id="policyFoodPreservation"><h3>Conservazione delle eccedenze</h3>
 <p>Scegli la tecnica abituale per ciascun alimento. Solo le pratiche conosciute sono disponibili; la comunità le applica alle eccedenze, senza sottrarre lavoratori.</p>
 ${[['vegetal','Vegetali'],['meat','Carne'],['fish','Pesce'],['milkDairy','Latte e derivati'],['seedsGrains','Semi e cereali']].map(([cat,label])=>{
 const methods=['fresh',...(FoodLotEngine.methodAllowed[cat]||[]).filter(m=>FoodLotEngine.methodKnown(m))];
 return `<label for="preserve-${cat}">${label}</label><select class="modal-select" id="preserve-${cat}">
 ${methods.map(m=>`<option value="${m}" ${(S.settings?.foodPreservation?.[cat]||'fresh')===m?'selected':''}>${m==='fresh'?'Nessun trattamento':FoodLotEngine.methods[m].label}</option>`).join('')}</select>`;
 }).join('')}
 <button class="btn-main" id="saveFoodPreservation" type="button">Applica direttive di conservazione</button>
 </section>
 ${S.seedPolicyUnlocked?` <section class="policy-section" id="policySeedReserveSection"><h3>Conservazione delle sementi</h3>
 <p>Stabilisci quale percentuale dei semi freschi identificati viene protetta dall'alimentazione ordinaria, in ogni regione e separatamente per specie. Le sementi continuano a deperire e possono essere consumate dalla semina.</p>
 <label for="policySeedPercent">Quota riservata alla semina</label>
 <select class="modal-select" id="policySeedPercent">
 ${[0,10,25,50,75,90].map(v=>`<option value="${v}" ${SeedReservePolicy.settings().percent===v?'selected':''}>${v}% dei semi disponibili</option>`).join('')}
 ${![0,10,25,50,75,90].includes(SeedReservePolicy.settings().percent)?`<option selected value="${SeedReservePolicy.settings().percent}">${fmt(SeedReservePolicy.settings().percent,1)}% (personalizzata)</option>`:''}
 </select>
 <label for="policySeedCustom">Oppure imposta una percentuale personalizzata (0–100)</label>
 <input id="policySeedCustom" class="modal-input" type="number" min="0" max="100" step="1" placeholder="Percentuale personalizzata">
 <label for="policySeedEmergency">Consumo delle sementi in caso di fame</label>
 <select class="modal-select" id="policySeedEmergency">
 ${[['protected','Non consumarle automaticamente'],['shortage','Consumale solo se manca cibo ordinario'],['free','Nessuna protezione: tutti i semi disponibili']].map(([id,label])=>`<option value="${id}" ${SeedReservePolicy.settings().emergency===id?'selected':''}>${label}</option>`).join('')}
 </select>
 <button class="btn-main" id="saveSeedPolicy" type="button">Applica politica sementi</button>
 <p class="option-desc">La percentuale è un obiettivo: i lotti vengono ricalcolati prima dei pasti. Una eventuale riserva di provviste generale resta separata.</p>
 </section>
`:''}
 <section class="policy-section" id="policyRationsSection"><h3>Razioni del popolo</h3>
 <p>Decidi quanto il popolo tenterà di mangiare ogni alba. Il cibo effettivamente ricevuto può essere inferiore quando le scorte accessibili non bastano. Le privazioni si accumulano e incidono già su lavoro, fertilità e sopravvivenza; la consuetudine del diritto alimentare determina a chi viene dato il cibo disponibile.</p>
 <div class="policy-list">${rationChoices}</div>
 </section>
 <section class="policy-section" id="policyReserveStatus"><h3>Riserve nei campi</h3>
 ${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const need=CivEngine.ration(CivEngine.ensure(r)),held=StockEngine.held(r),target=need*StockEngine.days(effectivePolicy(r.id));return `<div class="region-block"><h4>${esc(displayName(r.id))}</h4><div class="region-data"><span>Provviste ordinarie</span><strong>${S.settings.technical?fmt(StockEngine.free(r),2)+' unità':StockEngine.free(r)>need*7?'Per diversi giorni':StockEngine.free(r)>need*2?'Limitate':'Molto limitate'}</strong></div><div class="region-data"><span>Riserva protetta</span><strong>${S.settings.technical?fmt(held,2)+' / '+fmt(target,2)+' unità':held>need*10?'Consistente':held>need*2?'In formazione':held>0?'Modesta':'Non costituita'}</strong></div>${held>0?`<p class="option-desc">Puoi rendere prelevabile una parte della riserva senza modificare la politica che hai scelto. Non si tratta di creare altro cibo.</p><button class="btn-outline" data-stock-release="${esc(r.id)}|1">Libera provviste per un’alba</button><button class="btn-outline" data-stock-release="${esc(r.id)}|3">Libera provviste per tre albe</button><button class="btn-outline" data-stock-release="${esc(r.id)}|tutto">Libera tutta la riserva</button>`:''}</div>`;}).join('')}
 </section>
 <section class="policy-section" id="policyCareSection"><h3>Politica delle cure</h3>
 <p>«Cure per tutti» è la politica sanitaria già in vigore. I feriti sono assistiti con le piante medicinali realmente conservate nel loro campo; hanno precedenza su un piccolo consumo ordinario quotidiano. Senza medicinali la guarigione naturale resta possibile, ma non è garantita. Non esiste ancora una politica alternativa da selezionare.</p>
 <div class="social-identity"><strong>Politica iniziale · Cure per tutti</strong><p>Ogni ferito riceve la stessa possibilità di assistenza. Se le risorse scarseggiano, le cure si riducono proporzionalmente per tutti. I feriti hanno precedenza sull'uso ordinario.</p></div>
 ${careRows||'<p>Nessun campo abitato al momento.</p>'}
 <p class="option-desc">Altre politiche sanitarie potranno essere sviluppate in futuro, attraverso nuove esperienze e decisioni della comunità.</p>
 </section>
 </div><div class="modal-actions"><button class="btn-main" data-close="1">Torna al mondo</button></div>`;
 openModal(modalShell('LE REGOLE DEL POPOLO','Politiche della civiltà',body));
}
document.addEventListener('click',e=>{
 if(e.target?.id!=='saveWoodAllocation')return;
 const general=document.getElementById('woodGeneral')?.value;
 const domestic=document.getElementById('woodDomestic')?.value;
 if(!['domestic','balanced','production'].includes(general)||!['cooking','balanced','heating'].includes(domestic))return;
 if(!S.settings||typeof S.settings!=='object')S.settings={};
 S.settings.woodAllocation={general,domestic};
 save();showPolicies();
});
document.addEventListener('click',e=>{
 if(e.target?.id!=='saveFoodPreservation')return;
 if(!S.settings)S.settings={};
 const p={};
 for(const cat of ['vegetal','meat','fish','milkDairy','seedsGrains']){
  const method=document.getElementById('preserve-'+cat)?.value||'fresh';
  p[cat]=method==='fresh'||(FoodLotEngine.methodAllowed[cat]?.includes(method)&&FoodLotEngine.methodKnown(method))?method:'fresh';
 }
 S.settings.foodPreservation=p;save();showPolicies();
});
document.addEventListener('click',e=>{
 if(e.target?.id!=='saveSeedPolicy')return;
 if(!S?.seedPolicyUnlocked)return;
 const n=document.getElementById('policySeedCustom')?.value;
 const custom=n!==''?Number(n):null;
 const chosen=custom===null?Number(document.getElementById('policySeedPercent')?.value):custom;
 if(!Number.isFinite(chosen)||chosen<0||chosen>100){alert('Percentuale di sementi non valida.');return;}
 const emergency=document.getElementById('policySeedEmergency')?.value||'protected';
 S.settings.seedReserve={percent:chosen,emergency};
 for(const r of Object.values(S.regions))SeedReservePolicy.apply(r);
 showPolicies();
});
// Compatibilità con eventuali rimandi preesistenti alla scheda delle cure.
function showCarePolicy(){showPolicies();}

function renderPriorities(){let html='';for(const k of allowedActions()){const [name,ic]=ACTIVITIES[k],p=S.priorities[k],ban=WorkCustom.rule(k)==='nessuno';html+=`<div class="priority-item"><div class="priority-main"><span class="priority-icon">${ic}</span><div><div class="priority-name">${name}</div><div class="priority-status">${ban?'Vietata dalla consuetudine':p===0?'Attività disattivata':p===1?'Priorità massima':`${p}ª priorità`}</div></div></div><div class="priority-right"><select class="number-select" data-p="${k}" aria-label="Priorità ${name}">${[0,1,2,3,4].map(v=>`<option value="${v}" ${v===p?'selected':''}>${v||'—'}</option>`).join('')}</select><button class="priority-open" data-open="${k}" title="Opzioni ${name}">›</button></div></div>`} $('globalPriorities').innerHTML=html;let links=[['raccolta','Risorse da raccogliere'],['caccia','Specie cacciabili']];if(S.unlocked?.estrazione)links.push(['estrazione','Materiali da estrarre']);if(S.unlocked?.artigianato)links.push(['artigianato','Produzione attrezzature']);if(agricultureWorkAvailable()||TechnologyEngine.available('semina-intenzionale')||TechnologyEngine.known('semina-intenzionale'))links.push(['coltivazione','Colture territoriali']);links.push(['consuetudini-lavoro','Consuetudini sul lavoro']);$('directiveOptions').innerHTML=links.map(([k,l])=>`<button class="option-link" data-open="${k}"><span>${l}</span><span>↗</span></button>`).join('');}

// Rende leggibili anche le cronache create dalle versioni precedenti,
// quando una descrizione veniva salvata accidentalmente come {title,text}.
function chronicleText(value){
 let v=value;
 for(let i=0;i<4 && v!==null && typeof v==='object';i++){
  if(Array.isArray(v))return v.map(chronicleText).filter(Boolean).join(' ');
  if(Object.prototype.hasOwnProperty.call(v,'text'))v=v.text;
  else if(Object.prototype.hasOwnProperty.call(v,'description'))v=v.description;
  else if(Object.prototype.hasOwnProperty.call(v,'title'))v=v.title;
  else return '';
 }
 return typeof v==='string'?v:(typeof v==='number'?String(v):'');
}
function renderRight(){
 const feedEl=$('feed'),savedScroll=feedEl.scrollTop;
 document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===ui.tab));
 const n=S.feed.filter(x=>x.type===ui.tab),current=CommunitySignals.current();
 $('countChronicles').textContent=S.feed.filter(x=>x.type==='cronaca').length;
 // Il contatore mostra solo i problemi ancora attivi, non cento allarmi passati.
 $('countWarnings').textContent=current.length?current.length:'';
 $('countDecisions').textContent=S.pending?'1':S.feed.filter(x=>x.type==='decisioni').length;
 let h='';
 if(S.pending&&ui.tab!=='decisioni')h+='<div class="feed-item critical"><div class="feed-title">Decisione in attesa</div><button type="button" class="btn-main" id="openPendingDecisionNow">Apri la decisione obbligatoria</button></div>';
 if(ui.tab==='decisioni'&&S.pending)h+=`<div class="feed-item critical" data-event="1"><div class="feed-date">SCELTA RICHIESTA · ${dateText(S.day)}</div><div class="feed-title">${esc(pendingEventData()?.title||'Decisione aperta')}</div><div class="feed-text">La comunità aspetta la tua risposta.</div><span class="feed-link">Prendi una decisione →</span></div>`;
 if(ui.tab==='avvisi'){
  if(current.length)h+='<div class="mc-feed-heading">SITUAZIONI ANCORA ATTUALI</div>'+current.map(x=>`<div class="mc-signal-feed ${x.severity==='critical'?'critical':''}"><strong>${esc(x.title)}</strong>${esc(x.text)}<button data-attention="${esc(x.kind)}">Apri ${esc({population:'la Comunità',food:'le Scorte',morale:'lo Spirito',expeditions:'le Spedizioni',hunting:'le Direttive di caccia'}[x.kind]||'i dettagli')} →</button></div>`).join('');
  else h+='<div class="mc-feed-heading">Nessuna situazione attuale da segnalare</div>';
  if(n.length)h+='<div class="mc-feed-heading old">SEGNALAZIONI REGISTRATE IN PASSATO</div>';
 }
 for(const f of n.slice(0,50)){
  const resolved=f.type==='decisioni'&&f.choice;
  h+=`<div class="feed-item ${f.type==='avvisi'?'warning':''} ${resolved?'resolved':''}" data-feed="${esc(f.id)}"><div class="feed-date">${dateText(f.day)} <span>${f.region?esc(displayName(f.region)):''}</span></div><div class="feed-title">${esc(f.title)}</div><div class="feed-text">${resolved?`<strong>Scelta:</strong> ${esc(f.choice)}`:esc(f.expeditionData?expeditionNarrativeSummary({region:f.expeditionRegion||f.region},f.expeditionData):chronicleText(f.text))}</div><span class="feed-link">${resolved?'Apri la decisione →':f.region?'Vedi evento →':'Apri →'}</span></div>`;
 }
 feedEl.innerHTML=h||'<div class="feed-empty">Nessuna voce per ora. La memoria aspetta di essere scritta.</div>';
 feedEl.scrollTop=savedScroll;
}
function shadeRegion(d,r){
 if(r.known===0)return '#a8a99b';
 if(r.known===1)return '#b6b39a';
 const g=r.observedFlora;
 const base=d.type==='Montagna'?[168,161,147]:d.type==='Collina'?[181,160,129]:[185,171,130];
 const green=clamp(g/100,0,1);
 const rgb=base.map((v,i)=>Math.round(v+(i===0?-76:i===1?-27:-44)*green));
 return `rgb(${rgb.join(',')})`;
}
function rand(seed){let x=Math.sin(seed*78.233+3.1)*43758.5453;return x-Math.floor(x)}
// Piccola sagoma naturalistica, non un'icona sospesa: fauna ammessa solo per conoscenza acquisita.
