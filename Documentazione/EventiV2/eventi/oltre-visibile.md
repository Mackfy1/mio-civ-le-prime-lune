# Scheda — Oltre il Visibile

**Stato: DOCUMENTATO E VERIFICATO STATICAMENTE sul sorgente main; test runtime NON eseguiti.** Data 2026-10-21. Contratto **oltre-visibile**, runtime **beyond-visible**, categoria social, motore SocialEngine; eventi narrativi culturali privi di effetti soprannaturali. Fonte principale Modularizzazione/src/gioco/js/20-societa.js:26-198, riportata integralmente in appendice per tutte le varianti.

## A. Identità, proprietario e punti tecnici

- SocialEngine.religiousCandidates() 20-societa.js:29-90 legge fatti reali e produce soggetti documentati con pesi.
- religiousContext() 91-100 effettua sorteggio casuale ponderato tramite **Math.random()**, registra dettaglio dei candidati nel contesto; non è il PRNG a seed di WorldGen.
- beyondVisibleEvent() 154-183 costruisce scena (10 temi), narrazione e 4 scelte.
- beliefPresentation() 123-153 costruisce 4 risposte×tema, include compatibilità dei vecchi salvataggi con tema seasons.
- adoptBelief() 184-198 scrive stato e cronaca; SocialEngine.resolve in 20-societa.js:791-792.
- SocialEngine.tick() 803-817 determina trigger; dispatcher, slots/narratives in 23-registro-slot-nativi.js e 26-eventi-unificati.js; stato e salvataggi 28-stato-salvataggi.js.

## B. Narrazione completa e dieci scene contestuali

Titolo: «Oltre il Visibile». Testo dell'evento: **scena originale scelta per tema**, poi doppio newline e domanda letterale «Quale interpretazione entrerà nei racconti della comunità?».

Le scene originali sono 10 chiavi (hunted, predator, rare, land, water, vegetation, sky, weather, fire, seasons) in beyondVisibleEvent() 159-170. A titolo esemplificativo, per predatore reale: si cita la specie presente e conosciuta nella regione, ma il testo precisa che **nessuno sostiene che abbia assalito il campo**. Per rarità di specie: richiede animale conosciuto e mai abbattuto, non un evento soprannaturale. Per meteo la scena è diversa se clima Artico/Freddo, Arido, Tropicale oppure altri. Per paesaggio e acque i nomi provengono da regione reale. **Tutte le dieci scene, parole, condizioni e formule di interpolazione sono riportate letteralmente nel sorgente integralmente incluso in Appendice 1**. In assenza di tema conosciuto usa seasons.

### Scelte originali

| ID effetto | Pulsante originale | Testo/descrizione composta | Proprietà originata |
|---|---|---|---|
| spiriti | Le presenze invisibili | «Attorno a [soggetto] si cominciano a immaginare presenze invisibili, senza stabilire ancora riti o proibizioni.» | belief religious=true |
| divinita | Il segno di una divinità | «Il popolo interpreta [soggetto] come un segno di una divinità ancora sconosciuta.» | belief religious=true |
| sacro | La sacralità della natura | «Si riconosce in [soggetto] un valore sacro che non richiede una divinità personale.» | belief religious=true |
| simbolico | La memoria di ciò che è visibile | «Si sceglie di osservare e ricordare [soggetto], senza attribuirgli un carattere soprannaturale.» | belief religious=false |

Soggetto = animalInProse(species) per fauna, altrimenti subject. Non è un token hardcoded: animali femminili e articoli italiani usano animalInProse, che nel sorgente esiste due volte con uguale implementazione. Il catalogo nativo può sostituire testi di presentazione; l'ID meccanico resta uno dei quattro valori.

### Risposte e varianti di memoria originali

beliefPresentation() sceglie nome basato su tipo e tema: hunted, predator, rare, land, water, vegetation, sky, weather, fire, seasons, ciascuno con 4 nomi. Il testo risposta dipende da tipo, soggetto e tema; se tema rare e scelta non simbolica aggiunge «La specie diventa un riferimento spirituale, non ancora un divieto di caccia.» Se tema seasons usa una tabella di quattro risposte **legacy** con formulazioni storiche precise. La risoluzione completa appende sempre «Per ora questa idea vive soprattutto nei racconti: non sono ancora nati riti, divieti o autorità religiose.» Il codice in Appendice 1 conserva TUTTI i 40 nomi, le descrizioni e le quattro varianti legacy; non appiattirli in un solo messaggio.

