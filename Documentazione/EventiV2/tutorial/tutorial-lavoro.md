# Scheda — Tutorial lavoro: I primi incarichi comuni

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE SUL CODICE main (nessun test gameplay eseguito).** Data 21/10/2026; ID catalogo **tutorial-lavoro**, runtime **WorkTutorial.show**, categoria **tutorial**, nessuna decisione formativa sociale. La presente scheda conserva anche TUTTI i frammenti narrativi originali, le sei schermate e la schermata risultati, nella trascrizione integrale del codice in appendice. Sorgente primaria Modularizzazione/src/gioco/js/29-politiche-interfaccia.js:306-422, blob 66fdd3b2a3727db91c9403d4e1c19b34d32242e6.

## A. Identità, proprietario e collegamenti

WorkTutorial è il proprietario: state/start/knownHuntable/select/options/row/rows/craftRows/results/show/observe/finish/exit. Il registro NativeSlotRegistry in 23-registro-slot-nativi.js associa tutorial-lavoro a WorkTutorial.show, senza choiceIds: i controlli del tutorial modificano direttive reali, ma non sono quattro o più scelte ordinarie gestite da SocialEngine.resolve. Bootstrap in 39-laboratorio-regioni.js:53 presenta prima rapporti, pending e prologo Origine; quando il prologo è chiuso (32-interfaccia-regione.js:26), se giorno 1 e tutorial non visto, chiama WorkTutorial.start(). Event handlers in 38-import-export-bootstrap.js:9,33,42.

## B. Testi narrativi originali e loro composizione

Titolo originale: «I primi incarichi comuni», kicker «LE PRIME LUNE · GUIDA ALLE DIRETTIVE». Le schermate sono:
1. «PASSO 1 DI 6 · GLI INCARICHI» — lavoro e priorità globali (numeri 1..4 o esclusione); funzioni rows('activity').
2. «PASSO 2 DI 6 · COSA RACCOGLIERE» — priorità di raccolta differenziate; rows('harvest').
3. «PASSO 3 DI 6 · SPECIE CACCIABILI» — solo fauna riconosciuta e visibile in regioni con livello known>=2; rows('hunt').
4. «PASSO 4 DI 6 · MATERIALI DA ESTRARRE» — autorizzazione ai materiali comuni; rows('extraction').
5. «PASSO 5 DI 6 · PRODUZIONE ATTREZZATURE» — categorie sbloccate e priorità **per ciascun campo**; craftRows().
6. «PASSO 6 DI 6 · IL PASSARE DI UN'ALBA» — scelta tra finire senza avanzare e osservare un'alba realmente simulata.
7. Schermata di risultato che mostra «PASSO 6 DI 6 · CIÒ CHE È ACCADUTO», soltanto dopo eventuale observe con giorno avanzato e nessun pending/report, e mostra results() costruito dai dati dell'ultima alba.

**Tutti i testi originali senza omissioni intenzionali** sono conservati nell'Appendice 1 (trascrizione esatta WorkTutorial da main, comprese le stringhe HTML e gli interpolatori JS). Non appiattire le descrizioni dei campi in un testo statico: i nomi e le quantità derivano da dati verificati del Gioco. La prima frase del passo 1 è editabile tramite NativeSlots.apply('tutorial-lavoro/intro',plain), e il titolo via NativeSlots.apply('tutorial-lavoro/title',title), 29-politiche-interfaccia.js:405-406. Nel catalogo, il placeholder del testo non è il testo narrativo.

### Varianti e condizioni della composizione

- Step 1 attività: allowedActions, ACTIVITIES e S.priorities; priorità globali.
- Step 2 raccolta: quattro categorie commestibile/foraggio/legname/medicinali da S.harvest.
- Step 3 caccia: knownHuntable() costruisce elenco di fauna effettivamente identificata dalle regioni con r.known>=2 e faunaVisibile; elenco vuoto mostra testo esplicito, non inventa specie.
- Step 4 estrazione: riga «Materiali comuni» solo se S.unlocked.estrazione; altrimenti messaggio «Questa attività non è disponibile alla comunità.»
- Step 5 attrezzature: se Artigianato non sbloccato, avviso. Altrimenti availableCraftCategories() e ciascun campo abitato; per configurazioni senza possibilità avviso dedicato. Ogni categoria usa r.civ.equipmentConfig.
- Risultati: soltanto regioni abitate che hanno civ.last.lastAlba === S.day; aggrega workByActivity, harvestByType, huntFood, huntedBySpecies, extracted, toolProduction ed equipmentProduction, con fallback per nessuna attività/preda/equipaggiamento.
- Gli stati del tutorial e i valori reali sono separati: cambiare pagina non genera alcun lavoro.

## C. Trigger, blocchi e priorità

WorkTutorial.start() (312-315) non apre se S.pending: presenta invece modalEvent(); altrimenti imposta seen=true, salva e apre show(1). L'avvio automatico al giorno 1 avviene solo dopo il prologo Origine oppure al bootstrap se origine già vista e tutorial non visto; eventi/rapporti pendenti hanno precedenza. WorkTutorial.show(step) controlla anch'esso S.pending e mantiene la partita in pausa. Non c'è selezione casuale, cooldown o limite giorno 3600 dell'albero SocialEngine: è una guida dell'interfaccia condizionata da seen.

## D–E. Destinatari e scelte

