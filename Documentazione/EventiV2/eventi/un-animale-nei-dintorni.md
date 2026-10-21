# Scheda — Un animale nei dintorni

**Stato:** DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main del 21 ottobre 2026; **test gameplay e compatibilità reale NON ESEGUITI.** Contratto catalogo `un-animale-nei-dintorni`, categoria `chronicle`, proprietà tecnica dei moduli indicati sotto. Non è una nuova implementazione.

## A. Identità del contratto e owner

Il proprietario reale è il Gioco, principalmente `Modularizzazione/src/gioco/js/18-incidenti-predatori.js`, con collegamenti visibili nell'Appendice A. Il record nel catalogo `unifiedCatalogData.json` non autorizza da solo un effetto aggiuntivo; NativeSlots/NativeNarratives/UnifiedEvents possono modificare la presentazione. `28-stato-salvataggi.js` normalizza il salvataggio; i diversi owner della cronaca hanno guardie specifiche.

## B. Narrativa, testo originale e varianti

Titolo originale «Un animale nei dintorni»; due varianti di frase del codice, presso il campo o durante caccia/raccolta, con displayName e species reali, e conclusione che l'animale se ne va senza attaccare e le persone rientrano senza conseguenze.

Il sorgente in **Appendice A** conserva le stringhe originali nel loro contesto esatto, incluse condizioni per chiudere o mostrare schermate, fallback e interpolazioni. Il testo originale non è `{{originale}}` del catalogo.

## C. Trigger, condizioni, frequenza e precedenze

PredatorIncidentEngine.tick dopo scelta di specie e luogo da fauna reale esegue secondo sorteggio: se random(region,6)>=danger, l'incontro è un **avvistamento** e non genera decisione. Richiede pop>0, nessuna pending, predatore vivo aggressività>=20 e sorte ponderata riuscita. Il luogo può essere campo/caccia/raccolta solo se i lavori effettivi lo consentono.

## D. Destinatari e lettori

L'unità effettivamente interessata si ricava dai parametri del motore: regione o spedizione o comunità intera. Non assegnare nuove persone, conoscenze o risorse in base a un testo. L'evento usa dati correnti e, dove necessario, manifest/contesti persistenti, non numeri narrativi indipendenti dalla simulazione.

## E. Scelte del giocatore

Nessuna scelta narrativa autonoma per questo contratto. Eventuali pulsanti o azioni del pannello (quando presenti) appartengono alla UI del proprietario originale e non sono comandi del catalogo. Non permettere a un futuro editor di convertire una cronaca o un segnale in scritture arbitrarie dello stato.

## F. Effetti reali e differiti

FaunaKnowledgeV138.record registra l'avvistamento, PredatorIncidentEngine.record(...) incrementa contatori di incontri (senza feriti o morti) per specie/regione/luogo, ExperienceEngine.log, nota cronaca. Non apre pending e non chiama PredatorIncidentEngine.resolve, HealthEngine.add o CivEngine.takePeople. Eventuali narrazioni culturali future possono usare la registrazione, non un pericolo inventato.

## G. Persistenza, salvataggi e ripetizioni

FaunaKnowledge, ExperienceEngine.predatorIncidents, x.last, S.feed e giorni; nessuna interruzione al lavoro dopo un avvistamento innocuo. I dati si salvano nel JSON S. Ogni mutazione di stato o nota cronaca dovrebbe essere verificata al reload: il blocco WeakMap delle decisioni native non equivale a un ledger persistente per ogni famiglia di segnali.

## H. Dipendenze e collegamenti

L'evento dipende da motori reali di lavoro, demografia, salvataggio, conoscenza, scorte, fauna o movimentazione secondo il proprio owner. Sono preservati i numeri generati dal simulatore; i testi possono essere personalizzati separatamente. Altri eventi formativi che fanno riferimento a queste esperienze leggono stati e diari registrati, non una seconda ricostruzione narrativa.

## I. Separazione futuro Evento / Motore

Componenti trasferibili: titolo, corpo, varianti, condizioni di presentazione, link narrativo e nota cronaca. Componenti da non cancellare: regole e owner meccanici che producono il fatto, aggiornano manifest/risorse/coorti e persistono i dati; la forma testuale è solo una vista. Contenuto tecnico storico e comportamento effettivo sono verificati tramite le funzioni in Appendice A.

## J. Specifica per futuro formato (non implementata)

Un record dichiarativo che rappresenti il fatto verificato con ID stabile e visualizzazione tipizzata, usando gli stessi lettori del Gioco e senza azioni aggiuntive.  Per tutta la famiglia, non dichiarare completata la migrazione prima di test e confronto con il codice pin.

## K. Test equivalenza progettati, **NON ESEGUITI**

Avvistamento campo/caccia/raccolta con RNG controllato, note e memoria, popolazione/health immutate; assenza di specie o di caccia effettiva, nessuna attività inventata; doppia elaborazione e reload. Verificare inoltre dati S originali vs futuri, coorti età/sesso, alimentazione/salute e nessuna doppia conseguenza al salvataggio/ricaricamento. **Eseguito soltanto confronto e lettura statica del sorgente.**

## Appendice A — sorgente letterale degli effetti e testi

### 18-incidenti-predatori.js:1-75 (Git blob 793d17cd7496c85efbe73c1113dc32f67243ffb6)