## C. Condizioni, priorità, probabilità

Blocco generale SocialEngine.tick: niente pending, niente expeditionReport, popolazione positiva. Il ramo beyond-visible richiede social.formative.institution=true, !social.formative.religion, S.day >= nativeStartDay('oltre-visibile') default **100**, e **S.day >= (social.institution.chosenDay || 12)+30**, con limite S.day<=3600. religiousContext() deve restituire un candidato basato sulla comunità abitata, esperienza, fauna e paesaggio. I candidati appartengono a:
- preda davvero registrata da ExperienceEngine.religiousCandidate;
- predatore conosciuto e presente con aggressività >=20;
- animale noto ma non cacciato e localmente raro secondo soglia di popolazione mediana;
- terreno, acque, vegetazione, clima ordinario, cielo e focolare, tutti ricavati da dati territoriali e quotidiani reali.

Ogni candidato ha weight positivo calcolato da dati locali e prerequisiti; religiousContext sorteggia ponderando i pesi, quindi contesto narrativo **non deterministico** se non si controlla Math.random. Conserva nel pending: kind/theme/species/subject/regionId, eventuali dati e selection={method:'casuale_ponderato',totalWeight,chosenWeight,candidates:[{theme,subject,weight,reason}]}. Questi dettagli servono a ricostruire una decisione già pendente senza ripetere il sorteggio e senza inventare osservazioni.

## D–F. Scelte, scritture e conseguenze

Destinatario: tutta la comunità tramite S.social, contesto tratto da una regione abitata. Nessuna norma soprannaturale, rituale, potere o divieto automatico. Percorso: pending social eventId beyond-visible → SocialEngine.beyondVisibleEvent → decisione UI → UnifiedEventDispatcher.handlers.social → SocialEngine.resolve → SocialEngine.adoptBelief(choice,ctx).

adoptBelief verifica !social.formative.religion, tipo valido tra quattro ID e contesto. Crea belief={id:'prima-interpretazione',type:choice,origin:{...ctx,day:S.day},religious:(choice!=='simbolico'),established:false,practices:[]}; ottiene da beliefPresentation i campi name/text, aggiunge a S.social.beliefs; scrive S.social.religiousOrigin={...ctx,day:S.day}; segna formative.religion=true; compone result, SocialEngine.remember('origine-culturale',result), note di tipo cronaca con titolo «Le prime credenze» oppure «Un ricordo da tramandare» per simbolico, regione dal contesto. Ritorna result. **Non cambia S.morale, cibo, caccia, fauna, credenze di singoli individui o parametri di produzione.** Le conseguenze future possono derivare da altri eventi che leggono belief/ religiousOrigin.

## G. Persistenza e compatibilità

SocialEngine.normalize(S.social) deve preservare beliefs, religiousOrigin, formative.religion e memory; il pending contiene interamente il contesto compreso il sorteggio effettuato. All'esito registra feed e salva con save(true). La guardia formative.religion evita riattivazione ordinaria. La tabella legacy themes seasons conserva nomi/testi compatibili di vecchie partite; non eliminarla solo perché i 10 temi moderni sono più dettagliati. Una patch della narrativa non deve alterare il soggetto/candidato reale né la differenza religious=true/false. Idempotenza cross reload e salvataggi storici resta da testare.

## H. Collegamenti e precedenze

Predecessore La Prima Voce e riconoscimento dell'istituzione; condizione temporale almeno 30 albe dopo l'istituzione. Successore Il Primo Patto: il suo ramo richiede formative.religion e attende ulteriori 35 albe rispetto all'origine religiosa o al default. In Primo Patto, una credenza religiosa su animale raro conosciuto e mai cacciato può sbloccare la tutela locale: ciò non costituisce un divieto già deciso in questo evento. Le risposte simboliche non religious non soddisfano la guardia di tutela sacra.

## I. Confine della ricostruzione

Dati sostituibili: titolo, dieci testi di scene, quattro descrizioni di scelte, 40 nomi per tema e risposte, messaggi di cronaca. Motori da preservare: ExperienceEngine (evidence), FaunaEngine (fauna conosciuta), S.regions e WorldGen, SocialEngine.religiousCandidates/religiousContext e normalizzazione, salvataggi/registrazione. Funzioni miste: beyondVisibleEvent e beliefPresentation (narrativa + uso dei dati); adoptBelief (scrittura e costruzione risultato) richiede futura operazione semantica validata.

