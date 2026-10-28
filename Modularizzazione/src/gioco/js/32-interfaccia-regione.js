function renderDrawer(){if(!ui.selected){$('regionDrawer').hidden=true;return;}const d=def(ui.selected),r=reg(ui.selected);$('regionDrawer').hidden=false;const k=r.known,knownLevel=['Sconosciuta','Avvistata','Esplorata','Studiata'][k];const descr=k===0?'La comunità non possiede informazioni attendibili su queste terre. Potrebbe inviare degli esploratori.':k===1?`Da lontano si distinguono ${r.observedFlora>=75?'una vegetazione molto fitta':d.type==='Montagna'?'rilievi elevati':d.water>85?'una grande distesa d’acqua':'la forma del territorio'}, ma le risorse e i rischi restano sconosciuti.`:(narrativeRegionStory(d)+' '+environmentNarrative(d,r));let h=`<div class="region-inner"><div class="region-state">${knownLevel.toUpperCase()} · ${esc(observedText(d.id))}</div><h2>${esc(displayName(d.id))}</h2>${S.settings.technical?`<div class="region-sub" data-region-technical-id="${esc(d.id)}">Regione ${esc(d.id.slice(1))} · ${esc(d.type)} · ${esc(EXCEL_REGION_MODEL.regions[d.id]?.clima||d.climate||'Clima non definito')}</div>`:k>1?`<div class="region-sub">${esc(d.type)} ${r.customName?'· Nome assegnato dalla comunità':''}</div>`:''}<div class="region-story">${esc(descr)}</div>`;

 const weather=EnvironmentEngine.read(S.environment,d.id);
 if(weather&&(k>0||S.settings.technical)){
  const descriptions=EnvironmentEngine.observation(weather);
  h+=`<div class="region-block"><h3>Condizioni esterne</h3><p>${esc([descriptions.temperature,descriptions.air,descriptions.precipitation,descriptions.wind].join(' · '))}</p>${S.settings.technical?`<div class="region-data"><span>Temperatura esterna</span><strong>${esc(String(weather.temperatureC))} °C</strong></div><div class="region-data"><span>Umidità relativa dell'aria</span><strong>${esc(String(weather.relativeHumidityPct))}%</strong></div><div class="region-data"><span>Precipitazioni</span><strong>${esc(String(weather.precipitationMm))} mm/alba</strong></div><div class="region-data"><span>Vento</span><strong>${esc(String(weather.windKmh))} km/h</strong></div>`:''}</div>`;
 }

 if(k>0){h+=`<details class="report-disclosure region-knowledge"><summary>QUELLO CHE SAPPIAMO</summary><div class="report-disclosure-body"><div class="knowledge-freshness"><span>Aggiornamento</span><strong>${infoFreshness(d.id)}</strong></div>${KNOWLEDGE_KEYS.map(x=>regionKnowledgeParameterHtml(d,r,x)).join('')}</div></details>`;}
 if(k>=2)h+=ResourceMetricsEngine.panel(d.id);h+=regionCropsDrawerHtml(r);h+=regionAgricultureHistoryHtml(r);if(k>=2||faunaDocumentedLevel(r)>0)h+=FaunaMetricsEngine.panel(d.id);
 if(r.pop>0){const pf=effectivePriorities(d.id),local=!!r.local;h+=`<div class="region-block"><h3>LA COMUNITÀ PRESENTE</h3><div class="region-data"><span>Presenza</span><strong>${d.id==='r1'?'Campo principale':'Campo temporaneo'}</strong></div><div class="region-data"><span>Popolazione</span><strong>${populationInt(r.pop)} persone</strong></div><div class="region-data"><span>Scorte alimentari locali</span><strong class="${r.food<r.pop?'crisis':''}">${S.settings.technical?fmt(r.food,1)+' unità':localFoodStatus(r)}</strong></div><div class="region-data"><span>Autonomia</span><strong>${S.settings.technical?fmt(r.food/(CivEngine.ration(CivEngine.ensure(r))||1),1)+' giorni':localFoodAutonomy(r)}</strong></div><div class="region-data"><span>Legname</span><strong>${S.settings.technical?fmt(r.wood,1):r.wood>15?'Disponibile':'Limitato'}</strong></div><div class="region-data"><span>Morale</span><strong>${moraleText()}</strong></div><div class="region-data"><span>Piante medicinali</span><strong>${fmt(r.medicinal,2)} unità</strong></div><div class="region-data"><span>Persone ferite</span><strong>${HealthEngine.totals(CivEngine.ensure(r)).count}</strong></div><button class="btn-outline" data-open="politiche">Politiche della comunità</button></div><div class="region-block"><h3>DIRETTIVE REGIONALI</h3><div class="region-data"><span>Modalità attiva</span><strong>${local?'Gestione locale':'Eredita dalla civiltà'}</strong></div>${local?localDirectivesHtml(d.id):`<p class="local-desc">Tutte le direttive seguono quelle generali.</p>`}<div class="region-actions"><button class="btn-outline" data-action="${local?'reset-local':'set-local'}">${local?'Ripristina direttive generali':'Attiva gestione locale'}</button></div></div>`;}
 if(r.pop>0)h+=renderHerdOverviewB(r);
 if(r.pop>0)h+=technicalHuntingRegion(d.id);
 let actions=[];if(canExplore(d.id))actions.push(`<button class="btn-main" data-action="explore">${k===0?'Invia esploratori':k===1?'Esplora la regione':'Studia il territorio'}</button>`);if(k>0)actions.push(`<button class="btn-outline" data-action="rename">Rinomina regione</button>`);if(k>=2&&r.pop===0&&!S.migrations.some(m=>m.to===d.id&&m.founding))actions.push(`<button class="btn-outline" data-action="settle">Fonda un campo</button>`);if(r.pop>0){actions.push(`<button class="btn-outline" data-open="smontaggio">Gestisci i ripari del campo</button>`);actions.push(`<button class="btn-danger" data-action="relocate">Abbandona e trasferisci il campo</button>`);}if(r.pop>0&&Object.values(S.regions).filter(x=>x.pop>0).length>1){actions.push(`<button class="btn-outline" data-action="migrate">Trasferisci persone</button>`);actions.push(`<button class="btn-outline" data-action="transfer">Invia risorse</button>`);}if(S.migrations.some(m=>m.to===d.id))actions.push(`<div class="notice">Un gruppo di persone è in viaggio verso questa regione.</div>`);if(S.expeditions.some(x=>x.region===d.id))actions.push(`<div class="notice">✦ Spedizione in corso. Saranno disponibili nuove informazioni al suo ritorno.</div>`);if(r.pop>0&&S.unlocked?.artigianato)actions.push(`<button class="btn-outline" data-open="artigianato">Gestisci l’Artigianato</button>`);if(actions.length)h+=`<div class="region-block"><h3>AZIONI DISPONIBILI</h3><div class="region-actions">${actions.join('')}</div></div>`;if(k===0&&!canExplore(d.id))h+=`<div class="map-hint">Questa regione richiede prima di conoscere una zona confinante.</div>`;h+='</div>';$('regionContent').innerHTML=h;}
