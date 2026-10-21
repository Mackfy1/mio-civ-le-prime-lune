# Scheda — Situazioni correnti della comunità

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sui sorgenti main, 21 ottobre 2026. **Non testato nel Gioco, non certificato con salvataggi legacy o nuova architettura.** ID catalogo `situazioni-correnti-v1-41`, categoria `signals-common`. Il contratto rappresenta un segnale/strato narrativo, NON una nuova meccanica di simulazione.

## A. Identità e proprietario effettivo

I proprietari sono `CommunitySignals`, `SeasonalPlanning` o il tick del Gioco, secondo il caso. Sorgenti primarie e linee sono incluse in Appendice A; la presentazione attraversa `NativeSlots` e `UnifiedEvents`, senza handler numerico delle scelte. Il catalogo non deve contenere JS eseguibile o mutare direttamente lo stato.

## B. Testo originale e varianti

Il contratto comune non ha una singola title generativa nativa: si passa dall'original item.title/item.text. NativeSlots.bulletin trova gli signal con titolo originale, applica eventuali sostituzioni, poi commonSignal applica il livello comune «situazioni-correnti-v1-41/intro» sulla stessa stringa. UnifiedEvents.bulletin completa la presentazione usando il titolo di origine per binding. Una modifica indiscriminata del testo comune può sovrascrivere testi specifici: documentare la precedenza dei livelli.

Le **stringhe originali integrali** (inclusi interpolate del mondo e messaggi alternativi) sono trascritte nella loro funzione JavaScript nell'Appendice A, che ha priorità rispetto alle etichette incomplete `{{originale}}` del catalogo. Non sostituire contesti differenti con un titolo generico.

## C. Condizioni di disponibilità, frequenza e precedenze

CommunitySignals.current() aggrega a richiesta, non a nuova alba, le segnalazioni food(), health(), morale(), expedition(), HuntingWatch.current(), SeasonalPlanning.signal(). Filtra ogni famiglia dai suoi dati: non è un tipo autonomo di crisi e non si attiva con un solo giorno o probabilità. Contiene segnali di fame, protezione scorte, convalescenze, morale, spedizioni, caccia e inverno.

## D. Destinatari, misure e contesti

I lettori usano regioni realmente abitate, dati dell'ultima alba quando richiesto, popolazione, lavoro/spedizioni e fondi realmente accessibili. La categoria non sposta risorse da una regione all'altra né anticipa una conoscenza non acquisita. Distinguere cronache feed periodiche da segnali UI ricalcolati a ogni vista.

## E. Scelte del giocatore

**Nessuna**: questo contratto è di segnalazione o testo di interfaccia. Le eventuali azioni sul pannello Politiche, scorte, cura, caccia o spedizioni sono normali controlli del Gioco e non alternative di un evento sociale. NativeSlotRegistry non deve attribuire pulsanti fittizi.

## F. Effetti reali e conseguenze indirette

Nessun effetto su morale, fame, feriti, caccia, riserve o spedizioni dalla sola chiamata a current(). Le gravità e le descrizioni sono derivate dai motori e aggiornate al rendering; non aggiungere una registrazione S.feed automatica per ogni visualizzazione.

## G. Persistenza e idempotenza

La segnalazione dinamica può non essere memorizzata autonomamente: deriva da S.regions/civ.last/S.expeditions/S.morale/S.metrics e dallo stato di fauna/caccia. Quando esiste una nota feed separata, quella è persistita in S.feed con giorno e titolo; le patch di testo non devono rigenerarla automaticamente. Salvataggi v1.61/v1.62 richiedono normalizzazione e verifica per i campi specifici. Non confondere la mancanza di un ledger dell'avviso con il fallimento della meccanica.

## H. Dipendenze e collegamenti

Questa scheda può utilizzare `StockEngine`, `RationPolicy`, `HealthEngine`, `CivEngine`, `ExperienceEngine`, `HuntingWatch`, `SeasonalPlanning` e percorsi/spedizioni; ognuno conserva la proprietà dei propri effetti reali. Le narrazioni formative possono leggere gli esiti ma non si attivano perché un titolo è stato mostrato.

## I. Separazione dei sistemi

Rimpiazzabili: titoli, testi, livelli di attenzione e condizioni di presentazione supportate. Da preservare: fonti dei dati reali, calcolo delle risorse/coorti/morale, regole di rischio o nutrizione, normalizzazione e salvataggi. Nessun duplicato di un motore numerico nel formato degli eventi.

## J. Specifica dichiarativa futura, non implementata

Record di tipo `signal`/ `season` con ID persistente, lettori verificati e template sicuro, condizione derivata da dati di gioco reali, rendering separato dal tick e dai comandi delle politiche. Controllare i binding tra titolo originale e patch specifiche/comuni, preservando le segnalazioni storiche del feed se esistenti.

## K. Prove di equivalenza — DA ESEGUIRE

Presentazione combinata di segnali contemporanei senza duplicare stato, ordine food-health-morale-expeditions-hunting-season, override sia specifico sia comune, titolo originale vs modificato, nessuna nota cronaca per ogni render, coorti e scorte invariati. Confrontare i casi su input JSON identici, sia prima/dopo render che dopo salva/ricarica. Ogni test deve verificare che le variabili di gioco e le coorti siano invariate dalla sola visualizzazione. **Eseguita solo lettura statica; nessun browser e nessun nuovo esecutore testati.**

## Appendice A — estratti integrali originali delle funzioni rilevanti

### 29-politiche-interfaccia.js:180-276, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6