## J. Specifica FUTURA, NON implementata

Il nuovo sistema dovrà interrogare dati effettivi di fauna/caccia/geografia/esperienza, generare una scena con tema ponderato una volta sola, salvare il contesto sorteggiato in pending e renderlo stabile al caricamento; fornire quattro interpretazioni, registrare belief/religiousOrigin/formative/memory/feed con un solo commit. Conservare tutte le varianti e i fallback per i vecchi salvataggi senza inventare fenomeni. Le modifiche narrative non devono reimpostare temi già decisi.

## K. Test di equivalenza — SOLO PROGETTATI

1. Giorno 99 e giorno 100, institution.chosenDay+30, pending/report/pop: eleggibilità corretta; con istituzione assente niente evento.
2. Dieci temi, condizioni di appartenenza e peso; prova con Math.random controllato alle soglie cumulative, e compare exact candidate selection senza alterare dati reali.
3. Quattro scelte×temi: nome, messaggio, flag religious, belief origin, memory/feed e differenza per seasons legacy; rare non proibisce caccia.
4. Salvataggio mentre pending prima della scelta, reload con contesto già sorteggiato, evento una volta sola; successivo Primo Patto disponibile quando previsto.
5. Specie non conosciuta/presente o predatore solo temuto e non visto: nessuna invenzione; test coorti e fauna invariati.

**Eseguita:** lettura statica delle funzioni e di tutte le stringhe. **Non eseguiti:** browser, test casuali controllati, confronto save legacy effettivo.

## Appendice 1 — testo sorgente INTEGRALE, dalla costruzione dei candidati fino all'esito

Modularizzazione/src/gioco/js/20-societa.js:26-198, trascritto senza modificare i template o i valori. Contiene integralmente le dieci scene, ogni testo e variante, tutte le descrizioni, nomi dei temi, esiti e calcoli.