function menuRegion(id,x,y){ui.selected=id;renderMap();const r=reg(id),k=r.known;let actions=[['observe','Osserva il territorio',true],['explore',k===0?'Invia esploratori':k===1?'Esplora la regione':'Studia la regione',canExplore(id)],['rename','Rinomina',k>0],['settle','Fonda un campo',k>=2&&r.pop===0&&!S.migrations.some(m=>m.to===id&&m.founding)],['migrate','Trasferisci persone',r.pop>0&&Object.values(S.regions).filter(x=>x.pop>0).length>1],['transfer','Invia risorse',r.pop>0&&Object.values(S.regions).filter(x=>x.pop>0).length>1]];const el=$('contextMenu');el.innerHTML=`<div class="context-header">${esc(displayName(id))}</div>`+actions.map(([a,l,ok])=>`<button class="context-action" data-action="${a}" ${!ok?'disabled':''}>${esc(l)}</button>`).join('');el.hidden=false;el.style.left=`${clamp(x,8,innerWidth-250)}px`;el.style.top=`${clamp(y,8,innerHeight-280)}px`;}
function closeMenu(){$('contextMenu').hidden=true}
function openModal(inner,kind='action'){if(S?.pending&&ui.modal==='event'&&kind!=='event'){modalEvent();return;}ui.modal=kind;$('modalContent').innerHTML=inner;$('overlay').hidden=false;if(kind==='action')$('closeModal').hidden=false;closeMenu()}
function pauseForNarrativeModal(){
 if(ui.previousSpeed===null)ui.previousSpeed=S.speed;
 ui.resumeOnClose=true;
 pause();
}
function resumeAfterNarrativeModal(){
 if(!ui.resumeOnClose||S.pending||ui.reportOpen)return;
 const speed=ui.previousSpeed??0;
 ui.previousSpeed=null;ui.lastManualSpeed=1;ui.resumeOnClose=false;
 if(speed>0)setSpeed(speed);
}
function closeModal(){
 // Una decisione o un resoconto comparsi mentre era aperta un'azione restano in attesa.
 // La finestra corrente viene chiusa solo dall'utente, poi si apre la notifica rimandata.
 if(ui.modal==='event'||ui.reportOpen)return;
 if(ui.modal==='origin'){S.origin.seen=true;ui.modal=null;$('overlay').hidden=true;$('closeModal').hidden=false;save();if(S.day===1&&!WorkTutorial.state().seen)WorkTutorial.start();return;}
 ui.modal=null;$('overlay').hidden=true;
 if(S.expeditionReports?.length){showExpeditionReport();return;}
 if(S.pending){modalEvent();return;}
 resumeAfterNarrativeModal();
}
function contextualCatalogEvent(source,context={}){
 const event=S.unifiedCatalog?.events?.find(e=>e.triggerSource===source);if(!event)return null;
 const render=value=>String(value||'').replaceAll('{{regione}}',context.region?displayName(context.region):'una regione').replaceAll('{{dettaglio}}',context.detail||'').replaceAll('{{origine}}',context.origin?displayName(context.origin):'').replaceAll('{{destinazione}}',context.destination?displayName(context.destination):'');
 return {event,title:render(event.title),text:render(event.text),choices:(event.choices||[]).map(c=>[render(c.label),render(c.description),c.id])};
}
function movementNotice(kind,context={}){
 const found=contextualCatalogEvent('movement.notice.completed',{...context,detail:context.detail||''});if(!found)return false;note('cronaca',found.title,found.text,context.destination||context.region||null);return true;
}
function expeditionReport(title,description,region,severity){
 const editorial=contextualCatalogEvent('expedition.report.completed',{region,detail:description}),finalTitle=editorial?.title||title,finalDescription=editorial?.text||description;
 note(severity==='danger'?'avvisi':'cronaca',finalTitle,finalDescription,region);
 const feedId=S.feed[0]?.id||null;S.expeditionReports.push({title:finalTitle,description:finalDescription,region,severity,day:S.day,feedId,originalTitle:title,originalDescription:description,presentation:editorial?.event?.presentation||null});
}
function speciesPlural(name){const map={Topo:'Topi',Coniglio:'Conigli',Cervo:'Cervi',Cinghiale:'Cinghiali',Lupo:'Lupi',Volpe:'Volpi',Orso:'Orsi',Capra:'Capre',Mucca:'Mucche',Renna:'Renne',Cavallo:'Cavalli',Bisonte:'Bisonti',Cammello:'Cammelli',Elefante:'Elefanti',Leone:'Leoni',Leopardo:'Leopardi',Tigre:'Tigri',Gazzella:'Gazzelle',Ghepardo:'Ghepardi'};return map[name]||name;}
function faunaAbundanceWord(regionId,name){const p=reg(regionId)?.faunaState?.populations?.[name]?.value||0,d=EXCEL_REGION_MODEL.regions[regionId],density=d?.areaKm2?p/d.areaKm2:0,feminine=new Set(['Capra','Mucca','Renna','Volpe','Gazzella','Tigre','Lepre Artica']);const words=density>=5?['numerosi','numerose']:density>=1?['diversi','diverse']:density>=.1?['alcuni','alcune']:['pochi','poche'];return words[feminine.has(name)?1:0];}
function faunaTracksNarrative(regionId,names){const large=names.filter(n=>(EXCEL_FAUNA_MODEL.species[n]?.resaCibo||0)>=4),small=names.filter(n=>!large.includes(n));const parts=[];if(small.length)parts.push('numerose tracce di piccoli animali');if(large.length)parts.push('impronte e passaggi lasciati da animali di grandi dimensioni');return parts.length?`La fauna appare ben presente: sono state raccolte ${parts.length===2?parts[0]+', insieme a '+parts[1]:parts.join(' e ')}, anche se le specie non sono ancora state identificate con sicurezza.`:'La spedizione ha raccolto indizi della presenza di animali, senza riuscire a identificarli.';}
function faunaNarrative(regionId,names,tracks=0){const parts=names.map(n=>`${faunaAbundanceWord(regionId,n)} ${speciesPlural(n)}`),list=parts.length<=1?(parts[0]||''):parts.length===2?parts.join(' e '):parts.slice(0,-1).join(', ')+' e '+parts.at(-1);const base=list?`il gruppo ha identificato la presenza di ${list} tra le specie della regione`:'non sono state identificate specie con certezza';return tracks?`${base}. ${tracks===1?'Rimane una serie':'Rimangono '+tracks+' serie'} di impronte non identificate`:base;}
function reportPhrase(text,key){
 let t=String(text||'').replace(/\s+/g,' ').trim().replace(/[.]+$/,'');if(!t)return '';
 const adj={Montagna:'montuoso',Pianura:'pianeggiante',Prateria:'di prateria',Collina:'collinare',Palude:'paludoso',Costa:'costiero',Deserto:'desertico',Tundra:'di tundra'};
 for(const [raw,a] of Object.entries(adj)){t=t.replace(new RegExp(`un territorio ${raw}(?![a-zà-ù])`,'ig'),`un territorio ${a}`).replace(new RegExp(`appare ${raw}(?![a-zà-ù])`,'ig'),`appare ${a}`).replace(new RegExp(`è ${raw}(?![a-zà-ù]),`,'ig'),`è ${a},`);}
 if(key==='territorio')t=t.replace(/^La regione è /i,'la regione appare ').replace(/^Da lontano si riconosce /i,'da lontano si distingue ');
 if(key==='percorsi')t=t.replace(/^Il territorio è /i,'il territorio risulta ').replace(/^Sono stati individuati /i,'sono stati individuati ');
 if(key==='acqua')t=t.replace(/^Sono presenti /i,'sono presenti ').replace(/^Non sono emerse /i,'non sono emerse ');
 if(key==='flora')t=t.replace(/Alimenti vegetali ([^;]+); foraggio ([^;]+); legname ([^;]+); piante medicinali (.+)/i,'la vegetazione offre alimenti $1, foraggio $2, legname $3 e piante medicinali $4').replace(/^La vegetazione /i,'la vegetazione ');
 if(key==='fauna'){const m=t.match(/^Specie osservate:\s*([^.]*)\.?\s*(?:Restano?\s+(\d+)\s+serie di impronte non identificate\.?)?$/i);if(m){const names=m[1].split(',').map(x=>x.trim()).filter(Boolean);t=faunaNarrative(window.__reportRegionId||ui.selected,names,Number(m[2])||0);}t=t.replace(/^Non sono stati raccolti (?:segni|indizi) attendibili di fauna/i,'non sono stati raccolti indizi sufficientemente chiari per identificare la fauna presente').replace(/^Sono state rilevate/i,'sono state rilevate');}
 if(key==='materiali')t=t.replace(/^I materiali /i,'i materiali ');if(key==='pericoli')t=t.replace(/^Il terreno /i,'il terreno ');
 return t.charAt(0).toLowerCase()+t.slice(1);
}
function naturalSentences(items){const clean=items.filter(Boolean).map(x=>x.charAt(0).toUpperCase()+x.slice(1));if(!clean.length)return '';if(clean.length===1)return clean[0];if(clean.length===2)return `${clean[0]}. ${clean[1]}`;return `${clean.slice(0,-1).join('. ')}. Infine, ${clean.at(-1).charAt(0).toLowerCase()+clean.at(-1).slice(1)}`;}
function regionNamingReason(id,report){const d=def(id),r=reg(id),name=report?.communicatedName||officialRegionName(id);if(!d||!name)return '';
 const given=name===(String(d.name||'').replace(/\s+\d+$/,''));
 const rState=reg(id),m=EXCEL_REGION_MODEL.regions[id],theme=d.namingTheme||'generic';const reasons={
  routes:'I collegamenti riconosciuti hanno permesso di attraversare il territorio in diverse direzioni',
  grass:'Le distese erbose osservate hanno caratterizzato il viaggio',
  forest:'La vegetazione arborea osservata è un tratto riconoscibile di queste terre',
  water:'La presenza delle acque interne ha segnato il cammino degli esploratori',
  sparse:'La vegetazione rada caratterizza il paesaggio',
  cold:'Le condizioni climatiche fredde hanno segnato il viaggio',
  arid:'L’aridità è uno degli aspetti più riconoscibili della regione',
  wet:'La forte piovosità caratterizza queste terre',
  fauna:'Le tracce animali osservate hanno ispirato un nome',
  species:'Gli animali riconosciuti durante l’esplorazione hanno ispirato la denominazione',
  generic:'La conformazione generale del territorio ha ispirato la denominazione'};
 const reason=given?(reasons[theme]||reasons.generic):'';
 return reason?`${reason}. Per ricordare queste caratteristiche, gli esploratori hanno proposto il nome «${name}».`:`Gli esploratori hanno proposto di chiamare questa terra «${name}», prendendo spunto da ciò che hanno osservato.`;
}
function expeditionNarrativeSummary(r,d){window.__reportRegionId=r.region;
 const objective=(EXP_OBJECTIVES[d.objective]||EXP_OBJECTIVES.generale).label.toLowerCase(),depth=(EXP_DEPTH[d.depth]||EXP_DEPTH.ordinaria).label.toLowerCase(),duration=d.duration||0,survivors=Number(d.survivors??0),crew=Number(d.crew??survivors),injured=Number(d.injured||0),losses=Math.max(0,crew-survivors);
 if(survivors===0)return `Dopo ${elapsedAlbe(duration)} dalla partenza, nessuno degli esploratori inviati verso ${displayName(r.region)} ha fatto ritorno. La comunità non conosce le cause della loro scomparsa e non ha ricevuto alcuna notizia sulle osservazioni raccolte.`;
 const journey=losses?`Non tutti hanno fatto ritorno: il gruppo ha perso ${losses} ${losses===1?'persona':'persone'}.`:injured?`Tutti sono rientrati, ma ${injured} ${injured===1?'persona è ferita':'persone sono ferite'}.`:'Il gruppo è rientrato al completo e senza feriti.';
 const oldFirst=(d.knowledgeBefore?.territorio?.level||0)===0&&(d.knowledgeChanges||[]).some(x=>x.key==='territorio');
 const introduced=d.nameIntroduced===undefined?oldFirst:Boolean(d.nameIntroduced),namePart=introduced?regionNamingReason(r.region,d):'';
 const nameOfPlace=introduced?'una regione fino ad allora senza nome':(d.communicatedName||displayName(r.region));
 const allChanges=d.knowledgeChanges||[],concreteFauna=(d.newTracks||[]).length||(d.newFauna||[]).length;
 const changed=allChanges.filter(x=>!(concreteFauna&&x.key==='fauna')&&x.narrativeChanged!==false&&normalizeReportText(x.beforeText||d.narrativesBefore?.[x.key])!==normalizeReportText(x.afterText||d.knowledgeNarratives?.[x.key])).map(x=>({key:x.key,text:reportPhrase(x.afterText||d.knowledgeNarratives?.[x.key]||x.text,x.key)})).filter(x=>x.text);
 // Il paesaggio viene descritto una sola volta: il foraggio si integra nel territorio.
 const territoryInChanges=changed.some(x=>x.key==='territorio'),floraInChanges=changed.some(x=>x.key==='flora'),forageText=d.landscapeForageText||forageLandscapeText(def(r.region),reg(r.region));
 const combined=changed.map(x=>{
   if(x.key==='territorio'&&floraInChanges&&(d.knowledgeSnapshot?.flora?.level||0)>=1){
    const base=x.text.replace(/[.]+$/,''),terrain=EXCEL_REGION_MODEL.regions[r.region]?.terreno,forageLevel=abundanceLevel((d.vegetationSnapshot?.forage)??observedVegetationProfile(reg(r.region)).forage);
    if(['Pianura','Prateria'].includes(terrain)&&forageLevel>=4&&/, con clima /i.test(base))return base.replace(/, con clima /i,`, ${forageLevel>=5?'ricoperta da un florido manto erboso':'caratterizzata da ampie distese erbose'}, con clima `);
    return `${base}. ${forageText}`;
   }
   if(x.key==='flora'&&territoryInChanges)return d.floraWithoutForage||floraNarrative(def(r.region),reg(r.region),d.knowledgeSnapshot?.flora?.level||0,true);
   return x.text;
 });
 let result='';
 if(combined.length)result=` ${combined.map(t=>{const value=t.trim().replace(/[.]+$/,'');return value.charAt(0).toUpperCase()+value.slice(1);}).join('. ')}.`;
 else if(d.learned){
  const key={generale:'territorio',percorsi:'percorsi',acqua:'acqua',flora:'flora',fauna:'fauna',materiali:'materiali',pericoli:'pericoli'}[d.objective]||'territorio',current=reportPhrase(d.knowledgeNarratives?.[key],key),before=reportPhrase(d.narrativesBefore?.[key],key);
  result=current&&current!==before?` ${current.charAt(0).toUpperCase()+current.slice(1).replace(/[.]+$/,'')}.`:' La missione ha confermato quanto era già noto, senza produrre nuove scoperte decisive.';
 }else result=' Le osservazioni raccolte non sono state sufficienti a modificare stabilmente la conoscenza della regione.';
 if(d.objective==='generale'&&!changed.some(x=>x.key==='fauna')&&!(d.newFauna||[]).length&&!(d.newTracks||[]).length){const faunaLevel=d.knowledgeSnapshot?.fauna?.level||0,resultFauna=faunaLevel>0?reportPhrase(d.knowledgeNarratives?.fauna,'fauna'):'la spedizione non ha raccolto osservazioni attendibili sulla fauna';if(resultFauna&&!normalizeReportText(result).includes(normalizeReportText(resultFauna)))result+=` ${resultFauna.charAt(0).toUpperCase()+resultFauna.slice(1).replace(/[.]+$/,'')}.`;}
 const newlyTracked=d.newTracks||[],newlySeen=d.newFauna||[];if(newlyTracked.length&&!newlySeen.length)result+=` ${faunaTracksNarrative(r.region,newlyTracked)}`;
 const newFaunaAlreadyTold=newlySeen.length&&newlySeen.every(n=>normalizeReportText(result).includes(speciesPlural(n).toLowerCase())||normalizeReportText(result).includes(String(n).toLowerCase()));
 if(newlySeen.length&&!changed.some(x=>x.key==='fauna')&&!newFaunaAlreadyTold)result+=` ${faunaNarrative(r.region,newlySeen,0).charAt(0).toUpperCase()+faunaNarrative(r.region,newlySeen,0).slice(1)}.`;
 if(d.objective==='fauna'&&d.knowledgeNarratives?.fauna){const fauna=reportPhrase(d.knowledgeNarratives.fauna,'fauna'),alreadyTold=changed.some(x=>x.key==='fauna')||newlySeen.length||normalizeReportText(result).includes(normalizeReportText(fauna));if(fauna&&!alreadyTold)result+=` Sul piano della fauna, ${fauna}.`;}
 const extra=d.discoveries?.length?` Durante il viaggio il gruppo ha anche riferito ${d.discoveries.map(x=>String(x).replace(/[.]+$/,'')).join(', ')}.`:'';
 const intro=`Dopo ${elapsedAlbe(duration)}, la spedizione inviata per ${objective} ${depth} è tornata da ${nameOfPlace}. ${journey} ${seasonalJourneyContext(d,r.region)}`;
 // Il nome compare soltanto dopo la descrizione del luogo; mai nell'apertura del primo rapporto.
 const findings=result.trim(),chunks=findings.split(/(?<=\.)\s+/);
 const firstReportSentence=chunks.length?chunks.shift():'';
 return `${intro}${firstReportSentence?' '+firstReportSentence:''}${namePart?' '+namePart:''}${chunks.length?' '+chunks.join(' '):''}${extra}`.replace(/\s+/g,' ').trim();
}

