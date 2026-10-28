const MOVE_RATION=.20, CARGO_LIMIT_PER_PERSON=25;
const CARGO_FIELDS=[['food','Provviste alimentari'],['wood','Legname'],['forage','Foraggio'],['material','Materiali'],['clay','Argilla'],['stone','Pietra'],['medicinal','Piante medicinali'],['fibers','Fibre e legature']];
const CARGO_WEIGHTS={food:1,wood:2,forage:.5,material:2,clay:1.5,stone:2.5,medicinal:.5,fibers:.5};
function cargoLoad(c){return CARGO_FIELDS.reduce((n,[k])=>n+Math.max(0,Number(c?.[k])||0)*(CARGO_WEIGHTS[k]||1),0)}
function cargoCapacity(n){return Math.max(0,Number(n)||0)*CARGO_LIMIT_PER_PERSON}
function cargoLoadNarrative(a,b){const x=b>0?a/b:2;return x<=.25?'molto leggero':x<=.55?'leggero':x<=.82?'consistente':x<=1?'quasi al limite':'oltre la capacita';}
function toolCargo(c){EquipmentEngine.ensure(c);return Object.fromEntries(EquipmentEngine.keys.map(k=>[k,Math.max(0,Number(c.tools[k])||0)]))}
function toolCargoLoad(t){return Object.values(t||{}).reduce((n,v)=>n+Math.max(0,Number(v)||0)*2,0)}
function addToolCargo(c,t){EquipmentEngine.ensure(c);for(const k of EquipmentEngine.keys)c.tools[k]+=Math.max(0,Number(t?.[k])||0)}
function removeToolCargo(c,t){EquipmentEngine.ensure(c);for(const k of EquipmentEngine.keys)c.tools[k]=Math.max(0,c.tools[k]-Math.max(0,Number(t?.[k])||0))}