```javascript
const PredatorIncidentEngine={
  random(regionId,salt=0){
    const seed=String(S.world?.seed||'').split('').reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,17);
    const index=Number(String(regionId).replace(/\D/g,''))||1;
    return rand(S.day*131+index*317+seed%100000+salt*877);
  },
  pressure(r,id){
    const m=EXCEL_REGION_MODEL.regions[id],area=Math.max(1,Number(m?.areaKm2)||1),candidates=[];
    for(const [name,obj] of Object.entries(r.faunaState?.populations||{})){
      const sp=EXCEL_FAUNA_MODEL.species[name],animals=Math.max(0,Number(obj?.value)||0);
      if(!sp||sp.aggressivita<20||animals<1||!FaunaEngine.isPredator(name))continue;
      const density=animals/area,contact=clamp(Math.sqrt(density/.04),0,1);
      const weight=(sp.aggressivita/100)*contact;
      if(weight>.0001)candidates.push({name,animals,density,aggression:sp.aggressivita,weight});
    }
    const total=candidates.reduce((sum,item)=>sum+item.weight,0);
    return {candidates,total,chance:clamp(total*.003,0,.008)};
  },
  choose(info,id){
    const roll=this.random(id,2)*info.total;let cumulative=0;
    for(const c of info.candidates){cumulative+=c.weight;if(roll<=cumulative)return c;}
    return info.candidates.at(-1)||null;
  },
  // Soltanto attività effettivamente svolte possono essere teatro di un incidente all'aperto.
  // I pesi decidono il LUOGO, non spostano alcun lavoratore dalle direttive.
  location(r,id){
    const work=r.civ?.last?.lastAlba===S.day?r.civ.last.workByActivity||{}:{};
    const hunt=Math.max(0,Number(work.caccia)||0),gather=Math.max(0,Number(work.raccolta)||0);
    const places=[{name:'campo',weight:1}];
    if(gather>.001)places.push({name:'raccolta',weight:.62*Math.sqrt(gather)});
    if(hunt>.001)places.push({name:'caccia',weight:.85*Math.sqrt(hunt)});
    const total=places.reduce((n,x)=>n+x.weight,0),roll=this.random(id,5)*total;
    let sum=0;for(const p of places){sum+=p.weight;if(roll<=sum)return p.name;}
    return places.at(-1).name;
  },
  where(location){return location==='raccolta'?'durante la raccolta':location==='caccia'?'durante la caccia':'presso il campo';},
  record(p,result,injured,dead,description){
    const x=ExperienceEngine.ensure(),inc=x.predatorIncidents,id=p.regionId;
    inc.encounters=(Number(inc.encounters)||0)+1;
    inc.injured=(Number(inc.injured)||0)+injured;
    inc.dead=(Number(inc.dead)||0)+dead;
    if(!inc.locations||typeof inc.locations!=='object')inc.locations={};
    const slot=inc.locations[p.location]||(inc.locations[p.location]={encounters:0,injured:0,dead:0});
    slot.encounters++;slot.injured+=injured;slot.dead+=dead;
    const sp=inc.species[p.species]||(inc.species[p.species]={encounters:0,injured:0,dead:0});
    sp.encounters++;sp.injured+=injured;sp.dead+=dead;
    const area=inc.regions[id]||(inc.regions[id]={encounters:0,injured:0,dead:0});
    area.encounters++;area.injured+=injured;area.dead+=dead;
    inc.last={day:S.day,regionId:id,species:p.species,location:p.location,result,injured,dead,choice:p.choice||null};
    if(dead)x.deaths.exposure=(Number(x.deaths.exposure)||0)+dead;
    ExperienceEngine.log('incontro-predatore',description,id);
    return inc.last;
  },
  tick(r,id){
    // Non si accavallano decisioni aperte, nemmeno in regioni diverse.
    if(S.pending||r.pop<1)return null;
    const info=this.pressure(r,id);
    if(info.total<=0||this.random(id,1)>=info.chance)return null;
    const animal=this.choose(info,id);if(!animal)return null;
    const location=this.location(r,id),species=animal.name.toLowerCase(),place=displayName(id);
    if(!r.faunaKnowledge)r.faunaKnowledge={};
    FaunaKnowledgeV138.record(r,id,animal.name,'avvistamento',location==='campo'?'campo':location);
    const danger=clamp(.22+animal.aggression/100*.45+(location==='caccia'?.07:0),.20,.68);
    if(this.random(id,6)>=danger){
      const description=location==='campo'?`Nei pressi di ${place}, gli abitanti hanno avvistato ${species}; l'animale si è allontanato senza attaccare.`:
       `Durante ${location==='caccia'?'una battuta di caccia':'la raccolta'} nei dintorni di ${place}, un gruppo ha incontrato ${species}. Le persone sono rientrate senza conseguenze.`;
      this.record({regionId:id,species:animal.name,location},'avvistamento',0,0,description);
      note('cronaca','Un animale nei dintorni',description,id);
      return {location,species:animal.name,result:'avvistamento'};
    }
    S.pending={kind:'predator-incident',regionId:id,species:animal.name,aggression:animal.aggression,location,startedDay:S.day};
    const title=location==='campo'?'Un predatore si avvicina al campo':location==='caccia'?'Un pericolo durante la caccia':'Un pericolo durante la raccolta';
    note('decisioni',title,`Un incontro con ${species} richiede una decisione a ${place}.`,id);
    return {location,species:animal.name,result:'decisione'};
  },
```