function showExpeditionReport(){
 if(!S.expeditionReports?.length)return false;
 if(ui.modal&&ui.modal!=='report'){
  pauseForNarrativeModal();ui.resumeOnClose=false;announce('È arrivato un resoconto. Verrà mostrato dopo la finestra corrente.');return false;
 }
 pauseForNarrativeModal();ui.reportOpen=true;$('closeModal').hidden=true;
 const r=S.expeditionReports[0],d=r.data||{},critical=r.severity==='danger';
 const decisions=(d.log||[]).filter(x=>x.type==='decisione');
 const journey=(d.log||[]).filter(x=>x.type!=='decisione'),regionalHistory=(S.expeditionArchive||[]).filter(x=>x.region===r.region).sort((a,b)=>a.day-b.day),completeJourney=regionalHistory.flatMap((x,idx)=>(x.data?.log||[]).filter(y=>y.type!=='decisione').map(y=>({...y,expeditionDay:x.day,expeditionIndex:idx+1})));
 const findings=d.discoveries?.length?d.discoveries:['nessuna scoperta confermata'];
 const narrative=NativeSlots.apply('resoconto-spedizione/intro',expeditionNarrativeSummary(r,d));
 if(d.survivors===0){openModal(modalShell('AVVISO · SPEDIZIONE SCOMPARSA',r.title,`<div class="expedition-narrative-lead"><p>${esc(narrative)}</p></div><p class="option-desc">Nessun resoconto dettagliato è disponibile: non è tornato alcun testimone. Provviste affidate alla partenza: ${fmt(Number(d.initialFood??0),1)} Cibo.</p><div class="modal-actions"><button class="btn-main" id="ackExpedition">Ho capito</button></div>`),'report');return true;}
 const body=`<div class="expedition-narrative-lead"><p>${esc(narrative)}</p></div>
 ${S.settings.technical&&Number.isFinite(d.riskPressure)?`<details class="report-disclosure"><summary>PRESSIONE DI RISCHIO · SOLO VISTA TECNICA</summary><div class="report-disclosure-body"><div class="region-data"><span>Pressione finale accumulata</span><strong>${fmt(d.riskPressure,2)} punti</strong></div><div class="region-data"><span>Giorni misurati</span><strong>${d.riskDays||0}</strong></div><div class="region-data"><span>Fascia</span><strong>${RiskPressureEngine.band(d.riskPressure).label}</strong></div><p class="option-desc">Pressione accumulata usata come uno dei fattori per attivare eventi coerenti con il territorio.</p></div></details>`:''}
 <details class="report-disclosure expedition-knowledge-detail"><summary>CONOSCENZE REGIONALI · ELENCO DETTAGLIATO</summary><div class="report-disclosure-body">${KNOWLEDGE_KEYS.map(k=>{let text=d.knowledgeNarratives?.[k]||'Nessuna informazione attendibile.';if(k==='fauna'){const known=Object.keys(d.faunaAfter||{}).filter(n=>['avvistamento','conosciuta','studiata'].includes(d.faunaAfter[n]));const tracks=Object.values(d.faunaAfter||{}).filter(v=>v==='tracce').length;text=known.length?faunaNarrative(r.region,known,tracks):tracks?(tracks===1?'È stata rilevata una serie di impronte non ancora identificata.':'Sono state rilevate più serie di impronte non ancora identificate.'):'Non esistono informazioni attendibili.';}return `<div class="exp-card"><h3>${KNOWLEDGE_LABELS[k]} - ${knowledgeLevelText(d.knowledgeSnapshot?.[k]?.level||0)}</h3><p>${esc(text)}</p></div>`;}).join('')}<div class="report-section compact"><h3>ALTRE SCOPERTE RIFERITE</h3><ul class="report-list">${findings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></details>
 <details class="report-disclosure"><summary>DECISIONI PRESE · ${decisions.length}</summary><div class="report-disclosure-body">${decisions.length?`<ul class="report-list">${decisions.map(x=>`<li>${dayLabel(x.day)}: ${esc(x.text)}</li>`).join('')}</ul>`:'<p class="option-desc">Nessuna decisione straordinaria.</p>'}</div></details>
 <details class="report-disclosure"><summary>CRONACA COMPLETA · ${regionalHistory.length} SPEDIZION${regionalHistory.length===1?'E':'I'}</summary><div class="report-disclosure-body"><div class="report-section compact"><h3>PREPARAZIONE</h3><div class="region-data"><span>Obiettivo</span><strong>${esc((EXP_OBJECTIVES[d.objective]||EXP_OBJECTIVES.generale).label)}</strong></div><div class="region-data"><span>Profondità</span><strong>${esc((EXP_DEPTH[d.depth]||EXP_DEPTH.ordinaria).label)}</strong></div><div class="region-data"><span>Provviste iniziali</span><strong>${esc(d.supply==='nessuna'?'Nessuna':(EXP_SUPPLIES[d.supply]||EXP_SUPPLIES.moderate).label)} · ${fmt(Number(d.initialFood??d.foodAllocated??0),1)} Cibo</strong></div><div class="region-data"><span>Durata</span><strong>${elapsedAlbe(d.duration||0)}</strong></div></div><div class="report-section compact"><h3>ESITO DEL GRUPPO</h3><div class="region-data"><span>Partiti</span><strong>${d.crew??'—'}</strong></div><div class="region-data"><span>Rientrati</span><strong>${d.survivors??'—'}</strong></div><div class="region-data"><span>Condizione</span><strong>${d.injured?`${d.injured} feriti`:'Nessun ferito'}</strong></div>${S.settings.technical?`<div class="region-data"><span>Cibo raccolto durante la missione</span><strong>${fmt(d.foraged||0,2)} unità</strong></div>${(d.foragingSessions||[]).map(f=>`<div class="region-data"><span>Sosta di ricerca cibo (${fmt(f.days,0)} albe)</span><strong>${fmt(f.found,2)} raccolto / ${fmt(f.consumed,2)} consumato · saldo ${fmt(f.balance,2)}</strong></div>`).join('')}`:''}</div>${completeJourney.length?completeJourney.map(x=>`<div class="exp-entry ${esc(x.type||'evento')}"><div class="exp-entry-time">Spedizione ${x.expeditionIndex}<br>${dayLabel(x.day)}</div><div class="exp-entry-text">${esc(x.text)}</div></div>`).join(''):'<p class="option-desc">Nessuna voce registrata.</p>'}</div></details>
 <div class="notice">${critical?'La spedizione ha avuto conseguenze gravi per la comunità.':'Le notizie sono arrivate al campo e sono entrate nella conoscenza della civiltà.'}</div><div class="modal-actions">${d.survivors>0?'<button class="btn-outline" id="continueExpedition">Continua a esplorare</button>':''}<button class="btn-main" id="ackExpedition">Ho capito</button></div>`;
 openModal(modalShell(critical?'AVVISO · RICOGNIZIONE':'RESOCONTO · RICOGNIZIONE',r.title,body),'report');return true;
}
function continueExploringRegion(){if(!ui.reportOpen||!S.expeditionReports?.length)return;const id=S.expeditionReports[0].region;S.expeditionReports.shift();ui.reportOpen=false;$('closeModal').hidden=false;ui.modal=null;$('overlay').hidden=true;ui.selected=id;save();renderAll();showExplore();}
function acknowledgeExpeditionReport(){
 if(!ui.reportOpen)return;
 S.expeditionReports.shift();ui.reportOpen=false;$('closeModal').hidden=false;
 ui.modal=null;$('overlay').hidden=true;save();renderAll();
 if(S.expeditionReports.length)showExpeditionReport();
 else if(S.pending){ui.resumeOnClose=false;modalEvent();}
 else resumeAfterNarrativeModal();
}
function modalShell(kicker,title,body){return `<div class="modal-kicker">${esc(kicker)}</div><h2 id="modalTitle">${esc(title)}</h2>${body}`}
function demographicReportDetails(report){if(!report)return '';
 const d=report.deaths||{},summary=[['Popolazione all’inizio',report.startingPopulation],['Nascite',report.births],['Morti naturali',d.natural],['Morti per fame',d.hunger],['Morti per esposizione',d.exposure],['Morti per ferite',d.wounds],['Morti durante incontri con predatori',d.predator],['Morti durante viaggi e spedizioni',d.journey],['Morti durante trasferimenti',d.transfer],['Morti durante migrazioni',d.migration],['Morti per incidenti durante il lavoro',d['work-accident']],['Arrivi netti registrati',report.arrivals],['Partenze o perdite registrate',report.departures],['Aumento non classificato',report.unknownIncrease],['Diminuzione non classificata',report.unknownDecrease],['Popolazione alla fine',report.endingPopulation]];
 const regional=Object.entries(report.regions||{}).filter(([id,r])=>r.start||r.end||r.births||r.deaths||r.transfersIn||r.transfersOut).map(([id,r])=>'<div class="region-data"><span>'+esc(displayName(id))+'</span><strong>'+esc(String(r.start))+' → '+esc(String(r.end))+(r.transfersIn||r.transfersOut?' · trasferimenti +'+esc(String(r.transfersIn||0))+' / −'+esc(String(r.transfersOut||0)):'')+'</strong></div>').join('');const human='<details class="demography-details"><summary>Dettagli della stagione</summary><div class="region-data-list">'+summary.filter(x=>Number(x[1])!==0||x[0].includes('Popolazione')).map(([label,value])=>'<div class="region-data"><span>'+esc(label)+'</span><strong>'+esc(String(Math.round(Number(value)||0)))+'</strong></div>').join('')+(regional?'<h4>Distribuzione fra i campi</h4>'+regional:'')+((Number(report.startingTravellers)||0)||(Number(report.endingTravellers)||0)?'<h4>Persone fuori dai campi</h4><div class="region-data"><span>In viaggio, spedizione o migrazione</span><strong>'+esc(String(Math.round(Number(report.startingTravellers)||0)))+' → '+esc(String(Math.round(Number(report.endingTravellers)||0)))+'</strong></div>':'')+'</div></details>';
 if(!S.settings.technical)return human;
 const totalDeaths=Object.values(d).reduce((sum,value)=>sum+(Number(value)||0),0),natural=(Number(report.births)||0)-totalDeaths,migration=(Number(report.arrivals)||0)-(Number(report.departures)||0),unknownIncrease=Number(report.unknownIncrease)||0,unknownDecrease=Number(report.unknownDecrease)||0,expected=(Number(report.startingPopulation)||0)+natural+migration+unknownIncrease-unknownDecrease,unexplained=Number.isFinite(report.unexplainedDifference)?report.unexplainedDifference:(Number(report.endingPopulation)||0)-expected,origins=Object.entries(report.woundDeathOrigins||{}).map(([k,v])=>`${k}: ${v}`).join(' · ')||'nessuna';
 const technical='<details class="demography-details technical"><summary>Dati tecnici del calcolo</summary><div class="region-data-list"><div class="region-data"><span>Anno · stagione</span><strong>'+esc(String(report.year))+' · '+esc(String(report.season))+'</strong></div><div class="region-data"><span>Intervallo</span><strong>Albe '+esc(String(report.startDay))+'–'+esc(String(report.endDay))+'</strong></div><div class="region-data"><span>Nascite registrate</span><strong>'+esc(String(Math.round(Number(report.births)||0)))+'</strong></div><div class="region-data"><span>Arrivi esterni registrati</span><strong>'+esc(String(Math.round(Number(report.arrivals)||0)))+'</strong></div><div class="region-data"><span>Aumento non classificato</span><strong>'+esc(String(Math.round(unknownIncrease)))+'</strong></div><div class="region-data"><span>Diminuzione non classificata</span><strong>'+esc(String(Math.round(unknownDecrease)))+'</strong></div><div class="region-data"><span>Morti per causa ignota</span><strong>'+esc(String(Math.round(Number(d.unknown)||0)))+'</strong></div><div class="region-data"><span>Saldo naturale</span><strong>'+esc((natural>=0?'+':'')+String(Math.round(natural)))+'</strong></div><div class="region-data"><span>Saldo migratorio registrato</span><strong>'+esc((migration>=0?'+':'')+String(Math.round(migration)))+'</strong></div><div class="region-data"><span>Variazione complessiva</span><strong>'+esc(((report.net||0)>=0?'+':'')+String(Math.round(report.net||0)))+'</strong></div><div class="region-data"><span>Differenza non spiegata</span><strong>'+esc((unexplained>=0?'+':'')+String(Math.round(unexplained)))+'</strong></div><div class="region-data"><span>Origine morti per ferita</span><strong>'+esc(origins)+'</strong></div></div></details>';
 return human+technical;
}
function showFeedEvent(id){
 const f=S.feed.find(x=>x.id===id);if(!f)return;
 pauseForNarrativeModal();
 const labels={cronaca:'CRONACA',avvisi:'AVVISO',decisioni:'DECISIONE'};
 const regionName=f.region?displayName(f.region):'';
 const location=f.region?`<div class="region-data"><span>Luogo</span><strong>${esc(regionName)}</strong></div>`:'';
 const choice=f.choice?`<div class="notice"><strong>Scelta del giocatore</strong><br>${esc(f.choice)}</div>`:'';const action=f.action?`<div class="notice"><strong>Conseguenza prevista</strong><br>${esc(f.action)}</div>`:'';
 const regionButton=f.region?`<button class="btn-outline" data-view-region="${esc(f.region)}">Vai alla regione</button>`:'';
 const expeditionNarrative=f.expeditionData?`<div class="expedition-narrative-lead"><p>${esc(expeditionNarrativeSummary({region:f.expeditionRegion||f.region},f.expeditionData))}</p></div>`:'';
 const demographicReport=(S.demographyReports||[]).find(r=>r.feedId===f.id)||(f.title==='La vita segue il suo corso'?(S.demographyReports||[]).findLast(r=>r.endDay===f.day):null),demographyDetails=demographicReportDetails(demographicReport);
 const body=`<div class="region-data"><span>Quando</span><strong>${esc(dateText(f.day))}</strong></div>${location}<div class="modal-rule"></div>${expeditionNarrative||`<p>${esc(chronicleText(f.text))}</p>`}${demographyDetails}${choice}${action}<div class="modal-actions">${regionButton}<button class="btn-main" data-close="1">Chiudi</button></div>`;
 openModal(modalShell(labels[f.type]||'MEMORIA',f.title,body));
}
function openRegionFromEvent(id){
 if(!id||!reg(id))return;
 ui.modal=null;$('overlay').hidden=true;showRegion(id);resumeAfterNarrativeModal();
}
/* v0.73 — La configurazione dell'Artigianato viene dalle stesse strutture
 * usate da EquipmentEngine.craft. Nessuno sblocco tecnologico è modificato.
 * Le produzioni ancora bloccate non sono modificabili neppure dal laboratorio. */
