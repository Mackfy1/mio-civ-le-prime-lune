function pendingEventData(){ if(!S.pending)return null;
 let e;
 if(S.pending.kind==='atlas')e=EventAdapter.event(S.pending);
 else if(S.pending.kind==='abandoned-return')e=abandonedReturnEvent(S.pending);
 else if(S.pending.kind==='expedition')e=expeditionEventPresentation(S.pending);
 else if(S.pending.kind==='social')e=SocialEngine.event(S.pending);
 else if(S.pending.kind==='predator-incident')e=PredatorIncidentEngine.event(S.pending);
 else if(S.pending.kind==='registry-lab')e=EventLab.event(S.pending);
 else e=MILESTONES[S.pending.day];
 return UnifiedEvents.present(S.pending,NativeSlots.present(S.pending,NativeNarratives.present(S.pending,e)));
}
/* Il luogo dell'evento è la regione realmente attraversata in quella alba,
 * non necessariamente la destinazione della spedizione. Il nome visualizzato
 * rispetta la conoscenza attuale della comunità (terra sconosciuta compresa). */
function expeditionEventLocationMarkup(p){
 if(p?.kind!=='expedition')return '';
 const expedition=S.expeditions.find(e=>e.id===p.expeditionId);
 const here=p.context?.region||expedition?.region;
 if(!here||!reg(here))return '';
 const phase=p.context?.phase||expedition?.phase;
 const destination=expedition?.region&&expedition.region!==here?
  `<div class="region-data"><span>Destinazione</span><strong>${esc(displayName(expedition.region))}</strong></div>`:'';
 return `<div class="exp-event-location" aria-label="Luogo e fase dell'evento">
   <div class="region-data"><span>Luogo dell'evento</span><strong>${esc(displayName(here))}</strong></div>
   <div class="region-data"><span>Fase della spedizione</span><strong>${esc(expPhaseName(phase))}</strong></div>
   ${destination}</div>`;
}
function modalEvent(){
 if(!S.pending)return;
 if(S.pending.kind==='registry-discovery'){
  const ev=EventLab.event(S.pending);
  if(!ev){console.error('[MioCiv] Scoperta pendente non visualizzabile',S.pending);pause();return;}
  if(ui.previousSpeed===null)ui.previousSpeed=S.speed;
  ui.resumeOnClose=false;pause();$('closeModal').hidden=true;
  const narrative=String(ev.text).split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('');
  const h=modalShell('UNA SCOPERTA DEL POPOLO',ev.title,`<div class="belief-narrative">${narrative}</div><div class="modal-rule"></div><div class="modal-actions"><button type="button" class="btn-main" data-ack-discovery="1">Continua</button></div>`);
  openModal(h,'event');return;
 }

 let ev=null, presentationError=null;
 try{ev=pendingEventData();}catch(error){presentationError=error;console.error('[MioCiv] Errore di presentazione della decisione pendente',S.pending,error);}
 if(!ev||!Array.isArray(ev.choices)||ev.choices.length===0){
  // La decisione resta bloccante: mai eliminarla o scegliere arbitrariamente.
  // Mostrare sempre lo stato anomalo, invece di lasciare il gioco fermo in silenzio.
  if(ui.previousSpeed===null)ui.previousSpeed=S.speed;
  ui.resumeOnClose=false;pause();
  const pendingInfo={kind:S.pending.kind||null,eventId:S.pending.eventId||null,regionId:S.pending.regionId||null,day:S.day};
  const details=esc(JSON.stringify(pendingInfo));
  const errorText=presentationError?`<p class="option-desc">Errore: ${esc(String(presentationError.message||presentationError))}</p>`:'';
  const body=`<p>Una decisione obbligatoria è stata registrata ma il suo contenuto o le sue opzioni non sono disponibili. La simulazione resta correttamente in pausa, senza applicare scelte automatiche.</p><div class="notice"><strong>Riferimento diagnostico:</strong> ${details}</div>${errorText}<p>Riporta questo riferimento per correggere l'evento o il suo adattatore. La decisione originale non è stata modificata.</p><div class="modal-actions"><button type="button" class="btn-main" id="copyBlockedDecisionDiagnostics">Copia diagnostica</button></div>`;
  ui.modal='event';$('closeModal').hidden=true;
  $('modalContent').innerHTML=modalShell('ERRORE · DECISIONE OBBLIGATORIA','Decisione non visualizzabile',body);
  $('overlay').hidden=false;
  return;
 }
 // Una finestra gia' chiusa non puo' trattenere una decisione obbligatoria.
 if(ui.modal&&ui.modal!=='event'&&$('overlay').hidden)ui.modal=null;
 if(ui.modal&&ui.modal!=='event'){
  if(ui.previousSpeed===null)ui.previousSpeed=S.speed;
  ui.resumeOnClose=false;pause();announce('È richiesta una decisione. Verrà mostrata dopo la finestra corrente.');return;
 }
 if(ui.previousSpeed===null)ui.previousSpeed=S.speed;
 ui.resumeOnClose=false;pause();$('closeModal').hidden=true;
 const kicker=S.pending.kind==='registry-lab'?'DECISIONE · LABORATORIO ATLANTE':S.pending.kind==='atlas'?'DECISIONE · ATLANTE DEGLI EVENTI':S.pending.kind==='social'?(['first-voice','institution-selection','beyond-visible','first-pact','one-and-many','the-way-of-force','beyond-our-borders','weight-of-traditions','tradition-focus','stock-first-memory','food-rights'].includes(S.pending.eventId)?'DECISIONE FORMATIVA · LE PRIME LUNE':'QUESTIONE SOCIALE · LE PRIME LUNE'):S.pending.kind==='predator-incident'?'PERICOLO REALE · LA COMUNITÀ' :S.pending.kind==='expedition'?'DECISIONE OBBLIGATORIA · SPEDIZIONE':S.pending.kind==='abandoned-return'?'DECISIONE OBBLIGATORIA · RITORNO AL CAMPO':'UNA DECISIONE DELLA COMUNITÀ';
 const location=expeditionEventLocationMarkup(S.pending);
 const spiritual=S.pending.kind==='predator-incident'||S.pending.kind==='social'&&['institution-selection','beyond-visible','first-pact','one-and-many','the-way-of-force','beyond-our-borders','weight-of-traditions','tradition-focus','stock-first-memory','food-rights'].includes(S.pending.eventId);
 const narrative=spiritual?`<div class="belief-narrative">${String(ev.text).split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:`<p>${esc(ev.text)}</p>`;
 const closing=S.pending.kind==='predator-incident'?'Le persone agiranno secondo la tua scelta. Ritirarsi o trovare riparo ridurrà il pericolo, ma potrà rallentare il lavoro nei prossimi giorni. Affrontare l’animale lascerà proseguire le attività, esponendo chi interviene a maggiori rischi.':S.pending.kind==='social'&&S.pending.eventId==='institution-selection'?'La scelta stabilirà come si riconoscono le guide, lasciando intatte le direttive del giocatore. Influenzerà l’orientamento della civiltà; l’eventuale piccolo vantaggio all’apprendimento riguarda soltanto attività realmente svolte.':S.pending.kind==='social'&&S.pending.eventId==='tradition-focus'?'La scelta indica quale accordo il popolo discuterà. Non modifica ancora le regole: subito dopo deciderai se conservarlo o riformarlo.':S.pending.kind==='social'&&S.pending.eventId==='food-rights'?'Il cibo disponibile sarà ripartito per età secondo questa consuetudine. Non cambieranno né le scorte totali né le priorità del lavoro; la fame e le nascite dipenderanno dalle razioni ricevute da ciascuna fascia.':S.pending.kind==='social'&&S.pending.eventId==='stock-first-memory'?'Questa è una guida alle Politiche. Tutte le forme di conservazione saranno disponibili, ma solo quella scelta verrà applicata; potrai cambiarla manualmente. Le cure restano regolate da «Cure per tutti». Le scorte protette continuano a deteriorarsi e non vengono aperte automaticamente in caso di fame.':S.pending.kind==='social'&&['the-way-of-force','beyond-our-borders','weight-of-traditions'].includes(S.pending.eventId)?'Le parole scelte oggi potranno essere ricordate, discusse e riconsiderate dalle generazioni future.':S.pending.kind==='social'&&S.pending.eventId==='one-and-many'?'La scelta può introdurre una prima quota comune oppure una precedenza ai cacciatori effettivamente assegnati. Il resto segue il Primo Patto. Nessun cibo viene creato e nessuna direttiva viene modificata.':S.pending.kind==='social'&&S.pending.eventId==='first-pact'?'La scelta stabilirà un diritto alla distribuzione del cibo fra le fasce d’età. Le politiche delle scorte e il razionamento volontario rimangono invariati.':spiritual?'La decisione darà forma a una prima interpretazione. Le pratiche religiose, se nasceranno, saranno scelte in seguito.':'La storia non può proseguire finché non scegli. Le opzioni rischiose restano disponibili.';
 const foodChoices=['pari','giovani','adulti','fragili'];
 const foodOverrides=S.pending.kind==='social'&&S.pending.eventId==='food-rights'?(S.unifiedCatalog?.events?.find(e=>e.id==='primo-boccone')?.foodChoiceRules||{}):null;
 const h=modalShell(kicker,ev.title,`${location}${narrative}<div class="modal-rule"></div>${ev.choices.map(([title,desc,,detail],i)=>{const originalRule=foodOverrides?foodChoices[i]:null;const actualRule=originalRule?(foodOverrides[originalRule]??originalRule):null;const actualNotice=actualRule?`<span class="choice-tech">Regola alimentare effettiva: ${esc(FoodDistributionEngine.label(actualRule))}. ${esc(FoodDistributionEngine.RULES[actualRule].description)}</span>`:'';return `<button class="modal-choice" data-choice="${i}"><strong>${esc(title)}</strong><span>${esc(desc)}</span>${actualNotice}${S.settings.technical&&detail?`<span class="choice-tech">${esc(detail)}</span>`:''}</button>`;}).join('')}<p class="option-desc">${closing}</p>`);
 openModal(h,'event');
}
function acknowledgeDiscovery(){
 const p=S.pending;if(p?.kind!=='registry-discovery')return false;
 const e=S.unifiedCatalog?.events?.find(x=>x.id===p.eventId);
 const r=S.eventLab?.ledger?.[p.ledgerId];
 if(!e||e.delivery!=='discovery'||!r||r.status!=='pending'||r.key!==p.occurrenceKey)return false;
 const next=JSON.parse(JSON.stringify(S));
 next.eventLab.ledger[p.ledgerId]=EventSchedule59.done(r,S.day,null,'discovery');
 next.pending=null;
 try{localStorage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(next));}catch(error){announce('Scoperta non confermata: impossibile salvare.');return false;}
 S=next;
 const speed=ui.previousSpeed??0;ui.previousSpeed=null;
 ui.modal=null;$('overlay').hidden=true;$('closeModal').hidden=false;renderAll();
 if(speed>0)setSpeed(speed);
 return true;
}
function resolveEvent(i){
 const ev=pendingEventData();if(!ev)return;const ch=ev.choices[i];if(!ch)return;
 const outcome=UnifiedEventDispatcher.resolve(S.pending,ev,i,ch);
 if(!outcome.ok){if(outcome.message)announce(outcome.message);return;}
 if(outcome.committed){
  // La fondazione dichiarativa apre subito il riconoscimento, senza avanzare l'alba.
  if(ev.id==='governo-fondazione'&&EventLab.evaluateNow('governo-riconoscimento')){
   renderAll();modalEvent();announce('Scegli come riconoscere le guide.');return;
  }
  // Già completati in unica scrittura: effetto, cronaca, ledger e S.pending=null.
  const speed=ui.previousSpeed??0;ui.previousSpeed=null;
  $('closeModal').hidden=false;ui.modal=null;$('overlay').hidden=true;renderAll();
  if(ev.id==='semi-dimenticati'&&ch[2]==='sperimentare'){
    // Lo sblocco dell'esperimento e' gia' stato salvato dall'Atlante.
    // Apriamo il pannello originale senza creare una seconda interfaccia.
    S.sowingEventPrompt={day:S.day,amount:2};
    save(true);showDirective('coltivazione');
    announce('Scegli dove seminare e quale specie utilizzare: la prova richiede lavoro reale.');
    return;
  }
  if(speed>0)setSpeed(speed);
  announce('Evento del laboratorio completato e salvato (una sola applicazione).');return;
 }
 const pending=outcome.pending;
 const decisionEntry=S.feed.find(f=>f.type==='decisioni'&&f.title===ev.title&&!f.choice);
 if(pending.kind!=='expedition'){if(decisionEntry){decisionEntry.choice=ch[0];decisionEntry.text=`Scelta del giocatore: ${ch[0]}.`;decisionEntry.action=pending.socialResult||ch[1]||null;decisionEntry.resolvedDay=S.day;}
 else note('decisioni',ev.title,`Scelta del giocatore: ${ch[0]}.`,null,pending.socialResult||ch[1]||null);}
 const resumeSpeed=ui.previousSpeed??0;ui.previousSpeed=null; S.pending=null;$('closeModal').hidden=false;ui.modal=null;$('overlay').hidden=true;
 if(pending.kind==='social'&&pending.eventId==='first-voice'&&S.social?.institution?.id&&!S.social?.formative?.institutionSelection){
  S.pending={kind:'social',eventId:'institution-selection',institutionId:S.social.institution.id};
  note('decisioni','Il riconoscimento delle guide','La comunità deve scegliere come riconoscere una guida.');
  // La seconda decisione è consecutiva: al termine deve poter riprendere la velocità precedente.
  if(resumeSpeed>0)ui.previousSpeed=resumeSpeed;
  save(true);renderAll();modalEvent();announce('L’istituzione è stata scelta. Ora stabilisci come riconoscerne le guide.');return;
 }
 if(pending.kind==='social'&&pending.eventId==='stock-first-memory'){
  // Il secondo passaggio del tutorial è il pannello effettivo delle Politiche.
  // La partita resta in pausa finché il giocatore non ha letto la schermata.
  save(true);renderAll();showPolicies(true);
  announce('Tutte le politiche delle scorte sono disponibili. Esamina anche «Cure per tutti».');return;
 }
  const afterExp=pending.kind==='expedition'?S.expeditions.find(e=>e.id===pending.expeditionId):null;if(afterExp&&afterExp.survivors<=0){resolveExpedition(afterExp);S.expeditions=S.expeditions.filter(x=>x.id!==afterExp.id);}save(true);renderAll();activateNextReturnDecision();if(S.expeditionReports.length)showExpeditionReport();else if(!S.pending&&resumeSpeed>0)setSpeed(resumeSpeed);announce(resumeSpeed>0?'La decisione è stata presa. Il tempo riprende alla velocità precedente.':'La decisione è stata presa. La partita resta in pausa.');
}

function expeditionMax(from){
 const r=reg(from);
 // Una comunità non invia oltre il 30% dei presenti in una sola spedizione;
 // il limite logistico sperimentale del prototipo è 12.
 return Math.max(0,Math.min(12,Math.floor(Math.min(r.pop*.30,CivEngine.ensure(r).adults-1))));
}
function expeditionDays(mode){const d=EXP_MODES[mode]||EXP_MODES.ordinaria;return d.travelDays*2+d.searchDays;}
function expeditionCost(mode,crew){return Math.ceil(crew*expeditionDays(mode)*DAILY_RATION)}
function expeditionCostText(cost){return cost<=9?'Poche provviste':cost<=19?'Provviste moderate':cost<=35?'Molte provviste':'Una grande riserva'}
function expeditionWarning(id){const r=reg(id);if(!r||Number(r.knowledge?.pericoli?.level||0)<2)return 'I pericoli reali non sono ancora conosciuti.';const p=DangerEngine.profile(id);if(!p)return 'I pericoli non sono ancora valutabili.';return p.baseIndex>=40?'Le osservazioni indicano condizioni impegnative.':p.baseIndex>=25?'Sono note alcune difficoltà del territorio.':'Non sono emersi grandi pericoli dalle osservazioni.';}
/* v0.72 — viaggio geografico, distinto dalla mappa visualmente allargata.
 * Le distanze sono stime tra baricentri regionali, non sentieri reali:
 * areaKm2 calibra le coordinate dei poligoni; gli intermedi sono solo regioni
 * note e terrestri. Lungo ogni spostamento il rischio usa la regione attraversata.
 * I viaggi già avviati in v0.71 mantengono la durata storica salvata. */
const ROUTE_V072={baseKmDay:20,visualWidthFactor:1.55};
