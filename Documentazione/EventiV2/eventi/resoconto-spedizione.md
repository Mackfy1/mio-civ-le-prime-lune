# Scheda — Resoconto della spedizione

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `resoconto-spedizione`, categoria `report`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/32-interfaccia-regione.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Il riassunto viene da expeditionNarrativeSummary(report,data) con regioni realmente attraversate, diari e sopravvissuti; `NativeSlots.apply('resoconto-spedizione/intro',...)` può cambiare la sola presentazione. Con survivors===0 si mostra «AVVISO · SPEDIZIONE SCOMPARSA» e «Nessun resoconto dettagliato è disponibile: non è tornato alcun testimone.»; con superstiti si visualizzano conoscenze regionali, decisioni, cronaca completa, rischio tecnico, oggetti/supplies e due controlli UI: «Continua a esplorare» solo se survivors>0 e «Ho capito». Non esiste testo unico che sostituisca ogni ramo.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

Non è una decisione con tre scelte: showExpeditionReport() è richiamata se S.expeditionReports.length>0, con priorità di visualizzazione rispetto ai nuovi eventi. Se un altro modal è aperto, accoda la presentazione; mette il Gioco in pausa e mostra il primo report della coda. La risoluzione della spedizione lo genera da fatti accumulati da processExpeditionDay/resolveExpedition.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

La finestra mostra dati d.data, knowledgeSnapshot, faunaAfter, discoveries, log, expeditionArchive e statistiche. Il mero report non genera risorse, persone o conoscenze: queste azioni appartengono a resolveExpedition/commitExpeditionEventObservations nel motore, con ritorno di sopravvissuti. Il consenso/chiusura UI rimuove/acknowledge la voce dalla coda secondo gli handler originali, senza duplicare la consegna materiali.

## G. Persistenza, salvataggi e ripetizioni

S.expeditionReports e S.expeditionArchive contengono dati di resoconto e storici, S.expeditions l'eventuale gruppo ancora attivo; ui.reportOpen è stato finestra. Non cancellare i rapporti nelle migrazioni JSON e non inventare testimonianze quando survivors=0. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Report da spedizione con 0/1/molti superstiti; medesima conoscenza visibile al rientro, nessuna falsa scoperta in assenza testimoni; report bloccato dietro modal, coda con più report, dismiss e continuazione; salvataggio/reload durante report aperto, assenza doppi effetti. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 32-interfaccia-regione.js:32-131 (Git blob 7cf446f078f37846b0055f524af2fd6247484800)