const CRAFT_NAMES={raccolta:'Raccolta',caccia:'Caccia',artigianato:'Artigianato',estrazione:'Estrazione',esplorazione:'Esplorazione',coltivazione:'Coltivazione',pesca:'Pesca',allevamento:'Allevamento',ripari:'Ripari elementari',abitazioni:'Abitazioni rudimentali',consolidate:'Abitazioni consolidate',specializzate:'Abitazioni specializzate',stoccaggio:'Stoccaggio',contenimento:'Contenimento'};
function availableCraftCategories(){return EquipmentEngine.keys.filter(k=>S.unlocked?.[k]);}
function craftingStockDescription(n){return n<.01?'Assenti':n<2?'Pochissime':n<6?'Limitate':n<15?'Disponibili':'Ben fornite';}
/* v1.11: grafici costruiti solo dai dati delle produzioni effettivamente registrate. */
const TECH_PIE_COLORS=['#527861','#bd8652','#708b9d','#a15f51','#8c78a0','#ac9c5f','#608a87','#b97878','#947b57','#6c8c69'];
function techProductionRows(kind,regionId=null){
 const settlements=regionId?[reg(regionId)].filter(Boolean):Object.values(S.regions).filter(r=>r.pop>0);
 const totals={};
 for(const r of settlements){
  const last=r.civ?.last||{};
  const data=kind==='hunt'?last.huntBySpecies:kind==='harvest'?last.harvestByType:
   kind==='craft'?last.equipment?.equipmentProduction:kind==='extraction'?last.extractionByType:null;
  if(!data||typeof data!=='object')continue;
  for(const [key,v] of Object.entries(data)){const n=Math.max(0,Number(v)||0);if(n>0)totals[key]=(totals[key]||0)+n;}
 }
 const names={...GOODS,...CRAFT_NAMES,materiali:'Materiali comuni',argilla:'Argilla',pietra:'Pietra'};
 return Object.entries(totals).map(([key,value])=>({label:names[key]||key,value})).sort((a,b)=>b.value-a.value);
}
function techPiePanel(title,rows,unit='unità',scope='Tutti gli insediamenti'){
 if(!S.settings.technical)return '';
 const list=rows.filter(x=>Number.isFinite(x.value)&&x.value>1e-10),total=list.reduce((sum,x)=>sum+x.value,0);
 const header=`<div class="tech-pie-panel"><h3>${esc(title)}</h3><div class="tech-pie-period">Ultima alba simulata · ${esc(scope)} · ${esc(unit)} · quantità effettivamente registrate</div>`;
 if(!total)return header+`<div class="tech-pie-empty">Nessuna produzione registrata nell'ultima alba. Avanza il tempo per visualizzare le proporzioni.</div></div>`;
 let pieces='';let offset=0;const radius=60,cx=76,cy=76;
 for(let i=0;i<list.length;i++){
  const portion=list[i].value/total,from=offset*2*Math.PI-Math.PI/2,to=(offset+portion)*2*Math.PI-Math.PI/2;
  const color=TECH_PIE_COLORS[i%TECH_PIE_COLORS.length];
  if(portion>.999999){pieces+=`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${color}"/>`;}
  else{const x1=cx+radius*Math.cos(from),y1=cy+radius*Math.sin(from),x2=cx+radius*Math.cos(to),y2=cy+radius*Math.sin(to);
   pieces+=`<path d="M${cx} ${cy}L${x1.toFixed(3)} ${y1.toFixed(3)}A${radius} ${radius} 0 ${portion>.5?1:0} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}Z" fill="${color}" stroke="#e8dfc9" stroke-width="0.7"/>`;
  }offset+=portion;
 }
 const legend=list.map((x,i)=>`<div class="tech-pie-row"><i class="tech-pie-swatch" style="background:${TECH_PIE_COLORS[i%TECH_PIE_COLORS.length]}"></i><span>${esc(x.label)}</span><strong>${fmt(x.value,3)} · ${fmt(x.value/total*100,1)}%</strong></div>`).join('');
 return header+`<div class="tech-pie-layout"><svg class="tech-pie-svg" viewBox="0 0 152 152" role="img" aria-label="Grafico a torta: ${esc(title)}">${pieces}</svg><div class="tech-pie-list">${legend}</div></div><div class="tech-pie-period" style="margin:9px 0 0">Totale: ${fmt(total,3)} ${esc(unit)}. I valori sono riferiti alle quantità realmente prodotte.</div></div>`;
}
function extractionPriorityHtml(regionId=null){
 const curr=regionId?effectiveExtraction(regionId):S.extraction;
 const metalNames={rame:'Rame',stagno:'Stagno',ferro:'Ferro'};
 const generic=Number(curr.materiali??1),source=regionId?`data-extract-local="${esc(regionId)}"`:'data-extract-global="1"';
 let html=`<div class="craft-line"><div><strong>Materiali comuni</strong><small>Risorse di uso generale ricavate dal territorio e impiegate nelle attività della comunità.</small></div><select class="modal-select" ${source} data-extract-material="materiali">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===generic?'selected':''}>${n||'—'}</option>`).join('')}</select></div>`;
 const clayRegions=Object.values(S.regions).filter(r=>r.pop>0&&ClayEngine.known(r,EXCEL_REGION_MODEL.regions[r.id])),clayVisible=regionId?clayRegions.some(r=>r.id===regionId):clayRegions.length>0,clayPriority=Number(curr.argilla??0);if(clayVisible){const target=regionId?reg(regionId):clayRegions[0],def=EXCEL_REGION_MODEL.regions[target.id],pot=ClayEngine.potential(def),values=clayRegions.map(x=>ClayEngine.potential(EXCEL_REGION_MODEL.regions[x.id])),potText=regionId?ClayEngine.label(pot).toLowerCase():values.length>1?`${ClayEngine.label(Math.min(...values)).toLowerCase()}–${ClayEngine.label(Math.max(...values)).toLowerCase()}`:ClayEngine.label(pot).toLowerCase(),accessText=regionId?` · accessibilità ${fmt(ClayEngine.accessibility(def)*100,0)}%`:'';html+=`<div class="craft-line"><div><strong>Argilla</strong><small>Risorsa naturale lavorabile, utilizzata nelle produzioni e nelle costruzioni che la richiedono.</small></div><select class="modal-select" ${source} data-extract-material="argilla">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===clayPriority?'selected':''}>${n||'—'}</option>`).join('')}</select></div>`;}
 const stoneRegions=Object.values(S.regions).filter(r=>r.pop>0&&StoneEngine.known(r,EXCEL_REGION_MODEL.regions[r.id])),stoneVisible=regionId?stoneRegions.some(r=>r.id===regionId):stoneRegions.length>0,stonePriority=Number(curr.pietra??0);if(stoneVisible){const target=regionId?reg(regionId):stoneRegions[0],def=EXCEL_REGION_MODEL.regions[target.id],pot=StoneEngine.potential(def),values=stoneRegions.map(x=>StoneEngine.potential(EXCEL_REGION_MODEL.regions[x.id])),potText=regionId?StoneEngine.label(pot).toLowerCase():values.length>1?`${StoneEngine.label(Math.min(...values)).toLowerCase()}–${StoneEngine.label(Math.max(...values)).toLowerCase()}`:StoneEngine.label(pot).toLowerCase(),accessText=regionId?` · accessibilità ${fmt(StoneEngine.accessibility(def)*100,0)}%`:'';html+=`<div class="craft-line"><div><strong>Pietra</strong><small>Risorsa minerale destinata alle costruzioni e alle lavorazioni che ne richiedono l’impiego.</small></div><select class="modal-select" ${source} data-extract-material="pietra">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===stonePriority?'selected':''}>${n||'—'}</option>`).join('')}</select></div>`;}
 const saltRegions=Object.values(S.regions).filter(r=>r.pop>0&&r.ecology?.deposits?.sale?.scoperto&&r.ecology.deposits.sale.stock>0&&r.ecology.deposits.sale.accessibilita>0&&r.ecology.deposits.sale.kind!=='brine');
 const saltVisible=regionId?saltRegions.some(r=>r.id===regionId):saltRegions.length>0;
 if(saltVisible){const saltPriority=Number(curr.sale??0);html+=`<div class="craft-line"><div><strong>Sale naturale</strong><small>Deposito salino riconosciuto: raccolta con lavoratori dell'Estrazione e scorte territoriali finite.</small></div><select class="modal-select" ${source} data-extract-material="sale">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===saltPriority?'selected':''}>${n||'—'}</option>`).join('')}</select></div>`;}
 else {html+=`<div class="craft-line extract-row-disabled"><div><strong>Sale naturale · Da individuare</strong><small>Si rende disponibile dopo il riconoscimento di un deposito salino accessibile durante l'esplorazione.</small></div><select class="modal-select" aria-label="Sale non ancora accessibile" disabled><option>—</option></select></div>`;}
 for(const [k,label] of Object.entries(metalNames)){
  html+=`<div class="craft-line extract-row-disabled"><div><strong>${label} · Da scoprire</strong><small>Deposito previsto nell'ecosistema; estrazione non ancora implementata e disattivata.</small></div><select class="modal-select" aria-label="Priorità ${label} bloccata" disabled><option>—</option></select></div>`;
 }
 return html;
}
function showEquipmentPriorities(){
 const inhabited=Object.values(S.regions).filter(region=>region.pop>0);const r=inhabited.find(region=>region.id===ui.selected)||inhabited[0]||null,c=r?CivEngine.ensure(r):null;if(!c){announce('Nessun insediamento abitato disponibile.');return;}
 const select=(kind,k)=>`<select class="modal-select" data-craft-priority="${kind}:${k}">${[0,1,2,3,4].map(n=>`<option value="${n}" ${Number((kind==='equipment'?c.equipmentConfig[k]:c.infrastructureConfig[k]).priority)===n?'selected':''}>${n||'—'}</option>`).join('')}</select>`;
 const rows=availableCraftCategories().map(k=>`<div class="craft-line"><div><strong>${CRAFT_NAMES[k]||k}</strong><small>Disponibili ${fmt(c.tools[k]||0,2)} · Obiettivo ${fmt(c.equipmentConfig[k]?.target||0,2)}</small></div>${select('equipment',k)}</div>`).join('');
 openModal(modalShell('ARTIGIANATO · ATTREZZATURE','Priorità delle attrezzature',`<p>Definisci la priorità secondaria delle singole attrezzature. La priorità generale resta nel pannello Lavori degli artigiani.</p><div class="craft-list">${rows||'<p>Nessuna attrezzatura disponibile.</p>'}</div><div class="modal-actions"><button class="btn-outline" id="backToCraftDirective">← Lavori degli artigiani</button><button class="btn-main" data-close="1">Conferma</button></div>`));
}
function showPeopleNeeds(){
 const camps=Object.values(S.regions).filter(r=>r.pop>0);const pop=camps.reduce((n,r)=>n+r.pop,0),food=camps.reduce((n,r)=>n+Math.max(0,r.food||0),0),ration=camps.reduce((n,r)=>n+CivEngine.ration(CivEngine.ensure(r)),0);
 const clothes=camps.reduce((n,r)=>{const c=CivEngine.ensure(r);return n+(c.clothing?.rudimentary||0)+(c.clothing?.sewn||0)*1.6;},0),housing=camps.reduce((n,r)=>{const i=CivEngine.ensure(r).infrastructure;return n+(i.ripari||0)+(i.abitazioni||0)+(i.consolidate||0)+(i.specializzate||0);},0);
 
 const row=(name,have,need,note)=>`<div class="craft-line"><div><strong>${name}</strong><small>${note}</small></div><b>${fmt(have,1)} / ${fmt(need,1)}</b></div>`;
 openModal(modalShell('COMUNITÀ','Bisogni del popolo',`<p>Quadro riassuntivo dei bisogni materiali correnti della comunità.</p><div class="craft-list">${row('Cibo',food,ration,'Scorta disponibile / fabbisogno di un’alba')}${row('Indumenti',clothes,pop,'Copertura equivalente / popolazione')}${row('Abitazioni',housing,pop,'Capacità complessiva / popolazione')}</div><div class="modal-actions"><button class="btn-main" data-close="1">Chiudi</button></div>`));
}
function showExtractionDirective(){
 const inhabitants=Object.values(S.regions).filter(r=>r.pop>0);
 const scopeText=inhabitants.length>1?'Tutti gli insediamenti':'Insediamento attivo';
 const h=modalShell('DIRETTIVA · ESTRAZIONE','Materiali da estrarre',`<p>Imposta la priorità dei materiali che la comunità può realmente estrarre. <strong>—</strong> disattiva una risorsa. L’argilla compare soltanto nelle regioni dove è stata riconosciuta. Le priorità dei metalli diventeranno disponibili con le future scoperte e con il relativo motore minerario.</p><div class="craft-list">${extractionPriorityHtml()}</div><div class="notice">Materiali comuni, argilla e sale sono scorte distinte. L’argilla deriva da terreno, acque interne, piovosità, fertilità e clima; la resa dipende anche dall’accessibilità. Rame, Stagno e Ferro restano disattivati.</div>${techPiePanel('Proporzione dei materiali estratti',techProductionRows('extraction'),'materiali',scopeText)}<div class="modal-actions"><button class="btn-main" data-close="1">Conferma</button></div>`);
 openModal(h);
}
function technicalHuntingRegion(id){
 if(!S.settings.technical||reg(id)?.pop<=0)return '';
 const r=reg(id),values=r.civ?.last?.huntBySpecies||{},allowed=effectiveHunt(id);
 const observed=[...new Set([...Object.keys(allowed),...Object.keys(values)])].filter(name=>{
  const known=r.faunaKnowledge?.[name]||'ignoto';return known==='avvistamento'||known==='conosciuta'||known==='studiata'||Number(values[name])>0;
 }).sort((a,b)=>a.localeCompare(b,'it'));
 const rows=observed.map(name=>{const value=huntPriority(allowed[name]),isLocal=r.local?.hunt&&Object.hasOwn(r.local.hunt,name);
  return `<div class="region-data"><span>${esc(name)} · Priorità ${value||'—'} ${isLocal?'(locale)':'(generale)'}<small class="hunt-evidence">${esc(huntHistoricalEvidence(r,name))}</small></span><strong>Cacciati: ${fmt(values[name]||0,3)} · Popolazione viva: ${fmt(Math.max(0,Number(r.faunaState?.populations?.[name]?.value)||0),2)}</strong></div>`;
 }).join('');
 return `<div class="tech-hunting-detail"><strong>Verifica tecnica della caccia · ultima alba</strong>${rows||'<p class="option-desc">Nessuna specie conosciuta.</p>'}${techPiePanel('Specie effettivamente cacciate',techProductionRows('hunt',id),'esemplari',displayName(id))}</div>`;
}
function craftRegionSettings(regionId){
 const r=reg(regionId);if(!r||r.pop<=0)return '<div class="notice">Non è presente una comunità in questo territorio.</div>';
 const c=CivEngine.ensure(r),last=c.last?.equipment;
 const cats=availableCraftCategories();
 const groupSelect=key=>`<select class="modal-select" data-craft-priority="group:${key}" data-craft-region="${regionId}">${[0,1,2,3,4].map(p=>`<option value="${p}" ${c.craftGroupPriorities[key]===p?'selected':''}>${p||'—'}</option>`).join('')}</select>`;
 const header=`<p>Definisci le priorità dei quattro lavori artigiani. I dettagli delle attrezzature restano subordinati alla loro priorità principale.</p><h3 class="craft-heading">Priorità principali</h3>`;
 const select=(kind,k)=>`<select class="modal-select" data-craft-priority="${kind}:${k}" data-craft-region="${regionId}" aria-label="Priorità produzione ${CRAFT_NAMES[k]||k}">${[0,1,2,3,4].map(p=>`<option value="${p}" ${Number((kind==='equipment'?c.equipmentConfig[k]:kind==='clothing'?c.clothingConfig:c.infrastructureConfig[k]).priority)===p?'selected':''}>${p||'—'}</option>`).join('')}</select>`;
 const rows=cats.map(k=>{
  const stock=Number(c.tools[k])||0,produced=Number(last?.equipmentProduction?.[k])||0;
  const extra=S.settings.technical?` · Prodotte nell'ultimo giorno ${fmt(produced,3)}`:'';
  const status=`In stock: ${fmt(stock,2)}${S.settings.technical?' unità':''}`;
  return `<div class="craft-line"><div><strong>${CRAFT_NAMES[k]||k}</strong><small>${status}${extra}</small></div>${select('equipment',k)}</div>`;
 }).join('');
 const availableInfrastructure=EquipmentEngine.infra.filter(k=>k==='ripari'||(k==='abitazioni'?TechnologyEngine.known('prime-abitazioni'):k==='consolidate'?S.unlocked?.abitazioniConsolidate:k==='specializzate'?S.unlocked?.abitazioniSpecializzate:k==='stoccaggio'?DedicatedStorageEngine.unlocked():S.unlocked?.infrastrutture));
 const infraStatus=k=>`${S.settings.technical?`Capacità ${fmt(c.infrastructure[k]||0,1)} · Avanzamento ${fmt(c.buildProgress[k]||0,2)}`:`Capacità: ${fmt(c.infrastructure[k]||0,1)} persone`}`;
 const storage=availableInfrastructure.filter(k=>['stoccaggio','contenimento'].includes(k));
 const buildings=availableInfrastructure.filter(k=>['abitazioni','consolidate','specializzate'].includes(k));
 const equipmentDetails='';
 const shelterDetails=`<div class="craft-line"><div><strong>Ripari</strong><small>${infraStatus('ripari')}</small></div>${groupSelect('ripari')}</div>`;
 const housingDetails=buildings.length?`<div class="craft-line"><div><strong>Abitazioni</strong><small>${buildings.length?`Capacità complessiva: ${fmt(buildings.reduce((sum,k)=>sum+(c.infrastructure[k]||0),0),1)} persone`:'Non ancora disponibili'}</small></div>${groupSelect('abitazioni')}</div>`:'';
 const housingExpanded=buildings.length>1?`<details class="craft-detail"><summary>Abitazioni · tipi e priorità secondarie</summary>${buildings.map(k=>`<div class="craft-line"><div><strong>${CRAFT_NAMES[k]}</strong><small>${infraStatus(k)}</small></div>${select('infra',k)}</div>`).join('')}</details>`:'';
 const research=Object.entries(TechnologyEngine.definitions).filter(([id,d])=>!d.botanical||id==='coltivazione-semplice').map(([id,d])=>{const t=TechnologyEngine.ensure(id);if(!t.experimentAvailable||t.discovered)return '';return `<div class="craft-line"><div><strong>${d.name}</strong><small>Progressi acquisiti ${S.settings.technical?fmt(t.progress,2):'in crescita'} · ${d.botanical?'prove con semi, cicli e lavoro agricolo reali':'costi fino al 10% del lavoro artigiano condiviso e materiali consumati realmente'}</small></div><select class="modal-select" data-experiment-technology="${id}" aria-label="Autorizza ${d.name}"><option value="0" ${!t.experimentEnabled?'selected':''}>Sospesa</option><option value="1" ${t.experimentEnabled?'selected':''}>Autorizzata</option></select></div>`;}).filter(Boolean).join('');
 const researchSection=research?`<div class="modal-rule"></div><h3 class="craft-heading">Sperimentazioni</h3><p>Gli esperimenti consumano lavoro e risorse senza garantire la scoperta. Puoi sospenderli conservando i progressi.</p>${research}`:'';
 const recent=S.settings.technical?`<div class="notice">Ultimo giorno simulato: capacità artigiana ${fmt(last?.artisanCapacity||0,3)} · attrezzature ${fmt(last?.production||0,3)} · costruzioni ${fmt(last?.construction||0,3)} · materiali consumati ${fmt(last?.materialUsed||0,3)} · legname consumato ${fmt(last?.woodUsed||0,3)}.</div>`: last?.production>0?'<div class="notice">Nell’ultima giornata gli artigiani hanno realizzato nuove attrezzature.</div>': '<div class="notice">Nell’ultima giornata non risultano nuove attrezzature completate. Le produzioni dipendono da lavoro e risorse disponibili.</div>';
 const distribution=ClothingEngine.distribution(c,0);
 const lastClothes=c.last?.clothing;
 const climate=EXCEL_REGION_MODEL.regions[regionId]?.clima||'Temperato';
 const currentSeason=seasons[season()];
 const needed=ClothingEngine.seasonalNeed(climate,currentSeason)*r.pop;
 const available=(c.clothing?.rudimentary||0)+(c.clothing?.sewn||0)*1.6;
 const thermal=c.last?.coldExposure;
 const emergency=c.last?.emergencyShelters;
 const coldStatus=`<div class="notice"><strong>Protezione dal freddo</strong><div>Fabbisogno stagionale: ${fmt(needed,1)} unità equivalenti · disponibili ${fmt(available,1)}.</div><div>Protezione dagli indumenti: ${fmt((thermal?.clothingProtection||0)*100,0)}% · Protezione abitativa: ${fmt((thermal?.housingProtection||0)*100,0)}%.</div><div>Esposizione accumulata: ${thermal?.debt>5?'Alta':thermal?.debt>1?'Moderata':'Bassa'}.</div><div>Ripari improvvisati: ${fmt(emergency?.capacity||0,1)} persone protette · lavoro sottratto ${fmt(emergency?.workUsed||0,2)}.</div></div>`;
 const clothes=`<div class="modal-rule"></div><h3 class="craft-heading">Indumenti</h3><p>La produzione segue la priorità principale.</p><div class="craft-line"><div><strong>Materiali animali</strong><small>${S.settings.technical?`${fmt(r.animalMaterial||0,2)} su ${fmt(r.material||0,2)} Materiali totali`:craftingStockDescription(r.animalMaterial||0)}</small></div></div><div class="craft-line"><div><strong>Indumenti rudimentali</strong><small>${S.settings.technical?`${fmt(c.clothing?.rudimentary||0,2)} · Protezione di base`:`In stock: ${fmt(c.clothing?.rudimentary||0,2)}`}</small></div></div>${ClothingEngine.sewingKnown()?`<div class="craft-line"><div><strong>Indumenti cuciti</strong><small>${S.settings.technical?fmt(c.clothing?.sewn||0,2):`In stock: ${fmt(c.clothing?.sewn||0,2)}`}</small></div></div>`:""}${S.settings.technical?`<div class="craft-line"><div><strong>Copertura della comunità</strong><small>${fmt(distribution.covered,1)} protetti · ${fmt(distribution.uncovered,1)} senza indumenti · ${fmt(lastClothes?.produced||0,2)} prodotti nell'ultima alba</small></div></div>`:""}`;
 return header+`<div class="craft-line"><strong data-open-equipment="1" role="button" tabindex="0" style="text-decoration:underline;cursor:pointer">Attrezzature</strong>${groupSelect('equipment')}</div>`+equipmentDetails+`<div class="craft-line"><strong>Indumenti</strong>${groupSelect('clothing')}</div>`+shelterDetails+housingDetails+housingExpanded+researchSection+coldStatus+clothes+recent+techPiePanel('Proporzione delle attrezzature prodotte',techProductionRows('craft',regionId),'attrezzature',displayName(regionId));
}
function showCraftDirective(preferred=null){
 const inhabited=Object.values(S.regions).filter(r=>r.pop>0);
 const chosen=inhabited.some(r=>r.id===preferred)?preferred:inhabited.some(r=>r.id===ui.selected)?ui.selected:inhabited[0]?.id;
 const chooser=inhabited.length>1?`<label for="craftRegionSelect">Insediamento</label><select id="craftRegionSelect" class="modal-select">${inhabited.map(r=>`<option value="${r.id}" ${r.id===chosen?'selected':''}>${esc(displayName(r.id))}</option>`).join('')}</select>`:`<div class="region-data"><span>Insediamento</span><strong>${chosen?esc(displayName(chosen)):'Nessuno'}</strong></div>`;
 const body=chooser+`<div id="craftSettings">${chosen?craftRegionSettings(chosen):'<div class="notice">Nessun insediamento abitato.</div>'}</div><div class="modal-actions"><button class="btn-main" data-close="1">Conferma</button></div>`;
 openModal(modalShell('DIRETTIVA · ARTIGIANATO','Lavori degli artigiani',body));
}
function setCraftPriority(regionId,kind,key,priority){
 const r=reg(regionId),isEquipment=kind==='equipment',isInfra=kind==='infra',isClothing=kind==='clothing',isGroup=kind==='group';
 if(!r||r.pop<=0||!Number.isInteger(priority)||priority<0||priority>4)return false;
 if(isEquipment&&(!EquipmentEngine.keys.includes(key)||!S.unlocked?.[key]))return false;
 if(isInfra&&(!EquipmentEngine.infra.includes(key)||(key==='abitazioni'&&!TechnologyEngine.known('prime-abitazioni'))||(key==='consolidate'&&!S.unlocked?.abitazioniConsolidate)||(key==='specializzate'&&!S.unlocked?.abitazioniSpecializzate)||(key==='stoccaggio'&&!DedicatedStorageEngine.unlocked())||(key==='contenimento'&&!S.unlocked?.infrastrutture)))return false;
 if(!isEquipment&&!isInfra&&!isClothing&&!isGroup)return false;
 const c=CivEngine.ensure(r),cfg=isGroup&&['equipment','clothing','ripari','abitazioni'].includes(key)?c.craftGroupPriorities:isEquipment?c.equipmentConfig[key]:isClothing&&key==='indumenti'?c.clothingConfig:isInfra?c.infrastructureConfig[key]:null;
 if(!cfg)return false;
 if(isGroup)cfg[key]=priority;else cfg.priority=priority;save();return true;
}

