function showSettings(){const locked=!!S.pending;openModal(modalShell('PREFERENZE · PROTOTIPO','Impostazioni e salvataggi',`<p>Le scelte vengono salvate nel browser quando non esiste una decisione obbligatoria.</p><div class="check-row"><span>Vista tecnica (grafici, formule e dettagli)</span><button class="toggle-switch ${S.settings.technical?'on':''}" data-setting="technical"><i></i></button></div><button class="btn-outline" id="openDeveloperSettings" style="width:100%;margin:9px 0">Modalità sviluppatore</button><button class="btn-outline" id="goMainMenu" style="width:100%;margin:9px 0">Menu principale</button><div class="region-data"><span>Mondo attuale</span><strong>${S.world?.mode==='procedurale'?'Procedurale · '+REGION_DEFS.length+' regioni':'Scenario Excel · 10 regioni'}</strong></div><div class="region-data"><span>Seed</span><strong>${esc(S.world?.seed||'EXCEL-10')}</strong></div><div class="region-data"><span>Origini</span><strong>${esc(OriginEngine.title(S.origin))}</strong></div><button class="btn-outline" id="readOrigin" style="width:100%">Rileggi il prologo</button><div class="check-row"><span>Tutorial automatico nelle nuove partite</span><button id="toggleTutorialPermanent" class="toggle-switch ${TutorialPreference40.enabled()?'on':''}" aria-label="Attiva o disattiva permanentemente il tutorial"><i></i></button></div><button class="btn-outline" id="replayTutorial" style="width:100%;margin-top:9px" ${TutorialPreference40.enabled()?'':'disabled'}>Guide e tutorial</button><div class="modal-rule"></div><div class="region-data"><span>Atlante v4.6 · catalogo unificato</span><strong>${esc(UnifiedCatalog44.status())}</strong></div><div class="modal-actions"><button class="btn-outline" id="exportBtn" ${locked?'disabled':''}>Esporta partita (.json)</button><button class="btn-outline" id="importBtn" ${locked?'disabled':''}>Importa partita</button></div><div class="modal-actions"><button class="btn-danger" id="resetBtn" ${locked?'disabled':''}>Nuova partita / Genera mondo</button><button class="btn-main" data-close="1">Chiudi</button></div><div class="footer-credits">Mio Civ · v1.63.0 CAUSE DEMOGRAFICHE ESPLICITE · Catalogo unico v4.6 · motore v1.61</div>`));}
function animateAuto(){clearInterval(ticker);ticker=null;if(!S.speed)return;const speed=S.speed;const interval=1100/speed;ticker=setInterval(()=>{if(S.expeditionReports.length){showExpeditionReport();return;}if(S.pending){modalEvent();return;}advance(1,true)},interval)}
function pause(remember=true){if(remember&&S.speed>0)ui.lastManualSpeed=S.speed;S.speed=0;clearInterval(ticker);ticker=null;renderSpeed()}
function setSpeed(n){if(S.expeditionReports.length){showExpeditionReport();return;}if(S.pending){modalEvent();return;}n=Number(n)||1;ui.lastManualSpeed=n;S.speed=n;renderSpeed();animateAuto();}
function renderSpeed(){document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('active',Number(b.dataset.speed)===S.speed));$('pauseBtn').classList.toggle('active',!S.speed);$('autoLabel').textContent=S.speed?`Scorre a velocità ×${S.speed}`:'In pausa · la storia aspetta'}
function settleLegacyPending(){
 const p=S.legacyPendingToResolve;
 if(p){
  if(p.kind==='predator-incident'){
   const ch=p.location==='campo'?['Riunire tutti al riparo','','riparo']:['Ritirarsi con prudenza','','ritirata'];
   PredatorIncidentEngine.resolve(p,0,ch);
  }else if(p.kind==='expedition'){
   const e=S.expeditions.find(x=>x.id===p.expeditionId);
   if(e)applyExpeditionEventChoice(e,p,0);
  }else if(p.kind==='abandoned-return'){
   resolveAbandonedReturn(0,p);
  }
  // Una scelta sociale mai effettuata non applica arbitrariamente alcuna norma.
  S.legacyPendingToResolve=null;
 }
 if(S.returnDecisions?.length)activateNextReturnDecision();
}
function tick(){if(S.pending)return false;HarvestEventPriority.tick(S);settleLegacyPending();DemographySeasonEngine.rolloverIfNeeded();CivEngine.syncGlobalMorale();S.day++;EnvironmentEngine.step(S.environment,S.world,S.day);const mcDiagStart=DemographySeasonEngine.snapshot();const mcDiagEventStart=(S.demographySeason?.events||[]).length;SpeciesExperience.beginBreedingDay();DomesticationProgressA.beginDay();const s=season();let severe=false;
 const faunaBefore={};
 for(const [id,r] of Object.entries(S.regions)){
   // Unobserved places continue to change, but information remains at the last observation.
   const d=def(id);
   const resourceBefore=r.pop>0?ResourceMetricsEngine.before(r,id,seasons[s]):null;
   if(r.pop>0)faunaBefore[id]=FaunaMetricsEngine.before(r);
   RegionEngine.tickRegion(r,id,seasons[s]);
   FaunaEngine.tickRegion(r,id);
   if(r.pop<=0){TerritorialCrops.step(r,EXCEL_REGION_MODEL.regions[id]||d,seasons[s]);continue;}
   r.lastObserved=S.day;r.observedFlora=r.flora;
   const outcomes=CivEngine.workRegion(r,id,seasons[s]);
   // Dopo il lavoro effettivo, non prima: la mietitura attinge alla stessa quota.
   const botanicalHarvests=TerritorialCrops.step(r,EXCEL_REGION_MODEL.regions[id]||d,seasons[s]);
   if(r.civ?.last?.lastAlba===S.day)r.civ.last.farming={...r.civ.last.farming,harvest:botanicalHarvests.reduce((n,h)=>n+h.amount,0)};
   for(const h of botanicalHarvests)note('cronaca','Raccolto botanico',`${BotanicalSpeciesCatalog[h.speciesId].name}: ${fmt(h.amount,2)} unità mietute con ${fmt(h.harvestWork,2)} lavoro.`,id);
   if(outcomes?.foodFactor<.5)severe=true;
   HuntingWatch.step(r,outcomes);
   PredatorIncidentEngine.tick(r,id);
   FaunaKnowledgeV138.observeWork(r,id);
   FaunaKnowledgeV138.observeCamp(r,id);
   ResourceMetricsEngine.captureRegion(r,id,resourceBefore);
 }
 // Usura territoriale: le infrastrutture non si trasferiscono con gli abitanti.
 // I campi abbandonati perdono capacità più rapidamente e continuano a invecchiare.
 for(const region of Object.values(S.regions)){
   const civ=CivEngine.ensure(region),inhabited=Number(region.pop)>0;
   if(!inhabited)EquipmentEngine.wearHousing(civ,true);
   InfrastructureTerritorialWear.step(civ,inhabited);
 }
 // Probabilita' valutata sul totale delle prove realmente pagate nell'alba.
 for(const technologyId of TechnologyEngine.finishDay()){
  const technology=TechnologyEngine.definitions[technologyId];
  note('successo',technology.name,'Una nuova tecnica è stata finalmente perfezionata dalla comunità.',null);
  for(const region of Object.values(S.regions)){
   const attempts=region.civ?.last?.experimentation?.results||[];
   const attempt=attempts.find(x=>x.id===technologyId);
   if(attempt)attempt.success=true;
  }
 }
 DomesticationProgressA.finishDay();
 SpeciesExperience.finishBreedingDay();
 ExperienceEngine.captureDay();
 const faunaMoves=FaunaEngine.migrateAll(S.regions);
 // v1.62.55: convivenza reale = alba con abitanti e popolazione animale nella stessa regione.
 // Nessun conteggio retroattivo per salvataggi precedenti; un solo incremento per alba.
 if(!S.speciesCoexistDays||typeof S.speciesCoexistDays!=='object')S.speciesCoexistDays={};
 if(S.speciesCoexistDays._lastDay!==S.day){
  for(const r of Object.values(S.regions||{}))if(Number(r.pop)>0){
   const row=S.speciesCoexistDays[r.id]||(S.speciesCoexistDays[r.id]={});
   for(const [name,p] of Object.entries(r.faunaState?.populations||{}))if(EXCEL_FAUNA_MODEL.species[name]&&Number(p?.value)>=1)row[name]=Math.min(7200,(Number(row[name])||0)+1);
  }
  S.speciesCoexistDays._lastDay=S.day;
 }
 // La popolazione registrata include i trasferimenti conclusi in questa stessa alba.
 for(const [id,before] of Object.entries(faunaBefore))FaunaMetricsEngine.captureRegion(S.regions[id],id,before);
 for(const move of faunaMoves){const target=reg(move.to),d=def(move.to);if(target&&d&&!['avvistamento','conosciuta'].includes(target.faunaKnowledge?.[move.name]||'ignoto')){refreshDynamicKnowledgeState(d,target);target.known=derivedKnownLevel(target);}}
 // Gli spostamenti simulati della fauna non diventano automaticamente avvistamenti nella Cronaca.
 S.morale=CivEngine.worldMorale();
 for(const r of Object.values(S.regions))if(r.pop>0&&r.civ?.last?.stockRestricted){
   if(!S.stockAlerts)S.stockAlerts={};
   const previous=Number(S.stockAlerts[r.id])||0;
   if(S.day-previous>=12||previous===0){S.stockAlerts[r.id]=S.day;
    note('avvisi','FAME: CIBO DISPONIBILE MA PROTETTO',`Gli abitanti di ${displayName(r.id)} non ricevono razioni sufficienti, benché esistano provviste riservate dalla consuetudine «${StockEngine.label(r.civ.last.stockPolicy)}». La popolazione riceve meno della razione stabilita. Apri «Scorte di cibo» per liberare una parte della riserva senza cambiare politica.`,r.id);}
  }
 if(severe&&S.day%12===0)note('avvisi','La fame si avvicina','In un campo mancano le provviste necessarie. Le attività vietate non vengono riattivate automaticamente.',null);
 const mcDiagBeforeJourneys=DemographySeasonEngine.snapshot();
 for(const e of [...S.expeditions]){const finished=processExpeditionDay(e);if(finished){resolveExpedition(e);S.expeditions=S.expeditions.filter(x=>x!==e);}}
 for(const m of [...S.migrations])if(m.end<=S.day){deliverMigration(m);S.migrations=S.migrations.filter(x=>x!==m);}
 for(const t of S.transfers){if(!t.delivered&&t.end<=S.day)deliverTransfer(t);if(t.delivered&&t.returnEnd<=S.day&&!t.returned){const h=reg(t.from),n=Math.max(0,Number(t.carriers)||0);if(h?.pop<=0&&h.abandonedTo)queueAbandonedReturn({type:'transfer',from:t.from,target:h.abandonedTo,people:n,ageManifest:t.ageManifest,started:t.started,tools:{}});else if(h)CivEngine.receivePeople(h,n,t.ageManifest,Math.max(0,S.day-(t.started||S.day)));t.returned=true;if(!movementNotice('carriers-return',{origin:t.to,destination:t.from,region:t.from,detail:`${n} portatori sono tornati in ${displayName(t.from)}.`}))note('cronaca','I portatori sono rientrati',`${n} persone sono tornate in ${displayName(t.from)}.`,t.from);}}S.transfers=S.transfers.filter(t=>!t.returned);
 const mcDiagAfterJourneys=DemographySeasonEngine.snapshot();
 const mcDiagEvents=(S.demographySeason?.events||[]).slice(mcDiagEventStart).map(e=>({type:e.type,count:e.count,regionId:e.regionId,context:e.context}));
 const mcDiagExpected=mcDiagEvents.reduce((n,e)=>n+(e.type==='birth'||e.type==='arrival'?e.count:e.type==='departure'||(e.type!=='transfer'&&Object.hasOwn(S.demographySeason.deaths||{},e.type))?-e.count:0),0);
 const mcDiagActual=mcDiagAfterJourneys.total-mcDiagStart.total;
 if(mcDiagActual!==mcDiagExpected){
   if(!Array.isArray(S.demographyAuditTrace))S.demographyAuditTrace=[];
   S.demographyAuditTrace.push({day:S.day,start:mcDiagStart,beforeJourneys:mcDiagBeforeJourneys,afterJourneys:mcDiagAfterJourneys,events:mcDiagEvents,expectedDelta:mcDiagExpected,actualDelta:mcDiagActual,workDelta:mcDiagBeforeJourneys.total-mcDiagStart.total,journeyDelta:mcDiagAfterJourneys.total-mcDiagBeforeJourneys.total});
   if(S.demographyAuditTrace.length>120)S.demographyAuditTrace.shift();
   console.error('[MioCiv:demography:trace]',S.demographyAuditTrace.at(-1));
 }
 DemographySeasonEngine.recordDay();
 SeasonalNoticeEmitter.winterWarning();
 if(daySeason()===1){SeasonalNoticeEmitter.changed();S.lastGlobalPop=populations();}
 
 SocialEngine.tick();
 EventLab.processDeferred();
 EventAdapter.evaluateNow();
 EventLab.evaluateNow();
 MetricsEngine.capture();
 return !S.expeditionReports.length&&!S.pending;
}
function advance(days,auto=false){
 if(S.expeditionReports.length){showExpeditionReport();return;}
 if(S.pending){modalEvent();return;}
 if(!auto)pause();
 const maximum=Math.min(days,720);
 for(let i=0;i<maximum;i++)if(!tick())break;
 save(true);renderAll();
 if(S.expeditionReports.length)showExpeditionReport();
 else if(S.pending){modalEvent();}
}
function updateMapSubtitle(){let known=Object.values(S.regions).filter(r=>r.known>0).length,inh=Object.values(S.regions).filter(r=>r.pop>0).length;$('mapHeadline').textContent=inh>1?'I fuochi si moltiplicano':known>4?'Le terre prendono forma':'Dove comincia il cammino';$('mapSubline').textContent=`${known} regioni conosciute · ${inh} ${inh===1?'campo abitato':'campi abitati'} · molte storie ancora da scoprire.`}
function renderAll(){renderHeader();renderPriorities();renderRight();updateMapSubtitle();renderMap();if(!$('regionDrawer').hidden)renderDrawer();renderSpeed();renderRegionLab()}
function handleAction(action){closeMenu();switch(action){case'observe':renderDrawer();break;case'explore':showExplore();break;case'rename':showRename();break;case'settle':showSettle();break;case'migrate':showMigrate();break;case'relocate':showRelocateCamp();break;case'transfer':showTransfer();break;case'set-local':{let r=reg(ui.selected);r.local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};renderDrawer();save();break;}case'reset-local':reg(ui.selected).local=null;renderDrawer();save();break;}}
function mapPanBounds(){const worldW=1710,worldH=740,viewW=1100,viewH=740,margin=70;return {minX:Math.min(margin,viewW-worldW*ui.zoom-margin),maxX:margin,minY:Math.min(margin,viewH-worldH*ui.zoom-margin),maxY:margin};}
function constrainMapPan(){const b=mapPanBounds();ui.panX=clamp(ui.panX,b.minX,b.maxX);ui.panY=clamp(ui.panY,b.minY,b.maxY);}
function panZoom(n){const oldZoom=ui.zoom,newZoom=clamp(oldZoom+n,.8,2.2),cx=550,cy=370;ui.panX=cx-(cx-ui.panX)*(newZoom/oldZoom);ui.panY=cy-(cy-ui.panY)*(newZoom/oldZoom);ui.zoom=newZoom;constrainMapPan();$('mapWorld').setAttribute('transform',`translate(${ui.panX} ${ui.panY}) scale(${ui.zoom})`)}