```javascript
function expeditionReport(title,description,region,severity){
 note(severity==='danger'?'avvisi':'cronaca',title,description,region);
 const feedId=S.feed[0]?.id||null;S.expeditionReports.push({title,description,region,severity,day:S.day,feedId});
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
 if(d.survivors===0){openModal(modalShell('AVVISO · SPEDIZIONE SCOMPARSA',r.title,`<div class="expedition-narrative-lead"><p>${esc(narrative)}</p></div><p class="option-desc">Nessun resoconto dettagliato è disponibile: non è tornato alcun testimone.</p><div class="modal-actions"><button class="btn-main" id="ackExpedition">Ho capito</button></div>`),'report');return true;}
 const body=`<div class="expedition-narrative-lead"><p>${esc(narrative)}</p></div>
 ${S.settings.technical&&Number.isFinite(d.riskPressure)?`<details class="report-disclosure"><summary>PRESSIONE DI RISCHIO · SOLO VISTA TECNICA</summary><div class="report-disclosure-body"><div class="region-data"><span>Pressione finale accumulata</span><strong>${fmt(d.riskPressure,2)} punti</strong></div><div class="region-data"><span>Giorni misurati</span><strong>${d.riskDays||0}</strong></div><div class="region-data"><span>Fascia</span><strong>${RiskPressureEngine.band(d.riskPressure).label}</strong></div><p class="option-desc">Pressione accumulata usata come uno dei fattori per attivare eventi coerenti con il territorio.</p></div></details>`:''}
 <details class="report-disclosure expedition-knowledge-detail"><summary>CONOSCENZE REGIONALI · ELENCO DETTAGLIATO</summary><div class="report-disclosure-body">${KNOWLEDGE_KEYS.map(k=>{let text=d.knowledgeNarratives?.[k]||'Nessuna informazione attendibile.';if(k==='fauna'){const known=Object.keys(d.faunaAfter||{}).filter(n=>['avvistamento','conosciuta','studiata'].includes(d.faunaAfter[n]));const tracks=Object.values(d.faunaAfter||{}).filter(v=>v==='tracce').length;text=known.length?faunaNarrative(r.region,known,tracks):tracks?(tracks===1?'È stata rilevata una serie di impronte non ancora identificata.':'Sono state rilevate più serie di impronte non ancora identificate.'):'Non esistono informazioni attendibili.';}return `<div class="exp-card"><h3>${KNOWLEDGE_LABELS[k]} - ${knowledgeLevelText(d.knowledgeSnapshot?.[k]?.level||0)}</h3><p>${esc(text)}</p></div>`;}).join('')}<div class="report-section compact"><h3>ALTRE SCOPERTE RIFERITE</h3><ul class="report-list">${findings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></details>
 <details class="report-disclosure"><summary>DECISIONI PRESE · ${decisions.length}</summary><div class="report-disclosure-body">${decisions.length?`<ul class="report-list">${decisions.map(x=>`<li>${dayLabel(x.day)}: ${esc(x.text)}</li>`).join('')}</ul>`:'<p class="option-desc">Nessuna decisione straordinaria.</p>'}</div></details>
 <details class="report-disclosure"><summary>CRONACA COMPLETA · ${regionalHistory.length} SPEDIZION${regionalHistory.length===1?'E':'I'}</summary><div class="report-disclosure-body"><div class="report-section compact"><h3>PREPARAZIONE</h3><div class="region-data"><span>Obiettivo</span><strong>${esc((EXP_OBJECTIVES[d.objective]||EXP_OBJECTIVES.generale).label)}</strong></div><div class="region-data"><span>Profondità</span><strong>${esc((EXP_DEPTH[d.depth]||EXP_DEPTH.ordinaria).label)}</strong></div><div class="region-data"><span>Provviste iniziali</span><strong>${esc((EXP_SUPPLIES[d.supply]||EXP_SUPPLIES.moderate).label)}</strong></div><div class="region-data"><span>Durata</span><strong>${elapsedAlbe(d.duration||0)}</strong></div></div><div class="report-section compact"><h3>ESITO DEL GRUPPO</h3><div class="region-data"><span>Partiti</span><strong>${d.crew??'—'}</strong></div><div class="region-data"><span>Rientrati</span><strong>${d.survivors??'—'}</strong></div><div class="region-data"><span>Condizione</span><strong>${d.injured?`${d.injured} feriti`:'Nessun ferito'}</strong></div>${S.settings.technical?`<div class="region-data"><span>Cibo raccolto durante la missione</span><strong>${fmt(d.foraged||0,2)} unità</strong></div>${(d.foragingSessions||[]).map(f=>`<div class="region-data"><span>Sosta di ricerca cibo (${fmt(f.days,0)} albe)</span><strong>${fmt(f.found,2)} raccolto / ${fmt(f.consumed,2)} consumato · saldo ${fmt(f.balance,2)}</strong></div>`).join('')}`:''}</div>${completeJourney.length?completeJourney.map(x=>`<div class="exp-entry ${esc(x.type||'evento')}"><div class="exp-entry-time">Spedizione ${x.expeditionIndex}<br>${dayLabel(x.day)}</div><div class="exp-entry-text">${esc(x.text)}</div></div>`).join(''):'<p class="option-desc">Nessuna voce registrata.</p>'}</div></details>
 <div class="notice">${critical?'La spedizione ha avuto conseguenze gravi per la comunità.':'Le notizie sono arrivate al campo e sono entrate nella conoscenza della civiltà.'}</div><div class="modal-actions">${d.survivors>0?'<button class="btn-outline" id="continueExpedition">Continua a esplorare</button>':''}<button class="btn-main" id="ackExpedition">Ho capito</button></div>`;
 openModal(modalShell(critical?'AVVISO · RICOGNIZIONE':'RESOCONTO · RICOGNIZIONE',r.title,body),'report');return true;
}
function continueExploringRegion(){if(!ui.reportOpen||!S.expeditionReports?.length)return;const id=S.expeditionReports[0].region;S.expeditionReports.shift();ui.reportOpen=false;$('closeModal').hidden=false;ui.modal=null;$('overlay').hidden=true;ui.selected=id;save();renderAll();showExplore();}
function acknowledgeExpeditionReport(){
 if(!ui.reportOpen)return;
```

### 34-spedizioni-percorsi.js:236-282 (Git blob baa4ce4f9e209069aa0b94f57ff837d9580eca3e)

```javascript
   const sightChance=1-Math.exp(-density*surveyArea*(special?.47:.22)*visibility*(prior>=2?1.2:1));
   const salt=[...name].reduce((a,ch)=>(a*37+ch.charCodeAt(0))%100003,23);
   const seed=(e.started||1)*71.37+(S.day||1)*13.81+Number(e.region.slice(1))*131.31+(e.crew||1)*17.11+salt;
   const sight=rand(seed+17.17)<sightChance,trace=!sight&&rand(seed+43.43)<trackChance;
   return {name,pop,sight,trace,weight:Math.max(trackChance,sightChance)};
  }).filter(x=>x.sight||x.trace).sort((a,b)=>Number(b.sight)-Number(a.sight)||b.weight-a.weight);
  let recorded=0,maxContacts=special?(e.depth==='approfondita'?8:6):4;
  for(const x of opportunities){
   if(recorded>=maxContacts)break;
   const previous=destination.faunaKnowledge[x.name]||'ignoto';
   if(x.sight){
    const priorReports=FaunaKnowledgeV138.reports(destination,x.name).some(v=>v.kind==='avvistamento');
    FaunaKnowledgeV138.record(destination,e.region,x.name,'avvistamento','spedizione');
    if(['avvistamento','conosciuta'].includes(previous)&&priorReports)destination.faunaKnowledge[x.name]='conosciuta';
   }else{
    FaunaKnowledgeV138.record(destination,e.region,x.name,'tracce','spedizione');
   }
   recorded++;
  }
  if(recorded){learned=true;e.discoveries.push(recorded===1?'segni o avvistamenti di fauna realmente incontrata':'diverse tracce o osservazioni di fauna nei luoghi attraversati');}
  const faunaAfterLevel=faunaDocumentedLevel(destination);
  if(faunaAfterLevel>faunaBeforeLevel)knowledgeChanges.push({key:'fauna',from:faunaBeforeLevel,to:faunaAfterLevel,text:knowledgeNarrative(d,destination,'fauna',faunaAfterLevel),narrativeChanged:true});
  const stillUnknown=faunaKnowledgeIncomplete(d,destination);destination.knowledgeNovelty=destination.knowledgeNovelty||{};destination.knowledgeNovelty.fauna=stillUnknown;if(!stillUnknown)destination.knowledge.fauna.reliability=Math.max(destination.knowledge.fauna.reliability,.90);destination.known=derivedKnownLevel(destination);
 }
 // La denominazione è un'informazione comunicata al ritorno, autonoma dal grado di conoscenza.
 const nameIntroduced=crew>0&&!abandonedReturn&&!destination.nameKnown&&ensureKnowledge(destination).territorio.level>=1;
 if(nameIntroduced){destination.discoveredName=safeDiscoveredName(e.region);destination.nameKnown=true;}
 // La memoria di un gruppo annientato è perduta; non trasferire né campioni né osservazioni.
 if(crew>0&&!abandonedReturn){commitExpeditionEventObservations(e);source.material=(source.material||0)+(e.samples||0);}
 const discoveries=e.discoveries.length?` Il gruppo riferisce di ${e.discoveries.join(', ')}.`:'';
 const hardships=e.injured?` ${e.injured} persona${e.injured>1?'e sono rientrate ferite':' è rientrata ferita'}.`:'';
 const sustain=` Durante la missione il gruppo ha integrato le provviste con ${narrativeAmount(e.foraged||0,e.crew*DAILY_RATION*3)} di cibo raccolto realmente sul territorio.`;const equipmentOutcome=carried<=0?'':lost<=.001?` Le attrezzature portate con la spedizione sono state tutte riportate al campo.`:returned<=.001?` Le attrezzature portate con la spedizione sono andate perdute.`:` Una parte delle attrezzature è tornata al campo, mentre ${narrativeAmount(lost,carried)} è andata perduta durante il viaggio.`;
 const faunaAfter={...(destination.faunaKnowledge||{})},newFauna=Object.keys(faunaAfter).filter(name=>['avvistamento','conosciuta','studiata'].includes(faunaAfter[name])&&!['avvistamento','conosciuta','studiata'].includes((e.faunaBefore||{})[name]||'ignoto')),newTracks=Object.keys(faunaAfter).filter(name=>faunaAfter[name]==='tracce'&&(e.faunaBefore||{})[name]!=='tracce');if(crew>0&&!abandonedReturn){for(const sp of newFauna)FaunaKnowledgeV138.record(destination,e.region,sp,'avvistamento','spedizione');for(const sp of newTracks)FaunaKnowledgeV138.record(destination,e.region,sp,'tracce','spedizione');}
  const reportData={nameIntroduced,communicatedName:crew>0?officialRegionName(e.region):null,landscapeForageText:crew>0?forageLandscapeText(d,destination):null,vegetationSnapshot:crew>0?observedVegetationProfile(destination):null,floraWithoutForage:crew>0?floraNarrative(d,destination,ensureKnowledge(destination).flora.level,true):null,startedDay:e.started,mode:e.mode,objective:e.objective||'generale',seasonIndex:season(),seasonName:seasonNames[season()],depth:e.depth||'ordinaria',knowledgeBefore:e.knowledgeBefore||{},narrativesBefore:e.narrativesBefore||{},faunaBefore:e.faunaBefore||{},faunaAfter,newFauna,newTracks,knowledgeChanges,knowledgeSnapshot:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,{...ensureKnowledge(destination)[k],...(k==='fauna'?{level:faunaDocumentedLevel(destination)}:{})}])),knowledgeNarratives:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,knowledgeNarrative(d,destination,k,ensureKnowledge(destination)[k].level)])),supply:e.supply||'moderate',crew:e.crew,survivors:crew,injured:e.injured||0,eventDeaths:e.eventDeaths||0,eventCount:(e.triggered||[]).length,predatorEncounters:e.predatorEncounters||0,predatorSpecies:e.predatorSpecies||[],duration:S.day-e.started,expected:e.expectedDays||expeditionDays(e.mode),discoveries:[...e.discoveries],log:normalizedExpLog(e),learned,foraged:e.foraged||0,foragingSessions:(e.foragingSessions||[]).map(x=>({...x})),trainingDays:e.trainingDays||0,trainingGain:crew>0?(e.trainingGain||0)*clamp(crew/Math.max(1,e.crew),0,1):0,riskPressure:Number(e.riskPressure)||0,riskDays:Number(e.riskDays)||0,riskByPhase:{...(e.riskByPhase||{})},riskPeakDaily:Number(e.riskPeakDaily)||0,equipmentSnapshot:{stock:Number(e.departureToolStock)||0,equipped:Number(e.departureEquipped)||0,carried:Number(e.departureEquipped??e.carriedEquipment)||0,abandoned:Math.max(0,carried-remainingGear),returned:Number(e.returnedEquipment)||0,lost:Number(e.lostEquipment)||0,coverage:Number(e.departureEquipment)||0,priority:Number(e.departureEquipmentPriority)||0},route:e.route?{path:[...e.route.path],distanceKm:e.route.km,travelDays:e.route.days}:null};if(crew===0){reportData.discoveries=[];reportData.log=[];reportData.newFauna=[];reportData.newTracks=[];reportData.knowledgeChanges=[];reportData.knowledgeNarratives={};reportData.knowledgeSnapshot={};reportData.faunaAfter={};}if(!S.expeditionArchive)S.expeditionArchive=[];S.expeditionArchive.push({region:e.region,day:S.day,data:JSON.parse(JSON.stringify(reportData))});if(S.expeditionArchive.length>120)S.expeditionArchive.shift();
 ExperienceEngine.recordExpedition(reportData,e.region);
 if(crew===0){expeditionReport('La spedizione non è tornata',`Nessuno dei ${e.crew} esploratori inviati verso ${displayName(e.region)} ha fatto ritorno. Le conoscenze raccolte sono perdute.`,e.region,'danger');S.expeditionReports.at(-1).data=reportData;const feed=S.feed.find(f=>f.id===S.expeditionReports.at(-1).feedId);if(feed){feed.expeditionData=reportData;feed.expeditionRegion=e.region;}}
 else {expeditionReport('Rapporto della spedizione',`${crew} esploratori rientrano da ${displayName(e.region)} dopo ${elapsedAlbe(S.day-e.started)}.${hardships}${discoveries}${sustain}${equipmentOutcome}${learned?' Le osservazioni hanno accresciuto la conoscenza della regione.':' Le informazioni non bastano per modificare la conoscenza generale.'}`,e.region,crew<e.crew?'danger':'info');S.expeditionReports.at(-1).data=reportData;const feed=S.feed.find(f=>f.id===S.expeditionReports.at(-1).feedId);if(feed){feed.expeditionData=reportData;feed.expeditionRegion=e.region;}}
 if(abandonedReturn)queueAbandonedReturn({type:'expedition',from:e.from,target:source.abandonedTo,people:crew,ageManifest:e.ageManifest,started:e.started,tools:{esplorazione:returned},eventObservations:[...(e.eventObservations||[])],expeditionId:e.id});
}

function expPhaseName(phase){return phase==='outbound'?'andata':phase==='search'?'ricerca':phase==='return'?'ritorno':'spedizione';}
function expLog(e,type,text,day=S.day,phase=e.phase){
 if(!Array.isArray(e.log))e.log=[];
 const last=e.log[e.log.length-1];
 if(last&&typeof last==='object'&&last.text===text&&last.day===day)return;
 e.log.push({day,type,phase,text});
}
```