function socialExperiencePanel(){
 const x=ExperienceEngine.ensure(),view=ExperienceEngine.presentation();
 const earliest=x.recordedDays?x.startedDay:Math.max(1,S.day+1);
 const period=x.recordedDays?`I ricordi qui raccolti riguardano ciò che la comunità ha vissuto da ${dateText(earliest)}.`:'La raccolta delle esperienze non è ancora cominciata.';
 const stories=view.summary.map(t=>`<p>${esc(t)}</p>`).join('');
 let tech='';
 if(S.settings.technical){
  const fmtNum=v=>Number(v||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const mapRows=(data,labels,field=null)=>Object.entries(data||{}).sort((a,b)=>Number(field?b[1]?.[field]:b[1])-Number(field?a[1]?.[field]:a[1]))
   .filter(([,v])=>Number(field?v?.[field]:v)>0).map(([key,v])=>`<tr><td>${esc(labels?.[key]||key)}</td><td style="text-align:right">${fmtNum(field?v[field]:v)}</td></tr>`).join('');
  const huntRows=Object.entries(x.species).sort((a,b)=>b[1].hunted-a[1].hunted).filter(([,v])=>v.hunted>0)
   .map(([sp,v])=>`<tr><td>${esc(sp)}</td><td style="text-align:right">${fmtNum(v.hunted)}</td><td style="text-align:right">${v.activeDays}</td></tr>`).join('');
  const tables=[
   ['Caccia cumulata per specie',`<tr><th>Specie</th><th>Abbattimenti</th><th>Albe</th></tr>`,huntRows],
   ['Raccolta cumulata',`<tr><th>Risorsa</th><th>Quantità</th></tr>`,mapRows(x.harvest,{commestibile:'Commestibile',foraggio:'Foraggio',legname:'Legname',medicinali:'Medicinali'})],
   ['Lavoro cumulato',`<tr><th>Attività</th><th>Unità di lavoro</th></tr>`,mapRows(x.work,Object.fromEntries(Object.entries(ACTIVITIES).map(([k,v])=>[k,v[0]])))],
   ['Artigianato cumulato',`<tr><th>Attrezzatura</th><th>Prodotte</th></tr>`,mapRows(x.craft,typeof CRAFT_NAMES==='object'?CRAFT_NAMES:{})],
   ['Estrazione cumulata',`<tr><th>Materiale</th><th>Quantità</th></tr>`,mapRows(x.extraction,{materiali:'Materiali comuni',rame:'Rame',stagno:'Stagno',ferro:'Ferro'})]
  ];
  tech=`<details class="experience-technical" open><summary>Dati e provenienza delle esperienze</summary>
  <p><strong>Periodo:</strong> dall’alba ${x.startedDay} all’alba ${x.lastDay||S.day} · ${x.recordedDays} albe documentate.</p><p>Il registro somma gli esiti reali delle albe elaborate; non ricostruisce le albe precedenti alla sua attivazione. I numeri decimali sono valori interni del simulatore.</p>
  ${tables.map(([title,head,rows])=>`<h4>${title}</h4>${rows?`<table>${head}${rows}</table>`:'<p>Nessuna produzione registrata.</p>'}`).join('')}
  <p><strong>Scarsità:</strong> ${x.scarcityDays} albe · <strong>Morti naturali:</strong> ${fmtNum(x.deaths.natural)} · <strong>Fame:</strong> ${fmtNum(x.deaths.hunger)} · <strong>Esposizione:</strong> ${fmtNum(x.deaths.exposure)}</p>
  <p><strong>Incontri con fauna pericolosa presso campi e attività esterne:</strong> ${x.predatorIncidents?.encounters||0} · <strong>Feriti:</strong> ${x.predatorIncidents?.injured||0} · <strong>Morti:</strong> ${x.predatorIncidents?.dead||0} · <strong>Incontri in spedizione:</strong> ${x.predatorIncidents?.expeditionEncounters||0}</p>${S.settings.technical?`<p><strong>Luoghi:</strong> campo ${x.predatorIncidents?.locations?.campo?.encounters||0}, Raccolta ${x.predatorIncidents?.locations?.raccolta?.encounters||0}, Caccia ${x.predatorIncidents?.locations?.caccia?.encounters||0}</p>`:''}
  <p><strong>Spedizioni concluse:</strong> ${x.expeditions.completed} · <strong>Partecipanti non rientrati:</strong> ${fmtNum(x.expeditions.lost)} · <strong>Migrazioni concluse:</strong> ${x.migrations.completed}</p>
  ${x.latestContext?`<p><strong>Ultimo contesto culturale scelto:</strong> ${esc(x.latestContext.description||'—')}. ${esc(x.latestContext.justification||'')}</p>`:''}
  </details>`;
 }
 return `<h3 class="craft-heading">Memoria delle esperienze</h3><div class="social-identity experience-panel"><small>${esc(period)}</small>${stories}${tech}</div>`;
}

const institutionReactionText=reaction=>{if(typeof reaction==='string')return reaction.trim();const code=String(reaction?.code||'');const text=String(reaction?.text||'').trim();const narrative={"mediazione": "Se la guida viene contestata, la comunità cerca prima una mediazione per ricomporre il contrasto.", "revisione": "Le decisioni e le responsabilità possono essere riesaminate dal consiglio quando la fiducia viene meno.", "votazione": "Quando nasce un contrasto, la comunità decide attraverso una nuova votazione dell’assemblea.", "decisione-guida": "In caso di contrasto, la guida assume la decisione finale e ne risponde davanti alla comunità.", "sostituzione": "Quando il compito cambia o la fiducia viene meno, la comunità può affidare la responsabilità a una guida diversa."};return !text||text===code?(narrative[code]||text):text;};
function showSociety(){const so=S.social=SocialEngine.normalize(S.social),inst=so.institution;
 const status=SOCIAL_FORMATIVE.map(([id,name])=>`<div class="social-formative"><span>${esc(name)}</span><small>${so.formative[id]?'✓ Affrontato':'In attesa'}</small></div>`).join('');
 const detail=inst?`<div class="social-identity"><small>Prima istituzione · ${esc(dateText(inst.chosenDay))}</small><h3>${esc(inst.name)}</h3><p><strong>Autorità:</strong> ${esc(inst.authority)}<br><strong>Legittimazione:</strong> ${esc(inst.legitimacy)}<br><strong>Durata:</strong> ${esc(inst.duration)}<br><strong>Competenze:</strong> ${esc(inst.scope)}</p>${inst.selection?`<p><strong>Come si riconoscono le guide:</strong> ${esc(inst.selection.name)}. ${esc(inst.selection.text)}</p>${S.settings.technical?`<p class="belief-status">Apprendimento da pratica attivo: ×${SocialEngine.leadershipLearningMultiplier().toFixed(2).replace('.',',')}.</p>`:''}`:'<p class="belief-status">Il criterio di riconoscimento delle guide è ancora da stabilire.</p>'}<p><strong>Se la guida viene contestata:</strong> ${esc(institutionReactionText(inst.intrinsic?.reaction||inst.reaction))}</p></div>`:'<div class="notice">La comunità non ha ancora scelto una forma di guida. «La Prima Voce» arriverà durante le prime lune.</div>';
 const beliefs=so.beliefs.length?so.beliefs.map(b=>{const v=SocialEngine.beliefPresentation(b);const context=b.origin||so.religiousOrigin||null;const originLine=context?.id?`<p><strong>Elemento ispiratore:</strong> ${esc(context.title||context.subject||context.id)}${context.species?' · '+esc(context.species):''}</p><p><strong>Interpretazione:</strong> ${esc(({spiriti:'Presenze spirituali',divinita:'Volontà divina',sacro:'Sacralità della natura',simbolico:'Memoria non soprannaturale'})[b.type]||b.type)}</p>`:'';const living=b.established?'Il ricordo di questa credenza accompagna ormai molte generazioni.':'La credenza comincia a trovare posto nei racconti del popolo.';const practices=so.firstRite?(so.firstRite.choice==='nessuno'?'Il popolo ha scelto di non istituire un rito.':'I gesti e i racconti legati a questa credenza hanno cominciato ad accompagnare la vita del popolo.'):'Per ora il popolo ne parla e ne custodisce il ricordo, senza cerimonie comuni.';return `<div class="social-identity"><small>${b.religious?'Alle origini della spiritualità':'Una memoria culturale'} · ${esc(dateText(b.origin?.day||S.day))}</small><h3>${esc(v.name)}</h3>${originLine}<p>${esc(v.text)}</p><p class="belief-status">${esc(living)} ${esc(practices)}</p></div>`;}).join(''):'<div class="notice">La comunità non ha ancora attribuito un significato condiviso alle proprie esperienze del mondo. Una prima occasione arriverà durante le Prime Lune.</div>';
 const riteTitles={comune:'Il rito condiviso',libero:'I gesti di ciascuno',custodi:'I custodi del rito',nessuno:'Una memoria senza cerimonie'};
 const riteTexts={comune:'La comunità si ritrova per ripetere un gesto che ricorda la sua prima credenza.',libero:'Ogni famiglia conserva a modo proprio i gesti e i racconti legati alla credenza.',custodi:'Alcuni abitanti custodiscono i gesti e i racconti del popolo e li insegnano a chi verrà dopo di loro.',nessuno:'Il popolo continua a raccontare ciò che ha osservato, ma non ha stabilito gesti da ripetere insieme.'};
 const firstRite=so.firstRite?`<h3 class="craft-heading">Il Primo Rito</h3><div class="social-identity"><small>Una nuova usanza · ${esc(dateText(so.firstRite.day))}</small><h3>${esc(riteTitles[so.firstRite.choice]||'Il primo rito')}</h3><p>${esc(riteTexts[so.firstRite.choice]||'')}</p><p class="belief-status">Questa usanza conserva il ricordo di ${esc(so.religiousOrigin?.title||so.religiousOrigin?.subject||'quell’esperienza')} e delle parole con cui il popolo ha cercato di comprenderla.</p></div>`:'';
 const pact=so.firstPact?`<h3 class="craft-heading">Il Primo Patto</h3><div class="social-identity"><small>${esc(so.firstPact.kind)} · ${esc(dateText(so.firstPact.chosenDay))}</small><h3>${esc(so.firstPact.name)}</h3><p>${esc(so.firstPact.consequence)}</p>${S.settings.technical?`<p class="belief-status"><strong>Effetto simulato:</strong> ${esc(so.firstPact.effect?.type==='priorita_lavoro'?'Raccolta 1, Caccia 1 nelle priorità generali (patto di una versione precedente).':so.firstPact.effect?.type==='caccia_locale'?`Esclusione della specie ${so.firstPact.effect.species} nella regione ${so.firstPact.effect.regionId}.`:so.firstPact.effect?.type==='ripartizione_alimentare'?`Diritto alle razioni: ${FoodDistributionEngine.label(so.firstPact.effect.rule)}; sei fasce d’età.`:so.firstPact.effect?.type==='sblocco_scorte'?`Politica imparata: ${StockEngine.label(so.firstPact.effect.policy)}. Selezionabile nelle Direttive.`:'Nessuna direttiva modificata; precedente sociale memorizzato.')}</p>`:''}<p class="belief-status">${so.firstPact.status==='riformato'?'L’applicazione originaria è stata successivamente riformata. Il patto rimane nella memoria della comunità.':'È un primo precedente riconosciuto, non ancora una tradizione consolidata. Potrà essere modificato da future scelte.'}</p></div>`:'';
 const community=so.collectiveChoice?`<h3 class="craft-heading">L’Uno e i Molti</h3><div class="social-identity"><small>Prima scelta filosofica · ${esc(dateText(so.collectiveChoice.day))}</small><h3>${esc(so.collectiveChoice.name)}</h3><p>${esc(so.collectiveChoice.result)}</p><p class="belief-status"><strong>Orientamento:</strong> ${esc(so.philosophy.individualism||'ancora indefinito')}. ${so.collectiveChoice.status==='riformato'?'L’accordo originario è stato successivamente riformato.':'È un orientamento iniziale, non una caratteristica immutabile della civiltà.'}</p>${S.settings.technical?`<p class="belief-status"><strong>Effetto operativo:</strong> ${so.collectiveChoice.effect?.type==='garanzia_razione'?`Garanzia comune fino al ${fmt(Number(so.collectiveChoice.effect.floor||0)*100,0)}% del fabbisogno per ogni fascia, solo in scarsità e nei limiti delle scorte utilizzabili. Il resto segue il diritto alimentare attivo.`:so.collectiveChoice.effect?.type==='priorita_cacciatori'?`Priorità delle razioni ai cacciatori assegnati nell'alba corrente, poi diritto alimentare preesistente.`:so.collectiveChoice.effect?.type==='priorita_lavoro'?`Accordo precedente: Raccolta ${so.collectiveChoice.effect.priorities.raccolta}, Caccia ${so.collectiveChoice.effect.priorities.caccia} nelle priorità generali.`:'Nessuna modifica alle direttive o alle razioni: registrato un precedente sociale.'}</p>`:''}</div>`:'';
  const later=[so.forceChoice,so.foreignChoice,so.traditionChoice].filter(Boolean).map(c=>`<div class="social-identity"><small>${esc(dateText(c.day))} · ${esc(c.id==='the-way-of-force'?'La Via della Forza':c.id==='beyond-our-borders'?'Oltre i Nostri Confini':'Il Peso delle Tradizioni')}</small><h3>${esc(c.name)}</h3>${c.id==='weight-of-traditions'&&c.target?`<p class="belief-status"><strong>Accordo discusso:</strong> ${esc(c.target.title)}.</p>`:''}<p>${esc(c.result)}</p>${c.id==='beyond-our-borders'?`<p class="belief-status">È un proposito per un eventuale incontro con altre tribù; non è ancora avvenuto alcun contatto simulato.</p>`:''}<p class="belief-status"><strong>Orientamento:</strong> ${esc(c.orientation||'ancora indefinito')}. È un primo precedente, non un vincolo immutabile.</p>${S.settings.technical?`<p class="belief-status"><strong>Effetto:</strong> ${esc(c.effect?.type==='riforma_priorita_cacciatori'?'È stata riformata la precedenza alimentare dei cacciatori.':c.effect?.type==='riforma_accesso_lavoro'?`Accesso lavorativo ${c.effect.job}: ${c.effect.from} → ${c.effect.to}.`:c.effect?.type==='riforma_lavoro'?'Priorità generali di Raccolta e Caccia impostate a 2.':c.effect?.type==='riforma_caccia'?`In ${c.effect.regionId}, caccia a ${c.effect.species}: ${c.effect.priority===null?'segue direttiva generale':'priorità locale '+c.effect.priority}.`:c.effect?.type==='riforma_razioni'?`Nuova regola: ${FoodDistributionEngine.label(c.effect.to||c.effect.rule)}.`:c.effect?.type==='riforma_scorte_locale'?`In ${c.effect.regionId} è stato autorizzato il consumo ordinario; altri campi invariati.`:c.effect?.type==='riforma_scorte'?'La politica generale è stata cambiata; le tecniche apprese restano conosciute.':c.effect?.type==='riforma_garanzia_razione'?`Garanzia alimentare modificata: ${(Number(c.effect.to)||0)*100}% del fabbisogno.`:c.id==='beyond-our-borders'?`Proposito per il primo incontro: ${c.effect?.futureEncounterGuidance||'non specificato'}. Nessun contatto con altre tribù simulato.`:'Precedente culturale senza effetti materiali automatici.')}</p>`:''}</div>`).join('');
 const philosophyRows=[['authority','Distribuzione del potere'],['individualism','Collettivismo / Individualismo'],['force','Pacifismo / Militarismo'],['openness','Apertura / Chiusura'],['tradition','Riformismo / Conservatorismo']].map(([key,label])=>{
  const points=Number(so.philosophyScores?.[key])||0,axis=SOCIAL_AXES[key];
  const descriptor=points===0?(so.philosophy[key]||'Ancora indefinito'):points<0?axis.negative:axis.positive;
  const strength=Math.abs(points)>=70?'molto forte':Math.abs(points)>=35?'forte':Math.abs(points)>=10?'moderato':Math.abs(points)>=1?'lieve':'equilibrato';
  const view=points===0?descriptor:`${descriptor} · ${strength}`;
  const clamped=Math.max(-100,Math.min(100,points));
  const pos=((clamped+100)/200)*100;
  const center=points===0?'La civiltà si trova in posizione centrale o ancora poco definita su questo asse.':`La civiltà si orienta verso ${descriptor.toLowerCase()} con intensità ${strength}.`;
  return `<div class="social-axis"><div class="social-axis-head"><strong>${esc(label)}</strong><div class="social-axis-status">${esc(view)}${S.settings.technical?` · ${points>0?'+':''}${points} punti`:''}</div></div><div class="social-axis-bar-wrap"><div class="social-axis-bar"><div class="social-axis-mid"></div><div class="social-axis-marker" style="left:${pos.toFixed(1)}%"></div></div></div><div class="social-axis-labels"><span>${esc(axis.negative)}</span><span>${esc(axis.positive)}</span></div><div class="social-axis-note">${esc(center)}</div></div>`;
 }).join('');
  const stockCustom=S.stockTradition?.originDone&&S.stockTradition.originChoice!=='partita-precedente'?`<h3 class="craft-heading">La memoria delle provviste</h3><div class="social-identity"><small>Consuetudine alimentare · ${esc(dateText(S.stockTradition.originDay||1))}</small><h3>${esc(StockEngine.label(S.stockTradition.originChoice))}</h3><p>Il desiderio di prepararsi a una futura scarsità ha guidato la prima decisione su come conservare il cibo. La regola è stata riconosciuta dalla comunità e può essere modificata nelle Direttive.</p><p class="belief-status">Le quattro politiche delle scorte sono state spiegate alla comunità e possono essere cambiate nelle Politiche. Il cibo protetto è una parte registrata del magazzino, accantonata progressivamente e soggetta a deterioramento.</p></div>`:'';
 const foodLaw=S.foodCustom?.decided?`<h3 class="craft-heading">Il diritto alle razioni</h3><div class="social-identity"><small>Consuetudine di distribuzione · ${esc(dateText(S.foodCustom.day||1))}</small><h3>${esc(FoodDistributionEngine.label(S.foodCustom.rule))}</h3><p>${esc(FoodDistributionEngine.RULES[S.foodCustom.rule].description)}</p><p class="belief-status">La regola entra in vigore quando le provviste non bastano; la quantità di Cibo non aumenta e le scorte protette restano soggette alla politica scelta nelle Politiche.${so.collectiveChoice?.effect?.type==='garanzia_razione'?` La consuetudine «L’Uno e i Molti» prevede inoltre una prima quota comune fino al ${fmt(100*so.collectiveChoice.effect.floor,0)}% del fabbisogno, prima di applicare la precedenza alimentare.`:so.collectiveChoice?.effect?.type==='priorita_cacciatori'?' La consuetudine «L’Uno e i Molti» dà precedenza ai cacciatori assegnati nell’alba, poi segue il diritto alimentare generale.':''}</p></div>`:'';
 const philosophyPanel=`<h3 class="craft-heading">Orientamenti culturali</h3><div class="social-identity"><p class="social-axis-legend">I due estremi rappresentano orientamenti differenti, non un valore positivo o negativo. L’indicatore mostra la posizione attuale della civiltà.</p>${philosophyRows}</div>`;
 const workPriorityWords={raccolta:'alla raccolta',caccia:'alla caccia',artigianato:'all’artigianato',estrazione:'all’estrazione'};
 const trial=so.workTrial?`<div class="social-identity"><small>Prima questione comune · ${esc(dateText(so.workTrial.day))}</small><h3>La ripartizione del lavoro</h3><p>${so.workTrial.changed?`La comunità ha affrontato una delle prime scelte sulla divisione degli incarichi, decidendo di dare precedenza ${esc(workPriorityWords[so.workTrial.choice]||'a una delle attività quotidiane')}.`: 'Di fronte alle diverse esigenze del campo, la comunità ha scelto di conservare la distribuzione del lavoro già in uso.'}</p><p class="belief-status">La scelta diventa parte della storia del gruppo; i risultati continueranno a dipendere dalle persone effettivamente impegnate e dalle risorse disponibili.</p></div>`:'';
 const active=so.questions.filter(q=>['attesa','negoziazione','contestata'].includes(q.status));
 const issues=active.length?`<h3 class="craft-heading">Questioni sociali</h3>${active.map(q=>`<div class="social-identity"><strong>Ripartizione degli incarichi</strong><p>${q.status==='attesa'?'Una scelta lavorativa può essere oggetto di osservazioni.':q.status==='negoziazione'?'Una proposta di compromesso attende risposta.':'La direttiva è stata mantenuta nonostante il dissenso.'}</p><small>Origine: ${esc(dateText(q.originDay))}${Number.isFinite(q.moraleImpact)?` · Morale: ${Number(q.moraleImpact).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})} punti`:''}</small></div>`).join('')}`:'';
 const memories=so.memory.slice(-14).reverse().map(m=>`<p class="social-summary">${esc(dateText(m.day))} · ${esc(m.text)}</p>`).join('');
 openModal(modalShell('SOCIETÀ · PRIME LUNE','Identità della comunità',detail+`${S.origin?`<h3 class="craft-heading">La patria e le origini</h3><div class="social-identity"><h3>${esc(OriginEngine.title(S.origin))}</h3><p>${esc(OriginEngine.description(S.origin))}</p></div>`:''}<h3 class="craft-heading">Credenze e interpretazioni</h3>${beliefs}${firstRite}`+socialExperiencePanel()+stockCustom+foodLaw+SpeciesExperience.panel()+pact+community+later+`<h3 class="craft-heading">Consuetudini sul lavoro</h3><div class="social-identity"><p>La comunità può stabilire chi ha accesso ai diversi incarichi, senza creare professioni permanenti.</p><button class="btn-outline" data-open="consuetudini-lavoro">Esamina le consuetudini lavorative</button></div>`+philosophyPanel+trial+issues+`${S.settings.technical?`<h3 class="craft-heading">Occasioni formative · Primi 10 anni</h3>${status}<p class="option-desc">Stato diagnostico delle sette occasioni formative. Le consuetudini alimentari sono eventi aggiuntivi.</p>`:''}${memories?`<h3 class="craft-heading">Memoria sociale</h3>${memories}`:''}<div class="modal-actions"><button class="btn-main" data-close="1">Chiudi</button></div>`));
}
function showDismantleShelters(){
 const r=reg(ui.selected);if(!r||r.pop<=0)return;
 const c=CivEngine.ensure(r);EquipmentEngine.ensure(c);
 const capacity=Math.max(0,c.infrastructure.ripari||0),reserved=Math.max(0,c.shelterDismantleTarget||0);
 const options=[0,1,2,4,8,16,32].filter(n=>n<=capacity+.001);
 if(capacity>0&&!options.includes(capacity))options.push(capacity);
 if(reserved>0&&!options.includes(reserved))options.push(reserved);
 options.sort((a,b)=>a-b);
 const hasTech=TechnologyEngine.known('ripari-durevoli');
 const description='<p>Lo smontaggio è svolto dalla manodopera comune: sottrae tempo alle attività ordinarie della comunità, non richiede artigiani assegnati. Le risorse sono recuperate solo da ripari costruiti e registrati.</p><div class="notice">Capacità ripari: '+fmt(capacity,1)+' persone. Materiali potenzialmente recuperabili: '+fmt(c.shelterRecovery.wood||0,2)+' legname e '+fmt(c.shelterRecovery.material||0,2)+' materiali, prima delle perdite. '+(hasTech?'La tecnologia dei Ripari durevoli migliora il recupero e riduce il lavoro.':'Le tecniche attuali comportano perdite elevate.')+'</div>';
 const extra=c.shelterRelocation?'<div class="notice">La preparazione collettiva alla migrazione è attiva. Per modificarla o annullarla, riapri «Abbandona e trasferisci il campo».</div>':c.shelterConstructionSuspended?'<div class="notice">La ricostruzione automatica dei ripari è sospesa, anche se lo smontaggio è concluso.</div><button class="btn-outline" data-resume-shelters="'+esc(r.id)+'">Riprendi costruzione automatica</button>':'';
 const body=description+extra+'<label for="shelterDismantleSelect">Posti riparo da smontare progressivamente</label><select class="modal-select" id="shelterDismantleSelect" data-shelter-dismantle="'+esc(r.id)+'">'+options.map(n=>'<option value="'+n+'" '+(Math.abs(reserved-n)<.001?'selected':'')+'>'+ (n===0?'Nessuno':fmt(n,0)+' posti')+'</option>').join('')+'</select><div class="notice">Smontare i ripari ridurrà la protezione abitativa prima di un eventuale trasferimento. Il lavoro verrà svolto nelle albe successive nei limiti delle persone disponibili.</div><div class="modal-actions"><button class="btn-main" data-close="1">Conferma</button></div>';
 openModal(modalShell('AZIONE · INSEDIAMENTO','Smontaggio dei ripari',body));
}
function showDirective(kind){if(kind==='smontaggio'){showDismantleShelters();return;}if(kind==='consuetudini-lavoro'){WorkCustom.show();return;}if(kind==='societa'){showSociety();return;}if(kind==='cure'||kind==='politiche'){showPolicies();return;}let h='';if(kind==='raccolta'){const camps=Object.values(S.regions).filter(r=>r.pop>0),gatherRows=Object.entries(GOODS).map(([id,label])=>{const collected=camps.reduce((n,r)=>n+(Number(r.civ?.last?.harvestByType?.[id])||0),0),stock=camps.reduce((n,r)=>n+(id==='commestibile'?Number(r.food)||0:id==='foraggio'?Number(r.forage)||0:id==='legname'?Number(r.wood)||0:Number(r.medicinal)||0),0);return `<tr><td>${label}</td><td style="text-align:right">${fmt(collected,2)}</td><td style="text-align:right">${fmt(stock,2)}</td></tr>`;}).join('');h=modalShell('DIRETTIVA · RACCOLTA','Cosa raccogliere',`<p>Stabilisci l’ordine delle risorse. Il valore — esclude completamente la risorsa dalla raccolta.</p><div class="directive-grid">${Object.entries(GOODS).map(([id,l])=>`<label>${l}</label><select class="modal-select" data-harvest="${id}">${[0,1,2,3,4].map(v=>`<option value="${v}" ${S.harvest[id]==v?'selected':''}>${v||'—'}</option>`).join('')}</select>`).join('')}</div><table class="mc-table" style="width:100%;margin-top:12px"><thead><tr><th>Risorsa</th><th>Raccolto ultima alba</th><th>Stock</th></tr></thead><tbody>${gatherRows}</tbody></table><div class="notice">Le risorse disponibili ricevono una quota proporzionale alla priorità scelta: 1 ha il doppio del peso di 2. Anche durante una scarsità il cibo non prevale automaticamente sul Legname. Se mancano lavoratori o risorse, la produzione può comunque essere nulla.</div>${techPiePanel('Proporzione delle risorse raccolte',techProductionRows('harvest'),'unità di risorsa')}<div class="modal-actions"><button class="btn-main" data-close="1">Conferma</button></div>`);
 }else if(kind==='artigianato'){showCraftDirective();return;
  }else if(kind==='estrazione'){showExtractionDirective();return;
  }else if(kind==='caccia'){let species=new Set();for(const d of REGION_DEFS)if(reg(d.id).known>=2)faunaVisibile(d,reg(d.id)).forEach(x=>species.add(x));h=modalShell('DIRETTIVA · CACCIA','Priorità delle specie',`<p>Assegna una priorità alle specie <strong>riconosciute in passato</strong>: <strong>1 = alta</strong>, <strong>4 = bassa</strong>, <strong>— = esclusa</strong>. Sono preferenze <strong>generali della civiltà</strong>, valide dove la specie viene realmente trovata. Non sono un elenco degli animali oggi presenti.</p><div class="directive-grid">${[...species].sort((a,b)=>a.localeCompare(b,'it')).map(sp=>`<label>${esc(sp)}<small class="hunt-evidence">${esc(huntSharedEvidence(sp))}</small></label><select class="modal-select" data-hunt-priority="${esc(sp)}" aria-label="Priorità caccia ${esc(sp)}">${[0,1,2,3,4].map(v=>`<option value="${v}" ${huntPriority(S.hunt[sp])===v?'selected':''}>${v||'—'}</option>`).join('')}</select>`).join('')}</div>${CommunitySignals.byCategory('hunting')}<div class="notice">Un avvistamento resta nella memoria anche se gli animali si sono spostati o sono scomparsi: nessuna preda viene abbattuta se non vive più nella regione. La comunità non conosce automaticamente le popolazioni attuali. Per una singola regione usa le direttive locali.</div>${techPiePanel('Proporzione delle specie cacciate',techProductionRows('hunt'),'esemplari')}<div class="modal-actions"><button class="btn-main" data-close="1">Conferma</button></div>`);
  }else if(kind==='coltivazione'){
   const inhabited=REGION_DEFS.filter(d=>reg(d.id).pop>0);
   const regionId=inhabited.some(d=>d.id===ui.selected)?ui.selected:inhabited[0]?.id;
   h=modalShell('DIRETTIVA · COLTIVAZIONE','Le prime semine',
   `<p>Ogni coltura passa dalla stessa semina territoriale: non esistono più un percorso separato per il frumento monococco selvatico e uno per le altre specie. Nessuna coltura viene seminata automaticamente e il campo rimane nella regione anche dopo una migrazione.</p>
   <label for="cropRegionSelect">Insediamento</label><select id="cropRegionSelect" class="modal-select">${inhabited.map(d=>`<option value="${d.id}" ${regionId===d.id?'selected':''}>${esc(displayName(d.id))}</option>`).join('')}</select>
   ${S.experimentalCarePolicy?`<h3 class="craft-heading">Cure agricole sperimentali</h3>
   <p>Stato: <strong>${S.experimentalCarePolicy.mode==='regular'?'Attive':S.experimentalCarePolicy.mode==='paused'?'Sospese':'Non organizzate'}</strong>. Le cure usano i normali lavoratori di Coltivazione e le priorità del lavoro.</p>
   <button type="button" class="btn-outline" data-experimental-care="regular">Autorizza / riprendi le cure</button>
   <button type="button" class="btn-outline" data-experimental-care="paused">Sospendi le cure</button>`:''}
   <h3 class="craft-heading">Semina territoriale</h3>
   <p>Semina soltanto semi identificati già presenti nei lotti alimentari. La prova può precedere la scoperta di Coltivazione: occorrono osservazione della riproduzione e autorizzazione tramite evento dell’Atlante. La semina richiede 1 unità di lavoro effettivo, sottratta alla Raccolta nelle albe successive. Il frumento monococco selvatico è ora gestito nello stesso sistema delle altre specie.</p>
   <label for="botanicalSpeciesSelect">Specie</label><select id="botanicalSpeciesSelect" class="modal-select">${Object.values(BotanicalSpeciesCatalog).map(sp=>`<option value="${esc(sp.id)}">${esc(sp.name)}</option>`).join('')}</select>
   <label for="botanicalSeedAmount">Quantità di semi da impiegare</label><input id="botanicalSeedAmount" type="number" min="0.01" step="0.1" value="${S.sowingEventPrompt?.amount||1}" ${S.sowingEventPrompt?'readonly':''} class="modal-input">
   <p class="option-desc">Le specie non vengono riconosciute automaticamente e non sono introdotte artificialmente nelle scorte. Un esperimento può iniziare solo dopo la loro identificazione e raccolta.</p>
   <h3 class="craft-heading">Sementi disponibili</h3>
   <p>La quantità riservata dipende dalle <strong>Politiche della civiltà</strong>. La semina consuma anche le sementi protette, senza duplicare scorte.</p>
   <div class="notice" id="botanicalSeedReserveStatus"></div>
   <div class="notice" id="botanicalSowForecast" role="status">La previsione dipende dalle osservazioni della comunità.</div>
   <button type="button" class="btn-outline" id="sowBotanicalField">${TechnologyEngine.available('semina-intenzionale')||TechnologyEngine.known('semina-intenzionale')?'Avvia la semina':'Sperimentazione non ancora autorizzata'}</button>
   <div class="modal-actions"><button class="btn-outline" data-close="1">Chiudi</button></div>`);

 }else{h=modalShell('DIRETTIVA',ACTIVITIES[kind]?.[0]||kind,`<p>Questa attività è disponibile. Le opzioni approfondite verranno aggiunte nelle prossime versioni del prototipo.</p><button class="btn-main" data-close="1">Chiudi</button>`);}openModal(h);if(kind==='coltivazione')updateBotanicalSowForecast();}
function updateBotanicalSowForecast(){
 const regionId=document.getElementById('cropRegionSelect')?.value;
 const speciesId=document.getElementById('botanicalSpeciesSelect')?.value;
 const el=document.getElementById('botanicalSowForecast');
 if(!el)return;
 const r=regionId?reg(regionId):null;
 const quantity=Number(document.getElementById('botanicalSeedAmount')?.value);
 const result=TerritorialCrops.sowWindow(r,speciesId,quantity);
 const status=document.getElementById('botanicalSeedReserveStatus');
 if(status&&r&&speciesId){
  SeedReservePolicy.apply(r);
  const lots=FoodLotEngine.reservable(r,speciesId);
  const total=lots.reduce((n,x)=>n+x.quantity,0),reserved=FoodLotEngine.reserved(r,speciesId);
  status.textContent=`Semi identificati freschi: ${fmt(total,2)} · riservati alla semina: ${fmt(reserved,2)} · disponibili per alimentazione: ${fmt(Math.max(0,total-reserved),2)}.`;
 }

 el.textContent='Finestra di semina: '+result.detail+' La previsione non garantisce il raccolto.';
}
document.addEventListener('input',e=>{if(e.target?.id==='botanicalSeedAmount')updateBotanicalSowForecast();});
document.addEventListener('change',e=>{
 if(['cropRegionSelect','botanicalSpeciesSelect','botanicalSeedAmount'].includes(e.target?.id))updateBotanicalSowForecast();
});
document.addEventListener('click',e=>{
 const mode=e.target?.dataset?.experimentalCare;
 if(!mode)return;
 if(!S.experimentalCarePolicy)return;
 const before=JSON.parse(JSON.stringify(S));
 const result=ExperimentalCarePolicy.apply(S,mode);
 if(!result.ok||!save()){S=before;announce('Impossibile aggiornare le cure agricole.');return;}
 showDirective('coltivazione');render();
});
document.addEventListener('click',e=>{if(e.target?.id!=='sowBotanicalField')return;
 const rid=document.getElementById('cropRegionSelect')?.value||ui.selected;
 const speciesId=document.getElementById('botanicalSpeciesSelect')?.value;
 const quantity=Number(document.getElementById('botanicalSeedAmount')?.value);
 const r=rid?reg(rid):null;
 if(!r||r.pop<=0){announce('Occorre una comunità presente nel territorio.');return;}
 if(r.experimentalSowingPlan){announce('In questo territorio esiste già una semina in preparazione.');return;}
 if(!Number.isFinite(quantity)||quantity<=0){announce('Quantità di semi non valida.');return;}
 if(S.sowingEventPrompt&&quantity!==S.sowingEventPrompt.amount){announce('La prova prevede una quota fissa di semi.');return;}
 if(!TerritorialCrops.species[speciesId]||!BotanicalKnowledge.knows(r.civ,speciesId,'reproduction')||
    !(TechnologyEngine.available('semina-intenzionale')||TechnologyEngine.known('semina-intenzionale'))){
  announce('La specie o la conoscenza per questa semina non sono disponibili.');return;
 }
 if(TerritorialCrops.ensure(r)[speciesId]){announce('Una coltura di questa specie è già presente.');return;}
 if(TerritorialCrops.availableSeeds(r,speciesId)+1e-8<quantity){announce('Semi identificati e freschi insufficienti.');return;}
 // Il motore agricolo esistente gestisce il prelievo dei lotti al completamento.
 // Il piano non consuma semi prima della semina effettiva.
 r.experimentalSowingPlan={speciesId,amount:quantity,requiredWork:1,doneWork:0,requestedDay:S.day};
 S.sowingEventPrompt=null;
 save();closeModal();renderAll();announce('Semina programmata: richiede 1 unità di lavoro sottratta alla Raccolta.');
});

function queueAbandonedReturn(group){if(!S.returnDecisions)S.returnDecisions=[];S.returnDecisions.push(group);activateNextReturnDecision();}
function activateNextReturnDecision(){
 if(S.pending||!S.returnDecisions?.length)return;
 while(S.returnDecisions.length){
  const group=S.returnDecisions.shift();
  resolveAbandonedReturn(0,{kind:'abandoned-return',group});
 }
}

function abandonedReturnEvent(p){
 const g=p.group,target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0,need=Math.ceil(g.people*days*MOVE_RATION),available=Math.max(0,Number(reg(g.from)?.food)||0),carried=Math.min(available,g.people*CARGO_LIMIT_PER_PERSON),ratio=need>0?clamp(carried/need,0,1):1,estimated=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));
 const detail='i ripari sono vuoti e non vi sono segni recenti della comunità',declared=contextualCatalogEvent('return.decision.abandoned-camp',{region:g.from,destination:g.target,detail});
 const native=route?[['Ristabilire il campo','Il vecchio campo torna a essere abitato.','ristabilire'],['Raggiungere la comunità',`Nuovo viaggio di circa ${elapsedAlbe(days)}; superstiti stimati ${estimated} su ${g.people}.`,'raggiungere-comunita']]:[['Ristabilire il campo','Non è stata individuata una via terrestre percorribile verso la comunità.','ristabilire']];
 const selected=declared?declared.choices.filter(c=>route||c[2]!=='raggiungere-comunita').map(c=>[c[0],c[1]]):native.map(c=>[c[0],c[1]]);
 return {title:declared?.title||'Il campo abbandonato',text:declared?.text||`Il gruppo è tornato in ${displayName(g.from)}, ma la comunità non è più qui. Può ristabilire il campo oppure affrontare un nuovo viaggio verso ${displayName(g.target)}.`,choices:selected};
}
function resolveAbandonedReturn(choice,p){const g=p.group,old=reg(g.from);if(!old)return;const tools=g.tools||{};if(choice===0){CivEngine.receivePeople(old,g.people,g.ageManifest,Math.max(0,S.day-(g.started||S.day)));addToolCargo(CivEngine.ensure(old),tools);if(g.eventObservations)commitExpeditionEventObservations({eventObservations:g.eventObservations});old.abandonedTo=null;if(!movementNotice('camp-restored',{origin:g.from,destination:g.from,region:g.from,detail:`${g.people} persone scelgono di rimanere e ristabiliscono il vecchio campo.`}))note('cronaca','Il vecchio campo viene ristabilito',`${g.people} persone scelgono di rimanere in ${displayName(g.from)}.`,g.from);}else{const target=reg(g.target),route=target?moveRoute(g.from,g.target,g.people,true):null,days=route?.days||0;if(!route)return;
 const food=Math.min(Math.max(0,Number(old.food)||0),g.people*CARGO_LIMIT_PER_PERSON),need=Math.ceil(g.people*days*MOVE_RATION),ratio=need>0?clamp(food/need,0,1):1,survivors=Math.max(0,Math.floor(g.people*(((S.unifiedCatalog?.events?.find(x=>x.id==='campo-abbandonato')?.returnSurvival?.minimumPercent??35)/100)*(1-ratio)+ratio)));old.food=Math.max(0,old.food-food);S.migrations.push({from:g.from,to:g.target,people:g.people,ageManifest:g.ageManifest,started:g.started||S.day,survivors,hungerLoss:g.people-survivors,cargo:{food,wood:0,forage:0,material:0,medicinal:0},tools,founding:target?.pop<=0,total:false,forced:true,reunion:true,eventObservations:g.eventObservations||[],route,travelDays:days,end:S.day+days});note('cronaca','Il gruppo riparte',`${g.people} persone lasciano il campo vuoto per raggiungere ${displayName(g.target)}.`,g.from);}}
