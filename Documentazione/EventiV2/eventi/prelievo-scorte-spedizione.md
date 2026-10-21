# Scheda — Provviste aperte per un viaggio

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `prelievo-scorte-spedizione`, categoria `chronicle`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/34-spedizioni-percorsi.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Titolo cronaca originale «Provviste aperte per un viaggio». Corpo: «La comunità autorizza l’apertura di una parte della riserva di [campo] per preparare una spedizione verso [destinazione]. La regola delle scorte resta invariata.»; messaggio UI «Hai reso prelevabili soltanto le provviste mancanti. Puoi ora confermare la spedizione.». Fallback quando la riserva non basta: avviso ma **nessuna** cronaca di apertura.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

La cronaca segue un'azione esplicita di autorizzazione del giocatore nel pannello spedizione, quando rifornimento pianificato supera la quota liberamente disponibile ma esistono riserve protette sufficienti. Richiede spedizione/route valida, crew entro limiti, plan definito e riserva effettivamente capiente; non scatta automaticamente per un evento casuale.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

Calcola deficit=max(0,plan.food-StockEngine.free(r)), verifica StockEngine.held(r)>=deficit e r.food>=plan.food, poi StockEngine.releaseExact(r,deficit) riduce soltanto r.protectedFood della quantità autorizzata. Non modifica r.food totale, S.policy o magazzini di altri campi. Registra note cronaca, salva/renderizza e permette di tornare alla conferma spedizione che spenderà la provvista in una fase distinta.

## G. Persistenza, salvataggi e ripetizioni

S.regions[from].protectedFood e S.feed; le politiche generali/regionali restano invariate. L'operazione non è un bonus di cibo: un doppio click non può autorizzare più del deficit residuo, ma richiede test di race UI e reload. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Nessuna riserva, riserva insufficiente, riserva esatta, deficit zero, route mancante, politica emergenza e stagionale; verificare r.food invariato e protectedFood ridotto solo del deficit; salvataggio e conferma spedizione successiva senza doppio prelievo. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 34-spedizioni-percorsi.js:144-171 (Git blob baa4ce4f9e209069aa0b94f57ff837d9580eca3e)

```javascript
 const technical=S.settings?.technical?`<div class="exp-technical-calc">Cibo necessario ${fmt(plan.food,2)} · disponibile ${fmt(free,2)} · protetto ${fmt(protectedNow,2)}${needed>eps?` · mancante ${fmt(needed,2)}`:''}.</div>`:'';
 const reservePanel=canRelease?`<div class="notice" style="margin-top:10px"><strong>Le scorte protette possono aiutare gli esploratori.</strong><p>Puoi rendere prelevabile soltanto il cibo necessario a preparare questa spedizione. La riserva diminuirà, ma la politica scelta resterà invariata. Il cibo sarà caricato solo quando confermerai la partenza. Se annulli, le provviste già liberate rimarranno disponibili nel campo.</p><button type="button" class="btn-outline" id="releaseExpeditionFood">Libera le provviste necessarie dalla riserva</button></div>`:'';
 box.innerHTML=`${expeditionPlanSummary(plan,objective,depth,crew,supplyKey)}<div style="margin-top:7px">Costo previsto: <strong>${expeditionCostText(plan.food)}</strong>. Gli esploratori potranno cercare cibo durante il viaggio se necessario.</div><div style="margin-top:7px">${ability}</div>${technical}${reservePanel}`;
 const b=$('startExpedition');if(b)b.disabled=!plan.route||!ready||src.pop-crew<1;
}

function releaseExpeditionFood(){
 // Ricalcolare al momento della conferma: il giocatore può avere cambiato
 // numero di persone, durata o quantità di provviste dall'ultima anteprima.
 if(!$('expPreview')||!$('crewExp'))return;
 const region=ui.selected,from=exploredFrom(region),r=reg(from);
 if(!r||!canExplore(region)){announce('Questa spedizione non è più disponibile.');return;}
 const crew=Number($('crewExp').value),max=expeditionMax(from);
 if(!Number.isInteger(crew)||crew<EXP_MIN||crew>max){announce('Il gruppo supera il limite disponibile.');updateExpeditionPreview();return;}
 const plan=expeditionPlan(region,from,crew,$('objectiveExp')?.value||'generale',$('depthExp')?.value||'ordinaria',$('supplyExp')?.value||'moderate');
 if(!plan.route){updateExpeditionPreview();return;}
 const deficit=Math.max(0,plan.food-StockEngine.free(r));
 if(deficit<=1e-7){updateExpeditionPreview();return;}
 if(StockEngine.held(r)+1e-7<deficit||r.food+1e-7<plan.food){
  announce('La riserva non basta per preparare questa spedizione.');updateExpeditionPreview();return;
 }
 const released=StockEngine.releaseExact(r,deficit);
 if(released+1e-7<deficit){announce('Non è stato possibile aprire le provviste richieste.');updateExpeditionPreview();return;}
 note('cronaca','Provviste aperte per un viaggio',`La comunità autorizza l’apertura di una parte della riserva di ${displayName(from)} per preparare una spedizione verso ${displayName(region)}. La regola delle scorte resta invariata.`,from);
 save();renderAll();updateExpeditionPreview();
 announce('Hai reso prelevabili soltanto le provviste mancanti. Puoi ora confermare la spedizione.');
}

```

### 14-razioni-scorte.js:29-60 (Git blob d3e9b793caa4d7ee361d5d63e541acfd20ad16b8)

```javascript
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
```