~~~javascript
 /* v1.24 — Soggetti culturali differenziati. Gli avvistamenti e gli abbattimenti
    richiedono prove nel mondo simulato; il paesaggio, il cielo, il clima e il
    focolare sono elementi ordinari, non eventi straordinari inventati. */
 religiousCandidates(){
  const r=this.inhabited();if(!r)return [];
  const d=def(r.id),x=ExperienceEngine.ensure(),list=[],ranked=ExperienceEngine.rankedSpecies();
  const historical=ExperienceEngine.religiousCandidate();
  if(historical){
   const top=ranked[0],w=Math.min(5,2.4+.27*Math.log1p(top.hunted)+.6*Math.log1p(top.activeDays));
   list.push({...historical,theme:'hunted',weight:w,subject:historical.species,technicalReason:`Preda documentata: ${top.hunted.toFixed(2)} esemplari in ${top.activeDays} albe di caccia; punteggio ${top.score.toFixed(2)}.`});
  }
  // La fauna dev'essere conosciuta (almeno avvistata) E presente nel proprio territorio.
  const confirmed=Object.entries(r.faunaKnowledge||{}).filter(([name,stage])=>
   ['avvistamento','conosciuta','studiata'].includes(stage)&&
   Number(r.faunaState?.populations?.[name]?.value)>0&&FaunaEngine.species(name));
  const predators=confirmed.map(([name])=>({name,sp:FaunaEngine.species(name)}))
   .filter(v=>FaunaEngine.isPredator(v.name)&&(Number(v.sp.aggressivita)||0)>=20)
   .sort((a,b)=>(Number(b.sp.aggressivita)||0)-(Number(a.sp.aggressivita)||0)||a.name.localeCompare(b.name,'it'));
  if(predators.length){const p=predators[0];const aggression=Number(p.sp.aggressivita)||0;
   list.push({kind:'fauna',theme:'predator',species:p.name,subject:p.name,regionId:r.id,weight:Math.min(4.5,1.6+aggression/28),
    observed:'presenza di un predatore realmente conosciuto',
    technicalReason:`Specie avvistata e presente in ${displayName(r.id)}; aggressività di specie ${aggression}. Nessuna aggressione viene presunta.`,
    evidence:{source:'fauna-conosciuta',aggressivita:aggression,localPopulation:Number(r.faunaState.populations[p.name].value)}});
  }
  const rarity=confirmed.filter(([name])=>!(Number(x.species?.[name]?.hunted)>0))
   .map(([name])=>({name,pop:Number(r.faunaState.populations[name].value)||0,priority:Number(effectiveHunt(r.id)[name])||0}))
   .sort((a,b)=>a.pop-b.pop||a.name.localeCompare(b.name,'it'));
  if(rarity.length){
   const rare=rarity[0],abundances=confirmed.map(([name])=>Number(r.faunaState.populations[name].value)).sort((a,b)=>a-b),median=abundances[Math.floor(abundances.length/2)]||1;
   // Non definire 'rara' una specie dominante: richiediamo almeno un contrasto locale.
   if(rare.pop<median*.65||confirmed.length===1){
    list.push({kind:'fauna',theme:'rare',species:rare.name,subject:rare.name,regionId:r.id,
     weight:2.4+(rare.priority>0?.8:0)+Math.min(1.1,Math.log1p(median/Math.max(1,rare.pop))*.27),
     observed:'specie conosciuta, non cacciata e poco numerosa nella regione',
     technicalReason:`Specie presente e avvistata, mai abbattuta nella memoria: ${rare.pop.toFixed(1)} individui stimati; abbondanza mediana della fauna confermata ${median.toFixed(1)}.`,
     evidence:{source:'fauna-rara',population:rare.pop,median,known:r.faunaKnowledge[rare.name],hunted:0}});
   }
  }
  if(d){
   const land=({Prateria:'la prateria',Pianura:'la pianura',Collina:'le colline',Montagna:'le montagne',Palude:'la palude',Deserto:'la terra arida',Tundra:'la tundra',Costa:'la costa'})[d.type]||'la terra conosciuta';
   const water=String(d.waterType||'').toLocaleLowerCase('it-IT');
   list.push({kind:'territorio',theme:'land',subject:land,regionId:r.id,weight:2.7,terrain:d.type,waterType:d.waterType||null,
    observed:'paesaggio della regione abitata',technicalReason:`Paesaggio reale della regione abitata: ${d.type}${water&&water!=='nessuna'?', acqua: '+d.waterType:''}.`,evidence:{source:'mappa-regione',terrain:d.type,waterType:d.waterType||null}});
   if(water&&water!=='nessuna'&&water!=='non definita'){
    const waterTitle=water.includes('fium')?'il fiume':water.includes('lago')?'il lago':water.includes('mare')?'il mare':water.includes('laguna')?'la laguna':water.includes('stagion')?'i corsi d’acqua stagionali':'l’acqua che attraversa la regione';
    list.push({kind:'territorio',theme:'water',subject:waterTitle,regionId:r.id,weight:1.85,
     observed:'acque presenti nel paesaggio conosciuto',technicalReason:`Presenza d’acqua nel territorio abitato: ${d.waterType}; non viene inventata alcuna inondazione.`,
     evidence:{source:'mappa-acque',waterType:d.waterType}});
   }
   if(d.type!=='Deserto'||Number(d.flora)>20){
    list.push({kind:'territorio',theme:'vegetation',subject:d.type==='Prateria'?'le erbe e gli alberi della prateria':d.type==='Montagna'?'le piante delle montagne':d.type==='Palude'?'la vegetazione della palude':'la vegetazione del territorio',regionId:r.id,weight:1.75,
     observed:'vegetazione propria della regione conosciuta',technicalReason:`Vegetazione presente nella regione: terreno ${d.type}, indice vegetazione ${Number(d.flora)||0}.`,
     evidence:{source:'mappa-vegetazione',terrain:d.type,flora:Number(d.flora)||0}});
   }
   const cl=String(d.climate||'Temperato'),rain=Number(d.rainfall)||0;
   list.push({kind:'atmosfera',theme:'weather',subject:cl==='Artico'||cl==='Freddo'?'il freddo e il vento':cl==='Arido'?'il vento e la siccità':cl==='Tropicale'?'la pioggia e l’aria calda':'il vento e le piogge',regionId:r.id,
    weight:2.2,climate:cl,rainfall:rain,observed:'condizioni climatiche ordinarie della regione',
    technicalReason:`Clima della regione: ${cl}, indice di piovosità ${rain}. Non vengono presunti temporali o disastri mai simulati.`,evidence:{source:'clima-regione',climate:cl,rainfall:rain}});
  }
  list.push({kind:'cielo',theme:'sky',subject:'il Sole e la Luna',regionId:r.id,weight:2.25,
   observed:'alternanza ordinaria del giorno e della notte',technicalReason:'Osservazione naturale del giorno e della notte: nessuna eclissi o altro fenomeno straordinario inventato.',evidence:{source:'ciclo-giorno-notte'}});
  list.push({kind:'fuoco',theme:'fire',subject:'il fuoco del campo',regionId:r.id,weight:1.9,
   observed:'fuoco dei focolari del campo',technicalReason:'Focolari già presenti nel racconto della comunità; non si presuppongono incendi o nuove tecnologie.',evidence:{source:'vita-del-campo'}});
  return list;
 },
 religiousContext(){
  const choices=this.religiousCandidates();if(!choices.length)return null;
  const total=choices.reduce((n,c)=>n+c.weight,0);
  let draw=Math.random()*total,chosen=choices[choices.length-1];
  for(const c of choices){draw-=c.weight;if(draw<0){chosen=c;break;}}
  const ctx={...chosen};delete ctx.weight;
  ctx.selection={method:'casuale_ponderato',totalWeight:total,chosenWeight:chosen.weight,
   candidates:choices.map(c=>({theme:c.theme,subject:c.subject,weight:Number(c.weight.toFixed(3)),reason:c.technicalReason}))};
  return ctx;
 },
 animalInProse(species){
  const word=String(species||'animale').trim().toLocaleLowerCase('it-IT');
  const feminine=new Set(['capra','gazzella','lepre artica','mucca','renna','tigre','tigre dai denti a sciabola','volpe']);
  const isFem=feminine.has(word),elisione=/^[aeiouàèéìòóù]/i.test(word);
  if(elisione)return `l’${word}`;
  if(isFem)return `la ${word}`;
  if(/^(?:s[^aeiouàèéìòóù]|z|gn|ps|pn|x|y)/i.test(word))return `lo ${word}`;
  return `il ${word}`;
 },
 /* Le interpretazioni nascono da fatti conosciuti. I nomi delle specie sono
    etichette di dati: per usarli in un racconto serve una forma italiana. */
 animalInProse(species){
  const word=String(species||'animale').trim().toLocaleLowerCase('it-IT');
  const feminine=new Set(['capra','gazzella','lepre artica','mucca','renna','tigre','tigre dai denti a sciabola','volpe']);
  const isFem=feminine.has(word),elisione=/^[aeiouàèéìòóù]/i.test(word);
  if(elisione)return `l’${word}`;
  if(isFem)return `la ${word}`;
  if(/^(?:s[^aeiouàèéìòóù]|z|gn|ps|pn|x|y)/i.test(word))return `lo ${word}`;
  return `il ${word}`;
 },
 /* Conserviamo la presentazione compatibile con i salvataggi antichi (fauna
    senza tema, stagioni), ma distinguiamo i nuovi soggetti in ogni esito. */
 beliefPresentation(b){
  const o=b.origin||{},kind=o.kind,theme=o.theme||(kind==='fauna'?'hunted':'seasons');
  const types={spiriti:'spiriti',divinita:'divinita',sacro:'sacro',simbolico:'simbolico'};
  if(!types[b.type])return {name:b.name||'Una prima interpretazione',text:b.text||''};
  const animal=kind==='fauna',subject=animal?this.animalInProse(o.species):String(o.subject||'il mondo naturale');
  const namesByTheme={
   hunted:['Gli spiriti della preda','La divinità della caccia','La preda sacra','Il ricordo della caccia'],
   predator:['Gli spiriti del predatore','Il segno del predatore','La forza sacra del predatore','Il ricordo del predatore'],
   rare:['Gli spiriti dell’animale raro','Il segno dell’animale raro','L’animale considerato sacro','Il racconto dell’animale raro'],
   land:['Gli spiriti della terra','La divinità della terra','La terra sacra','La memoria della terra'],
   water:['Gli spiriti delle acque','La divinità delle acque','Le acque sacre','La memoria delle acque'],
   vegetation:['Gli spiriti delle piante','La divinità della vegetazione','Le piante sacre','Il ricordo delle piante'],
   sky:['Gli spiriti del cielo','La divinità del cielo','Il cielo sacro','I cicli del cielo'],
   weather:['Gli spiriti del vento e delle piogge','La divinità del clima','Le forze sacre della natura','La memoria del clima'],
   fire:['Gli spiriti del fuoco','La divinità del fuoco','Il fuoco sacro','Il fuoco nei racconti'],
   seasons:['Gli spiriti delle stagioni','Il segno delle stagioni','L’ordine sacro delle stagioni','La memoria delle stagioni']};
  const row=namesByTheme[theme]||namesByTheme.seasons;
  const names={spiriti:row[0],divinita:row[1],sacro:row[2],simbolico:row[3]};
  const description={
   spiriti:`La comunità comincia a riconoscere presenze invisibili che accompagnano ${subject}. Non ne sono nati riti o precetti.`,
   divinita:`Il popolo interpreta ${subject} come manifestazione di una divinità ancora senza nome e culto.`,
   sacro:`La comunità considera ${subject} parte di un ordine sacro, senza attribuirlo necessariamente a esseri divini.`,
   simbolico:`Il popolo decide di osservare ${subject} e di tramandarne la memoria, senza considerarlo soprannaturale.`
  };
  if(theme==='rare'&&b.type!=='simbolico')description[b.type]+=' La specie diventa un riferimento spirituale, non ancora un divieto di caccia.';
  if(theme==='seasons'){
   const legacy={spiriti:{name:'Gli spiriti delle stagioni',text:'Nel succedersi delle stagioni la comunità comincia a riconoscere la presenza di spiriti invisibili. È una prima interpretazione, ancora priva di rituali.'},divinita:{name:'Il segno delle stagioni',text:'La comunità interpreta l’alternarsi delle stagioni come un segno di una divinità. Non ne sono stati stabiliti nome, riti o precetti.'},sacro:{name:'L’ordine sacro delle stagioni',text:'Il mutare delle stagioni viene considerato espressione di un ordine naturale sacro, senza immaginare divinità personali.'},simbolico:{name:'La memoria delle stagioni',text:'La comunità sceglie di osservare e tramandare il mutare delle stagioni senza attribuirgli un significato religioso.'}};
   return legacy[b.type];
  }
  return {name:names[b.type],text:description[b.type]};
 },
 beyondVisibleEvent(p){
  const ctx=p.context||this.religiousContext();if(!ctx)return null;
  const theme=ctx.theme||(ctx.kind==='fauna'?'hunted':'seasons');
  const animal=ctx.kind==='fauna',subject=animal?this.animalInProse(ctx.species):ctx.subject;
  const region=ctx.regionId?displayName(ctx.regionId):'queste terre';
  const scenes={
   hunted:`Nel corso delle ultime lune, la caccia ${ExperienceEngine.huntingSubject(ctx.species)} è tornata spesso nella vita del campo. La sua presenza non è stata un incontro isolato: molte persone ne conoscono ormai le tracce, e la sua carne ha aiutato a nutrire la comunità.\n\nQualcuno si domanda se il legame con questa preda sia soltanto una necessità, o se nei racconti del popolo debba assumere un significato più profondo.`,
   predator:`Nei dintorni di ${region}, gli abitanti sanno che ${subject} vive in queste terre. È un predatore che merita attenzione: chi ne parla ricorda soprattutto la forza e il pericolo che potrebbe rappresentare. Nessuno sostiene che abbia assalito il campo.\n\nEppure il pensiero di condividere la terra con una creatura tanto temibile è rimasto nelle conversazioni attorno al fuoco. Che significato attribuirgli?`,
   rare:`Fra gli animali che abitano ${region}, ${subject} è fra quelli che si vedono meno. Alcuni abitanti lo hanno riconosciuto, ma nella memoria del campo non risulta che sia mai stato cacciato. La sua rarità lo rende diverso dalle prede incontrate ogni giorno.\n\nPer qualcuno è una semplice curiosità; per altri, anche ciò che appare di rado può insegnare qualcosa sul rapporto fra il popolo e la natura.`,
   land:`La comunità ha imparato a conoscere il paesaggio di ${region}: ${subject}. I sentieri, il terreno e ciò che vi cresce decidono dove trovare risorse e dove fermarsi. È qui che il popolo vive, e da questa terra dipende la sua continuità.\n\nMentre gli abitanti ne parlano attorno ai fuochi, alcuni cominciano a chiedersi se un luogo così importante sia soltanto terra da attraversare e utilizzare.`,
   water:`Nel territorio di ${region}, gli abitanti hanno imparato a riconoscere ${subject}. L’acqua accompagna la vita degli animali e delle piante e segna i luoghi verso cui il popolo si muove.\n\nC’è chi la considera una semplice necessità della vita e chi si chiede se nel suo continuo movimento vi sia qualcosa da raccontare ai discendenti.`,
   vegetation:`Nel paesaggio di ${region}, gli abitanti osservano ${subject} nel corso delle stagioni. Gli abitanti riconoscono quanto la vita del campo dipenda da ciò che cresce nella terra, anche quando non tutto può essere raccolto.\n\nFra chi osserva le piante nasce il desiderio di dare un significato al loro ritorno, alla loro crescita e al loro posto nel mondo.`,
   sky:`Ogni alba porta la luce del Sole; ogni notte lascia spazio alla Luna e al cielo buio. Gli abitanti conoscono questi ritmi da sempre, ma non tutti li spiegano allo stesso modo.\n\nFra i racconti della comunità nasce una domanda: il passaggio della luce e dell’ombra è soltanto una parte della natura, oppure rivela qualcosa sul mondo in cui viviamo?`,
   weather:`Il clima di ${region} accompagna ogni giornata di lavoro. ${ctx.climate==='Artico'||ctx.climate==='Freddo'?'Il freddo e il vento ricordano agli abitanti quanto sia necessario trovare riparo.':ctx.climate==='Arido'?'Il vento e la scarsità d’acqua segnano ciò che la terra può offrire.':ctx.climate==='Tropicale'?'Le piogge e l’aria calda accompagnano i mutamenti della vegetazione.':'Il vento e le piogge fanno parte del ritmo delle stagioni.'}\n\nAlcuni desiderano dare un significato a queste forze quotidiane; altri ritengono che basti imparare a comprenderle.`,
   fire:`Ogni sera il fuoco raccoglie le persone nello stesso luogo. I suoi bagliori illuminano i volti e il calore invita a condividere racconti, timori e decisioni. È una presenza familiare nella vita del campo.\n\nGuardando le fiamme, qualcuno si domanda se questo elemento debba essere ricordato soltanto per ciò che offre, oppure anche per il significato che può avere per il popolo.`,
   seasons:`La comunità ha visto mutare le stagioni, la luce e i paesaggi. Alcuni abitanti cercano una spiegazione a questi cambiamenti e cominciano a tramandare i propri racconti.\n\nChe significato dare al ripetersi dei cicli naturali?`
  };
  const descriptions={
   spiriti:`Attorno a ${subject} si cominciano a immaginare presenze invisibili, senza stabilire ancora riti o proibizioni.`,
   divinita:`Il popolo interpreta ${subject} come un segno di una divinità ancora sconosciuta.`,
   sacro:`Si riconosce in ${subject} un valore sacro che non richiede una divinità personale.`,
   simbolico:`Si sceglie di osservare e ricordare ${subject}, senza attribuirgli un carattere soprannaturale.`
  };
  return {id:'beyond-visible',title:'Oltre il Visibile',text:`${scenes[theme]||scenes.seasons}\n\nQuale interpretazione entrerà nei racconti della comunità?`,choices:[
   ['Le presenze invisibili',descriptions.spiriti,'spiriti'],
   ['Il segno di una divinità',descriptions.divinita,'divinita'],
   ['La sacralità della natura',descriptions.sacro,'sacro'],
   ['La memoria di ciò che è visibile',descriptions.simbolico,'simbolico']
  ]};
 },
 adoptBelief(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.religion)return 'Questa prima interpretazione è già stata registrata.';
  if(!['spiriti','divinita','sacro','simbolico'].includes(choice)||!ctx)return '';
  const belief={id:'prima-interpretazione',type:choice,origin:{...ctx,day:S.day},religious:choice!=='simbolico',established:false,practices:[]};
  const presentation=this.beliefPresentation(belief);
  belief.name=presentation.name;belief.text=presentation.text;
  social.beliefs.push(belief);
  social.religiousOrigin={...ctx,day:S.day};
  social.formative.religion=true;
  const result=`${presentation.text} Per ora questa idea vive soprattutto nei racconti: non sono ancora nati riti, divieti o autorità religiose.`;
  this.remember('origine-culturale',result);
  note('cronaca',choice==='simbolico'?'Un ricordo da tramandare':'Le prime credenze',result,ctx.regionId);
  return result;
 },
~~~