```javascript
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
   if((days<(S.unifiedCatalog?.events?.find(e=>e.id==='la-fame-si-avvicina')?.nativeThreshold??3)&&c.last?.lastAlba===S.day)||hungry)results.push({region:r.id,days,need,available,protectedNow,restricted,hungry,voluntary:!!c.last?.rationVoluntary});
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
   items.push({kind:'food',severity:critical?'critical':'attention',title:f.restricted?'Razioni ostacolate dalle riserve':f.hungry?'Razioni inferiori alla scelta del popolo':'Provviste ordinarie limitate',text:explanation});
  }
  for(const h of this.health()){
   const region=displayName(h.region),parts=[`${h.count} ${h.count===1?'persona ferita':'persone ferite'}`];
   if(h.grave)parts.push(`${h.grave} ${h.grave===1?'grave':'gravi'}`);
   const explanation=h.shortage?
    `A ${region}: ${parts.join(', ')}. Con le scorte attuali le piante medicinali non bastano per un trattamento completo. La guarigione naturale resta possibile.`:
    `A ${region}: ${parts.join(', ')}. È in vigore la politica «Cure per tutti»; l'assistenza dipende dalle scorte medicinali locali.`;
   items.push({kind:'population',severity:h.grave||h.shortage?'critical':'attention',title:h.shortage?'Rimedi insufficienti per i feriti':'Persone in convalescenza',text:explanation});
  }
  const m=this.morale();
  if(m.low){
   const seen=[m.hungry?'razioni insufficienti nell’ultima alba':'',m.deaths?'perdite legate alla fame o all’esposizione':''].filter(Boolean);
   items.push({kind:'morale',severity:S.morale<30?'critical':'attention',title:'Lo spirito della comunità è fragile',text:`La comunità appare ${moraleText().toLowerCase()}. ${seen.length?'Fra le condizioni registrate: '+seen.join(' e ')+'. ':''}Il Morale dipende anche dalle condizioni materiali; questo non equivale a una controversia sociale o a una ribellione.`});
  }
  for(const x of this.expedition()){
   const messages=[x.injured?`${x.injured} ${x.injured===1?'ferito':'feriti'}`:'',x.hunger?'privazioni alimentari':'',x.lowFood?'provviste scarse rispetto al viaggio previsto':''].filter(Boolean);
   items.push({kind:'expeditions',severity:x.hunger||x.lowFood?'critical':'attention',title:'Una spedizione richiede attenzione',text:`Il gruppo diretto a ${displayName(x.expedition.region)} segnala: ${messages.join(', ')}. Le condizioni della spedizione sono descritte nel suo resoconto.`});
  }
  for(const h of HuntingWatch.current())items.push({kind:'hunting',severity:h.severity,title:h.title,text:h.text,region:h.region});
  const seasonal=SeasonalPlanning.signal();if(seasonal)items.push(seasonal);
  return items.map(item=>UnifiedEvents.bulletin(item,NativeSlots.bulletin(item)));
 },
 summary(kind){return this.current().filter(x=>x.kind===kind);},
 byCategory(kind){return this.current().filter(x=>x.kind===kind).map(x=>this.signalBox(x)).join('');},
 signalBox(x){return `<div class="mc-signal ${x.severity==='critical'?'critical':''}"><strong>${esc(x.title)}</strong>${esc(x.text)}</div>`;},
 header(id,message,alert=false){const el=$(id);el.hidden=!message;el.textContent=message||'';el.parentElement?.parentElement?.classList.toggle('exp-attention',!!message&&alert);}
```

### 23-registro-slot-nativi.js:68-80, blob db9e4c8c370ccee636dbdd3ece2cc21e355a23ed

```javascript
 bulletin(item){if(!item||typeof item.title!=='string')return item;
  for(const [id,d] of Object.entries(NativeSlotRegistry))if(d.kind==='signal'&&d.runtime===item.title){
   return this.commonSignal({...item,title:this.apply(id+'/title',item.title),text:this.apply(id+'/intro',item.text)});
  }
  if(['Provviste ordinarie limitate','Razioni inferiori alla scelta del popolo'].includes(item.title))
   return this.commonSignal({...item,text:this.apply('la-fame-si-avvicina/intro',item.text)});
  if(item.kind==='hunting'&&(item.title.startsWith('Nessuna preda trovata:')||item.title.startsWith('Nessuna cattura recente:')))
   return this.commonSignal({...item,text:this.apply('prede-non-trovate/intro',item.text)});
  return this.commonSignal(item);
 },
 commonSignal(item){return {...item,text:this.apply('situazioni-correnti-v1-41/intro',item.text)};
 },
 chronicle(type,title,text){
```

### 26-eventi-unificati.js:67-79, blob bfd256b63d811378f8f08d51c887af63bf1b0ac3

```javascript
 bulletin(original,patched){
  if(!original||!patched||typeof original.title!=='string')return patched;
  // Detect the original runtime name before stable legacy patches change its display title.
  // Severity, emission conditions and consequences remain owned by CommunitySignals.
  const binding=Object.entries(NativeSlotRegistry).find(([id,s])=>s.kind==='signal'&&s.runtime===original.title);
  const e=binding&&this.find(binding[0]);
  if(!e||e.kind!=='signal')return patched;
  const keepLegacyTitle=e.title===original.title&&patched.title!==original.title;
  return {...patched,
    title:keepLegacyTitle?patched.title:this.field(e.title,patched.title,{regionId:original.region||null}),
    text:this.field(e.text,patched.text,{regionId:original.region||null})
  };
 },
```