const CARGO_STEPS=[[0,'Non inviare'],[2,'Una piccola quantità'],[5,'Poche risorse'],[10,'Un piccolo carico'],[20,'Un carico moderato'],[40,'Molte risorse'],[80,'Una grande quantità'],[160,'Una riserva molto grande']];
function cargoLabel(value){return value<=0?'Nessuna':value<=2?'Una piccola quantità':value<=5?'Poche':value<=10?'Un piccolo carico':value<=20?'Una scorta moderata':value<=40?'Molte':value<=80?'Una grande quantità':'Una riserva molto grande'}
function moveOrigins(to){return Object.values(S.regions).filter(r=>r.id!==to&&r.pop>=3)}
function moveMaxPeople(from,total=false){return Math.max(0,Math.floor(reg(from).pop-(total?0:1)))}
function moveRoute(from,to,people=1,allowUnknown=false){
 if(!from||!to||from===to||!reg(from)||!reg(to))return null;
 const civ=CivEngine.ensure(reg(from));
 EquipmentEngine.ensure(civ);
 const ability=Math.max(1,Number(civ.skills?.esplorazione)||0);
 const equipped=Math.min(Math.max(0,Number(people)||0),Math.max(0,Number(civ.tools.esplorazione)||0));
 const coverage=people>0?clamp(equipped/people,0,1):0;
 return RouteEngine.plan(from,to,ability,coverage,seasons[season()],allowUnknown);
}
function moveFoodNeed(people,days,legs=1){return Math.ceil(Math.max(0,Number(people)||0)*Math.max(0,Number(days)||0)*Math.max(1,Number(legs)||1)*MOVE_RATION)}
function migrationTravelDays(m){return Math.max(1,Number(m.travelDays)||Math.max(1,(Number(m.end)||0)-(Number(m.started)||0)))}
function transferTravelDays(t){return Math.max(1,Number(t.travelDays)||Math.max(1,(Number(t.end)||0)-(Number(t.started)||0)))}
function initialCargo(source){return Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,k==='food'?Math.min(20,Math.floor(StockEngine.free(source))):k==='wood'?Math.min(5,Math.floor(source.wood)):0]))}
function cargoSelectHtml(key,available,defaultValue){
 const max=Math.max(0,Math.floor(available));let values=CARGO_STEPS.filter(([v])=>v<=max);
 if(!values.length)values=[[0,'Non inviare']];
 const chosen=values.filter(([v])=>v<=defaultValue).at(-1)?.[0]??0;
 return `<select class="modal-select cargo-input" data-cargo="${key}">${values.map(([v,label])=>`<option value="${v}" ${v===chosen?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
}
function cargoInputFields(from,prefix,defaults){
 const src=reg(from);
 return `<div class="cargo-heading">Quali risorse portare?</div><div class="cargo-grid">${CARGO_FIELDS.map(([k,label])=>`<label for="${prefix}-${k}">${label}</label><div id="${prefix}-${k}">${S.settings.technical?`<input type="number" min="0" max="${Math.floor(k==='food'?StockEngine.free(src):(src[k]||0))}" step="1" value="${Math.min(Math.floor(k==='food'?StockEngine.free(src):(src[k]||0)),defaults[k]||0)}" class="modal-input cargo-input" data-cargo="${k}">`:cargoSelectHtml(k,k==='food'?StockEngine.free(src):(src[k]||0),defaults[k]||0)}</div>`).join('')}</div>`;
}
function readCargo(){return Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,Number(document.querySelector(`[data-cargo="${k}"]`)?.value??0)]))}
function cargoValid(cargo,src){return CARGO_FIELDS.every(([k])=>Number.isFinite(cargo[k])&&Number.isInteger(cargo[k])&&cargo[k]>=0&&cargo[k]<=Math.floor((k==='food'?StockEngine.free(src):(src[k]||0))+1e-6))}
function readableCargo(cargo){return CARGO_FIELDS.filter(([k])=>cargo[k]>0).map(([k,label])=>S.settings.technical?`${label.toLowerCase()}: ${cargo[k]}`:`${cargoLabel(cargo[k]).toLowerCase()} di ${label.toLowerCase()}`).join(' · ')||'Nessuna risorsa'}
function cargoSum(cargo){return CARGO_FIELDS.reduce((a,[k])=>a+cargo[k],0)}
function showSettle(origin){showMovePeople(true,origin)}
function showMigrate(origin){showMovePeople(false,origin)}
function relocationPlan(from,to,requested){
 const src=reg(from),people=Math.max(0,Math.floor(src?.pop||0)),route=moveRoute(from,to,people,true),travelDays=route?.days||0,c=CivEngine.ensure(src),tools=toolCargo(c),capacity=cargoCapacity(people),toolLoad=toolCargoLoad(tools),carriedTools={...tools};
 // Le attrezzature hanno precedenza, ma se da sole superano la capacità vengono trasportate proporzionalmente.
 if(toolLoad>capacity&&toolLoad>0){const scale=capacity/toolLoad;for(const k of Object.keys(carriedTools))carriedTools[k]*=scale;}
 let remaining=Math.max(0,capacity-toolCargoLoad(carriedTools)),carried=Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,0]));
 // Ordine naturale di emergenza: cibo, medicinali, materiali, legname, foraggio.
 for(const k of ['food','medicinal','material','clay','stone','wood','forage','fibers']){const weight=CARGO_WEIGHTS[k]||1,wanted=Math.max(0,Math.min(Number(requested?.[k])||0,Number(src?.[k])||0)),amount=Math.min(wanted,remaining/weight);carried[k]=amount;remaining=Math.max(0,remaining-amount*weight);}
 const need=moveFoodNeed(people,travelDays),foodRatio=need>0?clamp(carried.food/need,0,1):1,survivors=people,hungerLoss=0;
 const left=Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,Math.max(0,(Number(src?.[k])||0)-carried[k])])),leftTools=Object.fromEntries(EquipmentEngine.keys.map(k=>[k,Math.max(0,(Number(tools[k])||0)-(Number(carriedTools[k])||0))]));
 return {from,to,people,route,travelDays,capacity,carried,carriedTools,left,leftTools,need,foodRatio,survivors,hungerLoss,load:cargoLoad(carried)+toolCargoLoad(carriedTools)};
}
function relocationWarning(plan){
 const lines=[];
 if(!plan.route)lines.push('Non è possibile raggiungere questa terra attraverso un percorso terrestre.');
 if(plan.load>=plan.capacity-.001)lines.push('Il gruppo partirà con tutto ciò che riesce a portare; il resto sarà abbandonato.');
 if(plan.foodRatio<1)lines.push(plan.hungerLoss>=plan.people?'Le provviste non bastano: nessuno potrebbe raggiungere la destinazione.':`Le provviste non coprono il viaggio. Il gruppo cercherà cibo lungo il percorso, ma potrebbe comunque subire perdite.`);
 if(Object.values(plan.leftTools).some(v=>v>.001))lines.push('Una parte delle attrezzature resterà nel campo abbandonato.');
 if(S.expeditions.some(e=>e.from===plan.from)||S.migrations.some(m=>m.from===plan.from)||S.transfers.some(t=>t.from===plan.from))lines.push('Alcuni gruppi sono già lontani dal campo e non partiranno con la comunità.');
 return lines.join(' ');
}
function showRelocateCamp(){
 const from=ui.selected,src=reg(from);if(!src||src.pop<1)return announce('Il campo selezionato non ha abitanti da trasferire.');
 const destinations=Object.values(S.regions).filter(r=>r.id!==from&&!RouteEngine.marine(r.id)&&moveRoute(from,r.id,Math.floor(src.pop),true));if(!destinations.length)return announce('Non esistono altre regioni terrestri verso cui partire.');
 const c=CivEngine.ensure(src);EquipmentEngine.ensure(c);
 const prep=c.shelterRelocation;
 const remaining=Math.max(0,Number(c.shelterDismantleTarget)||0);
 const prepInfo=prep?('<div class="notice"><strong>Preparazione collettiva '+(remaining>1e-6?'in corso':'completata')+'</strong><div>Modalità: '+(prep.mode==='essential'?'Recupero essenziale':'Smontaggio accurato')+' · Ripari ancora da smontare: '+fmt(remaining,1)+' posti.</div><div>Il lavoro è stato o sarà sottratto alle attività quotidiane. Le risorse effettivamente recuperate sono ora nelle scorte e sottoposte ai normali limiti di carico.</div></div><div class="modal-actions"><button class="btn-outline" id="cancelRelocatePreparation">Annulla preparazione</button></div>'):'<label for="relocatePrepMode">Preparazione dell’accampamento</label><select id="relocatePrepMode" class="modal-select"><option value="rapid">Partire subito · non recuperare i ripari</option><option value="essential">Recupero essenziale · smontare metà dei ripari con lavoro collettivo</option><option value="thorough">Smontaggio accurato · recuperare tutti i ripari con lavoro collettivo</option></select><div class="notice">Preparare il campo richiede una o più albe: la comunità non partirà prima del completamento. Il recupero dipende dalle risorse realmente registrate nei ripari e dalla tecnologia conosciuta.</div>';
 const people=Math.floor(src.pop),h=modalShell('AZIONE · TRASFERIMENTO TOTALE','Abbandonare il campo',`<p>Tutti gli abitanti lasceranno <strong>${esc(displayName(from))}</strong>. La comunità può partire anche verso una regione disabitata o poco conosciuta e anche senza provviste sufficienti.</p><label for="relocateTo">Destinazione</label><select id="relocateTo" class="modal-select">${destinations.map(r=>`<option value="${r.id}">${esc(displayName(r.id))}${r.pop>0?' · campo abitato':r.known>0?' · regione conosciuta':' · terra sconosciuta'}</option>`).join('')}</select><div class="region-data"><span>Persone in partenza</span><strong>${people}</strong></div><div class="notice"><strong>Partenza sempre consentita:</strong> attrezzature e risorse entrano nel carico fino alla capacità disponibile. L’eccedenza resta nel vecchio campo. Se il cibo non basta, il gruppo cercherà di procurarselo lungo il percorso: il rischio di fame rimane concreto.</div>${cargoInputFields(from,'relocate',Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,Math.floor(src[k]||0)])))}${prepInfo}<div class="notice" id="relocatePreview"></div><div class="modal-actions"><button class="btn-outline" data-close="1">Chiudi</button><button class="btn-danger" id="confirmRelocate">${prep?(remaining>1e-6?"Preparazione in corso":"Parti dopo la preparazione"):"Continua"}</button></div>`);openModal(h);ui.relocateFrom=from;updateRelocatePreview();
}
function updateRelocatePreview(){
 const box=$('relocatePreview');if(!box)return;const from=ui.relocateFrom,to=$('relocateTo')?.value,requested=readCargo(),plan=relocationPlan(from,to,requested),warning=relocationWarning(plan);
 const loadText=S.settings.technical?`${fmt(plan.load,1)} / ${fmt(plan.capacity,1)} unità · cibo ${fmt(plan.carried.food,1)}/${plan.need} · sopravvivenza da verificare lungo il viaggio`:`carico ${cargoLoadNarrative(plan.load,plan.capacity)}`;
 box.innerHTML=`<strong>${plan.route?elapsedAlbe(plan.travelDays):'Percorso terrestre non disponibile'}</strong> di viaggio · ${plan.people} persone.<div style="margin-top:7px">Carico realmente trasportabile: ${esc(readableCargo(plan.carried))}.</div><div style="margin-top:7px"><strong>Capacità:</strong> ${esc(loadText)}.</div>${warning?`<div class="crisis" style="margin-top:7px"><strong>Avviso:</strong> ${esc(warning)}</div>`:'<div class="ok-text" style="margin-top:7px">Il gruppo può compiere il viaggio con le provviste previste.</div>'}`;
 const b=$('confirmRelocate');if(b)b.disabled=!reg(to)||!plan.route||plan.people<1||Boolean(CivEngine.ensure(reg(from)).shelterRelocation&&CivEngine.ensure(reg(from)).shelterDismantleTarget>1e-6);
}
function confirmRelocateCamp(){
 const from=ui.relocateFrom,to=$('relocateTo')?.value,src=reg(from),dst=reg(to);if(!src||!dst||from===to)return;const plan=relocationPlan(from,to,readCargo()),c=CivEngine.ensure(src);if(plan.people<1||!plan.route)return announce('Non esiste un percorso terrestre praticabile verso questa regione.');
 EquipmentEngine.ensure(c);
 if(!c.shelterRelocation){
  const mode=$('relocatePrepMode')?.value||'rapid';
  if(mode==='essential'||mode==='thorough'){
   const capacity=Math.max(0,c.infrastructure.ripari||0),target=mode==='essential'?capacity*.5:capacity;
   if(target>1e-6){
    c.shelterRelocation={mode,requested:target,startedDay:S.day};
    c.shelterDismantleTarget=Math.min(capacity,target);c.shelterConstructionSuspended=true;
    save();closeModal();renderAll();
    announce('Preparazione collettiva avviata. La partenza sarà possibile dopo lo smontaggio.');
    return;
   }
  }
 }else if(c.shelterDismantleTarget>1e-6)return announce('La preparazione collettiva del campo non è ancora conclusa.');
 
 const healthManifest=HealthEngine.depart(c,plan.people,src.pop,true);const ageManifest=CivEngine.takePeople(src,plan.people,'all');src.abandonedTo=to;src.abandonedDay=S.day;c.shelterRelocation=null;c.shelterDismantleTarget=0;for(const [k] of CARGO_FIELDS)src[k]=plan.left[k];for(const k of EquipmentEngine.keys)c.tools[k]=plan.leftTools[k];
 S.migrations.push({from,to,people:plan.people,ageManifest,healthManifest,started:S.day,survivors:plan.survivors,hungerLoss:plan.hungerLoss,cargo:plan.carried,tools:plan.carriedTools,founding:dst.pop<=0,total:true,forced:true,foodForageVersion:40,route:plan.route,travelDays:plan.travelDays,end:S.day+plan.travelDays});
 note('cronaca','La comunità abbandona il campo',`Tutti gli abitanti lasciano ${displayName(from)} diretti a ${displayName(to)}.${plan.hungerLoss?` Le provviste sono insufficienti e il viaggio sarà segnato dalla fame.`:''} Le risorse che non possono essere trasportate restano indietro.`,from);closeModal();save();renderAll();announce(`${plan.people} persone hanno lasciato il campo.`);
}
function cancelRelocatePreparation(){
 const r=reg(ui.relocateFrom);if(!r||r.pop<=0)return;
 const c=CivEngine.ensure(r);if(!c.shelterRelocation)return;
 c.shelterRelocation=null;c.shelterDismantleTarget=0;c.shelterConstructionSuspended=false;
 save();showRelocateCamp();announce('Preparazione annullata. I ripari già smontati non vengono ricostruiti né rimborsati.');
}
function showMovePeople(founding,origin,total=false){
 const to=ui.selected,dst=reg(to);if(!dst||founding&&(dst.known<2||dst.pop>0)||!founding&&dst.pop<=0)return;const origins=moveOrigins(to);if(!origins.length)return announce('Non ci sono campi adatti.');
 const from=origins.some(r=>r.id===origin)?origin:origins[0].id,src=reg(from),max=moveMaxPeople(from,total);if(max<2)return announce('Servono almeno due persone.');const people=total?max:Math.min(4,max),title=total?'Trasferire interamente un campo':founding?'Fondare un nuovo campo':'Trasferire persone';
 const warning=total?'<div class="notice"><strong>Abbandono definitivo:</strong> partiranno tutti. Infrastrutture e risorse eccedenti resteranno nella regione; le attrezzature mobili saranno caricate per prime.</div>':'<div class="option-desc">Almeno un abitante deve restare nel campo di partenza.</div>';
 openModal(modalShell('AZIONE · TRASFERIMENTO',title,`<p>Il tempo di viaggio dipende dalla distanza, dai territori attraversati, dalla stagione e dalla preparazione dei viaggiatori.</p><label for="moveFrom">Campo di partenza</label><select id="moveFrom" class="modal-select">${origins.map(r=>`<option value="${r.id}" ${r.id===from?'selected':''}>${esc(displayName(r.id))}</option>`).join('')}</select><div class="region-data"><span>Destinazione</span><strong>${esc(displayName(to))}</strong></div><label for="movePeople">Persone</label><input id="movePeople" type="number" class="modal-input" min="2" max="${max}" value="${people}" ${total?'disabled':''}>${warning}${cargoInputFields(from,'move',initialCargo(src))}<div class="notice" id="movePreview"></div><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="confirmSettle">${total?'Abbandona e trasferisci':'Avvia'}</button></div>`));ui.moveFounding=founding;ui.moveTotal=total;updateMovePreview();
}
function updateMovePreview(){
 const b=$('movePreview');if(!b)return;
 const from=$('moveFrom')?.value,to=ui.selected,src=reg(from),total=!!ui.moveTotal;
 const people=total?moveMaxPeople(from,true):Number($('movePeople')?.value),cargo=readCargo();
 const route=moveRoute(from,to,people),days=route?.days||0,need=moveFoodNeed(people,days);
 const tools=total?toolCargo(CivEngine.ensure(src)):{},load=cargoLoad(cargo)+toolCargoLoad(tools),cap=cargoCapacity(people);
 if(total&&$('movePeople'))$('movePeople').value=people;
 const valid=!!route&&Number.isInteger(people)&&people>=2&&people<=moveMaxPeople(from,total)&&from!==to&&cargoValid(cargo,src)&&cargo.food>=need&&load<=cap;
 const detail=S.settings.technical?`${fmt(load,1)} / ${fmt(cap,1)} unità; attrezzature ${fmt(toolCargoLoad(tools),1)}${route?` · distanza ${fmt(route.km,1)} km · via ${route.path.map(displayName).join(' → ')}`:''}`:`carico ${cargoLoadNarrative(load,cap)}`;
 b.innerHTML=`<strong>${route?elapsedAlbe(days):'Nessuna via terrestre conosciuta'}</strong> · ${people} persone · cibo di viaggio: <strong>${S.settings.technical?need:cargoLabel(need).toLowerCase()}</strong>.<div style="margin-top:7px">Carico: ${esc(readableCargo(cargo))}.</div><div style="margin-top:7px"><strong>Capacità:</strong> ${esc(detail)}.</div>${valid?'':`<div class="crisis" style="margin-top:7px">${route?'Carico o provviste non compatibili con la capacità del gruppo.':'Prima di partire occorre conoscere una via terrestre percorribile.'}</div>`}`;
 $('confirmSettle').disabled=!valid;
}
function confirmSettle(){
 const from=$('moveFrom')?.value,to=ui.selected,founding=!!ui.moveFounding,total=!!ui.moveTotal,src=reg(from),dst=reg(to),people=total?moveMaxPeople(from,true):Number($('movePeople')?.value);if(!src||!dst||from===to)return;const cargo=readCargo(),c=CivEngine.ensure(src),tools=total?toolCargo(c):{},load=cargoLoad(cargo)+toolCargoLoad(tools),route=moveRoute(from,to,people);
 if(founding&&(dst.known<2||dst.pop>0)||!founding&&dst.pop<=0||!Number.isInteger(people)||people<2||people>moveMaxPeople(from,total)||!cargoValid(cargo,src)||!route||cargo.food<moveFoodNeed(people,route.days)||load>cargoCapacity(people))return announce('Trasferimento impossibile: controlla persone, scorte e capacita.');
 if(total&&(S.expeditions.some(e=>e.from===from)||S.migrations.some(m=>m.from===from)||S.transfers.some(t=>t.from===from)))return announce('Il campo ha ancora gruppi o carichi in viaggio.');const healthManifest=HealthEngine.depart(c,people,src.pop,total);const ageManifest=CivEngine.takePeople(src,people,total?'all':'adult');for(const [k] of CARGO_FIELDS)src[k]-=cargo[k];if(total)removeToolCargo(c,tools);S.migrations.push({from,to,people,ageManifest,healthManifest,started:S.day,cargo,tools,founding,total,route,travelDays:route.days,end:S.day+route.days});note('cronaca',total?'Un campo viene abbandonato':founding?'I primi coloni partono':'Una comunita in viaggio',`${people} persone lasciano ${displayName(from)} dirette a ${displayName(to)}.`,to);closeModal();save();renderAll();announce(`${people} persone in viaggio.`);
}
function deliverMigration(m){const d=reg(m.to);if(!d||m.delivered)return;m.delivered=true;const departed=Math.max(0,Number(m.people)||0),cargo=m.cargo||{};
 // FIX40: nutrimento ricercato durante la migrazione; nessun decesso imposto in partenza.
 // La difficoltà cresce con la carenza residua e con la sterilità dei territori attraversati.
 let n=m.forced?Math.max(0,Number(m.survivors??departed)||0):departed;
 if(m.forced&&m.foodForageVersion===40&&!m.foodResolved){
  const days=migrationTravelDays(m),need=moveFoodNeed(departed,days),carried=Math.max(0,Number(cargo.food)||0);
  const path=Array.isArray(m.route?.path)&&m.route.path.length?m.route.path:[m.from,m.to];
  // Raccogliere solo risorse commestibili realmente disponibili nelle regioni del percorso.
  // La quota esplorabile è limitata da persone, tempo, accessibilità e terreno;
  // lo stock regionale diminuisce e il cibo è utilizzato durante il viaggio.
  const pathDays=days/Math.max(1,path.length);
  let gathered=0;
  for(const id of path){
   const region=reg(id),d=def(id);if(!region||!d)continue;
   const type=d.type||'',productivity=type==='Deserto'||type==='Tundra'?.12:type==='Montagna'?.28:type==='Palude'?.50:.72;
   const stock=region.ecology?.resources?.commestibile;
   if(!stock||!Number.isFinite(Number(stock.stock)))continue;
   const accessible= Math.max(0,Math.min(1.4,Number(EXCEL_REGION_MODEL.regions[id]?.risorseTerritoriali?.accessibilita)||.6));
   const potential=Math.max(0,departed*pathDays*MOVE_RATION*productivity*accessible*.75);
   const found=Math.min(Math.max(0,Number(stock.stock)||0),potential);
   stock.stock=Math.max(0,stock.stock-found);gathered+=found;
  }
  const gap=Math.max(0,need-carried-gathered),shortage=need>0?Math.min(1,gap/need):0;
  const hazard=shortage*.68;
  let lost=0;for(let i=0;i<departed;i++){
   const seed=WorldGen.seedHash(String(S.world?.seed||'')+'|migrazione|'+m.started+'|'+m.from+'|'+m.to+'|'+i);
   const roll=(seed%1000000)/1000000;if(roll<hazard)lost++;
  }
  n=Math.max(0,departed-lost);m.survivors=n;m.hungerLoss=lost;m.foodForaged=gathered;m.foodResolved=true;
 }
const c=CivEngine.receivePeople(d,n,m.ageManifest,Math.max(0,S.day-(m.started||S.day)));if(n>0){d.known=Math.max(2,Number(d.known)||0);d.nameKnown=true;d.knowledge=ensureKnowledge(d);d.knowledge.territorio.level=Math.max(2,Number(d.knowledge.territorio.level)||0);}HealthEngine.arrive(c,m.healthManifest,n,departed);for(const [k] of CARGO_FIELDS)d[k]=(d[k]||0)+Math.max(0,(Number(cargo[k])||0)-(k==='food'?Math.min(Number(cargo[k])||0,moveFoodNeed(departed,migrationTravelDays(m))):0));if(m.tools)addToolCargo(c,m.tools);if(n>0&&m.eventObservations?.length)commitExpeditionEventObservations({eventObservations:m.eventObservations});d.lastObserved=S.day;d.observedFlora=d.flora;const loss=Math.max(0,departed-n);if(loss)DemographySeasonEngine.recordDeath(m.total||m.founding||m.reunion?'migration':'transfer',loss,m.from,{destination:m.to,reason:'viaggio'});DemographySeasonEngine.recordTransfer(n,m.from,m.to,{kind:m.total?'relocation':m.founding?'founding':'migration'});ExperienceEngine.recordMigration(m.to,n,loss);if(!movementNotice(m.total?'community-relocated':m.founding?'camp-founded':'transfer-completed',{origin:m.from,destination:m.to,region:m.to,detail:`${n} persone sono arrivate in ${displayName(m.to)}.${loss?` ${loss} ${loss===1?'persona non è sopravvissuta':'persone non sono sopravvissute'} durante il viaggio.`:''} Le scorte e le attrezzature trasportate sono state consegnate.`}))note('cronaca',m.total?'La comunità raggiunge una nuova terra':m.founding?'Un nuovo campo è stato fondato':'Il trasferimento è terminato',`${n} persone sono arrivate in ${displayName(m.to)}.${loss?` ${loss} ${loss===1?'persona non è sopravvissuta':'persone non sono sopravvissute'} alla fame durante il viaggio.`:''} Le scorte rimaste e le attrezzature trasportate sono state consegnate.`,m.to);announce(`${n} persone sono arrivate in ${displayName(m.to)}.`);}
function showTransfer(){const from=ui.selected,dests=Object.values(S.regions).filter(r=>r.id!==from&&r.pop>0),src=reg(from);if(!src||src.pop<=1||!dests.length)return;openModal(modalShell('AZIONE · INVIO RISORSE','Inviare risorse',`<p>I portatori resteranno assenti per andata e ritorno.</p><label for="transferTo">Destinazione</label><select id="transferTo" class="modal-select">${dests.map(r=>`<option value="${r.id}">${esc(displayName(r.id))}</option>`).join('')}</select><label for="transferPeople">Portatori</label><input id="transferPeople" type="number" class="modal-input" min="1" max="${Math.floor(src.pop-1)}" value="1">${cargoInputFields(from,'transfer',initialCargo(src))}<div class="notice" id="transferPreview"></div><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="confirmTransfer">Invia</button></div>`));updateTransferPreview();}
function updateTransferPreview(){
 const b=$('transferPreview');if(!b)return;
 const src=reg(ui.selected),to=$('transferTo')?.value,c=readCargo(),n=Number($('transferPeople')?.value);
 const route=moveRoute(ui.selected,to,n),days=route?.days||0,load=cargoLoad(c),cap=cargoCapacity(n),food=moveFoodNeed(n,days,2);
 const valid=!!route&&Number.isInteger(n)&&n>=1&&n<=Math.floor(src.pop-1)&&cargoValid(c,src)&&cargoSum(c)>0&&load<=cap&&c.food>=food;
 b.innerHTML=`Assenza: <strong>${route?elapsedAlbe(days*2):'Nessuna via terrestre conosciuta'}</strong>. Carico: ${esc(readableCargo(c))}.<div style="margin-top:7px"><strong>Capacità:</strong> ${S.settings.technical?`${fmt(load,1)} / ${fmt(cap,1)}; cibo per entrambe le tratte ${food}${route?` · via ${route.path.map(displayName).join(' → ')}`:''}`:`carico ${cargoLoadNarrative(load,cap)}`}.</div>${valid?'':`<div class="crisis" style="margin-top:7px">${route?'Aumenta i portatori o riduci il carico; il cibo deve coprire entrambe le tratte.':'Non esiste una via terrestre conosciuta verso questa destinazione.'}</div>`}`;
 $('confirmTransfer').disabled=!valid;
}
function confirmTransfer(){
 const from=ui.selected,to=$('transferTo')?.value,src=reg(from),dst=reg(to),c=readCargo(),n=Number($('transferPeople')?.value);
 const route=moveRoute(from,to,n),days=route?.days||0,food=moveFoodNeed(n,days,2);
 if(!src||!dst||!route||!Number.isInteger(n)||n<1||n>Math.floor(src.pop-1)||!cargoValid(c,src)||cargoSum(c)<=0||cargoLoad(c)>cargoCapacity(n)||c.food<food)return announce('Controlla il percorso, i portatori, il carico e le provviste.');
 const ageManifest=CivEngine.takePeople(src,n,'adult');for(const [k] of CARGO_FIELDS)src[k]-=c[k];
 S.transfers.push({from,to,cargo:c,carriers:n,ageManifest,started:S.day,route,travelDays:days,end:S.day+days,returnEnd:S.day+days*2});DemographySeasonEngine.recordTransfer(n,from,to,{kind:'carriers',temporary:true});
 note('cronaca','Risorse in viaggio',`${n} portatori partono verso ${displayName(to)}.`,from);closeModal();save();renderAll();
}
function deliverTransfer(t){const d=reg(t.to);if(!d)return;for(const [k] of CARGO_FIELDS)d[k]=(d[k]||0)+Math.max(0,(Number(t.cargo?.[k])||0)-(k==='food'?moveFoodNeed(Number(t.carriers)||0,transferTravelDays(t),t.travelDays?2:1):0));t.delivered=true;note('cronaca','Le risorse sono arrivate',`Il carico e giunto a ${displayName(t.to)}; i portatori tornano indietro.`,t.to);}