Destinatario: il giocatore che assegna priorità economiche reali alla comunità. Controlli del Tutorial non sono scelte narrative con ID tipo social: elementi HTML data-work-tutorial con comandi exit, 1..6, observe, finish; selettori data-tutorial-kind, data-tutorial-key, eventuale data-tutorial-region. **Non scambiare questi comandi UI con decisioni di evento narrativo.** L'ordine e tutti i testi dei pulsanti sono nell'Appendice.

## F. Conseguenze meccaniche reali

WorkTutorial.select(kind,key,value,regionId) normalizza value intero tra 0 e 4: per activity verifica allowedActions e scrive S.priorities[key]; harvest verifica proprietà esistente e scrive S.harvest[key]; hunt verifica knownHuntable e scrive S.hunt[key]=huntPriority(n); extraction accetta solo materiali se unlocked e scrive S.extraction.materiali; equipment richiede regionId e setCraftPriority(regionId,'equipment',key,n). Salva subito. I controlli non generano produzione, cibo o competenze: tali risultati vengono dai motori di lavoro quando trascorre realmente un'alba.

WorkTutorial.observe() se S.pending esce; altrimenti chiude UI, salva giorno iniziale, invoca advance(1), e mostra il risultato step 7 **solo** se S.day è avanzato e non vi sono pending/rapporti. Altrimenti notifica che il risultato si vedrà dopo la decisione in corso. WorkTutorial.finish() imposta seen=true, completed=true, lastDay=S.day, salva, chiude finestra e annuncia completamento; exit() scrive soltanto seen=true e salva. Sono effetti ben diversi: exit non è completed e finire non fa trascorrere automaticamente un'alba.

## G. Persistenza e salvataggi

baseState in 28-stato-salvataggi.js:2 inizializza tutorials.work {seen:false,completed:false,lastDay:null}; normalizeSave a righe 45-46 ricrea la struttura da o.day>1 o o.social.workTrial per legacy, segnando completed da workTrial. Le direttive scritte dalle schermate appartengono ai rispettivi campi S.priorities, S.harvest, S.hunt, S.extraction e config artigianali dei campi, **non** a S.tutorials. ui.workTutorialStep è stato UI volatile; il codice non registra quale step a metà sia aperto nel salvataggio. Se utente esce, seen impedisce apertura automatica alla prossima sessione; il tutorial può essere richiamato da altre interfacce, da verificare separatamente. WorkTutorial.start marca seen prima della fine: una partita interrotta dopo start non è necessariamente completed.

## H–I. Dipendenze ed eliminabilità

Predecessore prologo Origine al giorno 1; motori preservati: WorkCustom/WorkCohorts, fauna visibile/conoscenza, SkillsEngine, raccolta, caccia, estrazione, configurazioni EquipmentEngine per campo, normalizzazione coorti/salute, advance/tick, salvataggi e UI. La guida può essere riprogettata come narrazione e ordine di schermate; **non** si possono eliminare o reimplementare parallelamente le direttive e il relativo calcolo delle produzioni. WorkTutorial.show e results mescolano narrative/UI con letture di stato; WorkTutorial.select e observe chiamano azioni reali.

## J. Contratto di ricostruzione futura (non implementato)

Componente tutorial dichiarativo multi-passo con controlli tipizzati activity/harvest/hunt/extraction/equipment; ogni controllo deve invocare l'operazione nativa validata con i relativi vincoli e visualizzare esclusivamente le specie/tecnologie conosciute. Avanzamento alba solo attraverso advance(1) originale; risultato solo dopo avanzamento effettivo. Conservare flag seen/completed/lastDay e invarianti dei vecchi save. Il catalogo di testi non deve mai leggere/modificare arbitrariamente lo stato del Gioco.

## K. Test equivalenza — PROGETTATI e NON ESEGUITI

1. Nuova partita al giorno 1: prologo prima del Tutorial, pending/report prima di entrambi. Flag seen true quando start, completed soltanto a finish; exit lascia completed false.
2. Ogni step 1..6: confronto letterale testi, placeholder e pulsanti; UI con fauna ignota/nota, Artigianato bloccato, senza categorie attrezzature e campi multipli.
3. Ogni controllo: limiti 0..4, tipo/chiave/regione invalidi non modifica stato, chiavi valide scrivono solo il campo corretto e non producono risorse.
4. observe(): con advance reale e senza pendenti presenta output aggregato civ.last; con nuovo evento obbligatorio non deve mostrare risultati prematuri; finish senza observe non incrementa S.day.
5. Test regressione coorti sesso/età, lavoro e nutrizione su alba osservata; salvataggio/reload all'inizio, fra passi e dopo exit/finish; assenza di anteprime inventate.
6. Con testi slot modificati, i soli title/intro vengono personalizzati e i dati/azioni restano invariati.

**Esito test eseguiti:** sola ricostruzione statica da codice. Nessun test in browser, nessun confronto runtime effettuato.

## Appendice 1 — sorgente testuale integrale, WorkTutorial (linee 306–422)

Questa sezione conserva le stringhe originali COMPLETE del Tutorial nel loro contesto di composizione JavaScript, inclusi messaggi di caso vuoto, funzioni di selezione e risultati. Deve essere usata per recuperare i frammenti e non come nuova implementazione.

~~~javascript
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
   if(!S.unlocked?.estrazione||key!=='materiali')return;
   S.extraction.materiali=huntPriority(n);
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
  if(kind==='extraction'&&S.unlocked?.estrazione)data=[['materiali','Materiali comuni',huntPriority(S.extraction.materiali)]];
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
~~~
