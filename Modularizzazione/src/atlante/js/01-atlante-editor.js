
'use strict';
/* ATLANTE v2.1 — editor documentale standalone. Non esegue codice del gioco. */
const AtlasEditor = (()=>{
 const STORE='miociv_atlante_eventi_v4_0_candidato',V36_STORE='miociv_atlante_eventi_v3_6_candidato',V35_STORE='miociv_atlante_eventi_v3_5_candidato',V34_STORE='miociv_atlante_eventi_v3_4_candidato',PREVIOUS_CANDIDATE_STORE='miociv_atlante_eventi_v3_2_candidato',LEGACY_STORE='miociv_atlante_eventi_v3_1',OLDER_STORE='miociv_atlante_eventi_v3_1_candidato',OLDEST_STORE='miociv_atlante_eventi_v3_0',ANCIENT_STORE='miociv_atlante_eventi_v2_9',EARLIEST_STORE='miociv_atlante_eventi_v2_7';
 let editing=false, fullscreen=false, assistantImport=false, archiveReadinessFilter="", importDraft=null, catalogQuery='', catalogGroup='', catalogAvailability='', issues=[];
 const clone=obj=>JSON.parse(JSON.stringify(obj));
 const originalEvents=clone(D.events),originalLinks=clone(D.links);
 // Migrazione non distruttiva: cambia SOLO i vecchi campi uguali alle baseline note.
 const UNO_MOLTI_MIGRATION={"event":[{"path":["choices",2,"label"],"oldExists":true,"newExists":true,"from":"Garantire un primo aiuto, senza imporre tutto","to":"Nutrire prima chi va a caccia"},{"path":["choices",2,"effect"],"oldExists":true,"newExists":true,"from":"Garanzia iniziale fino al 15% per fascia; resto secondo il diritto già scelto.","to":"Nelle albe di scarsità, i cacciatori effettivamente assegnati al lavoro all’alba ricevono per primi il proprio sostentamento, usando il cibo realmente disponibile. Il cibo restante segue il diritto alimentare del Primo Patto. Non cambia le direttive né crea provviste."},{"path":["mechanics"],"oldExists":true,"newExists":true,"from":"Fame documentata, distribuzione razioni, lavoro svolto, primo Patto, filosofia Individualista/Collettivista, SocialEngine e cronaca. Non genera risorse né cambia il lavoro.","to":"Fame documentata, distribuzione delle razioni, coorti di lavoro dell’alba, cacciatori effettivamente assegnati, Primo Patto, filosofia Individualista/Collettivista, SocialEngine, NutritionCohorts e cronaca. La precedenza usa le scorte alimentari reali; non genera risorse e non cambia il lavoro."},{"path":["variants"],"oldExists":true,"newExists":true,"from":"L’introduzione riconosce il primo Patto realmente scelto e il numero di albe di scarsità, senza inventare carestie nella partita.","to":"L’introduzione riconosce il Primo Patto realmente scelto e il numero di albe di scarsità, senza inventare carestie. La terza scelta considera soltanto chi è effettivamente assegnato alla Caccia in quell’alba; non privilegia genericamente tutti gli adulti né chi possiede abilità di caccia."},{"path":["flow"],"oldExists":true,"newExists":true,"from":"La quota comune si aggiunge alla regola di precedenza senza sostituirla.","to":"La scelta «Nutrire prima chi va a caccia» applica la precedenza ai cacciatori assegnati prima della distribuzione restante; il cibo residuo segue il diritto alimentare del Primo Patto."},{"path":["textNote"],"oldExists":true,"newExists":true,"from":"Testi originali documentati dalla v1.57. I segnaposto ${…} sono risolti dal motore secondo i fatti della partita. La sezione «Sorgente originale» conserva anche i rami condizionali non esprimibili con un unico incipit.","to":"Scheda allineata al gioco v1.61. L’ID tecnico della terza scelta rimane storico per compatibilità. La descrizione è collegata mediante ID stabile; l’esito predefinito resta dinamico ({{originale}}) e cita il diritto alimentare realmente attivo. Le trascrizioni complete contrassegnate v1.57 sono conservate come materiale storico, non come codice v1.61."},{"path":["related",1,"note"],"oldExists":true,"newExists":true,"from":"L’aiuto comune del 15%/35% può essere modificato o abrogato.","to":"Le consuetudini operative nate dall’Uno e i Molti possono essere riesaminate; la precedenza ai cacciatori è distinta dalla garanzia comune del 35%."},{"path":["designNotes"],"oldExists":true,"newExists":true,"from":"CONVERSIONE V2.3 — Schema trigger/azioni parziale: Garanzia comune delle razioni del 35%/15% non ha ancora azione whitelisted; Registra scelta collettiva e quota nel motore originale; azione filosofia non basta; Richiede 90 albe dopo il Patto e limite <=3600\nCompatibilità: non eseguire in parallelo all’evento nativo. Le azioni strutturate presenti descrivono SOLO la porzione già rappresentabile, non tutta la conseguenza.","to":"ALLINEAMENTO v3.1 CANDIDATO — La terza scelta mantiene l’ID stabile garantire-un-primo-aiuto-senza-impo per compatibilità editoriale, ma nella v1.61 corrisponde alla scelta runtime reciprocita e all’effetto priorita_cacciatori. La precedenza riguarda solo i cacciatori effettivamente assegnati all’alba, usa cibo reale e lascia il resto al diritto del Primo Patto. Nessuna modifica a trigger, altre scelte, direttive o motore.\nREVISIONE CHATGPT — Esito mantenuto dinamico tramite {{originale}} nel campo collegato; sorgente di riferimento aggiornata al motore v1.61. I materiali originali v1.57 rimangono storici, non sono testo importabile."},{"path":["migration","source"],"oldExists":true,"newExists":true,"from":"motore Mio Civ v1.57 · ricognizione Atlante v2.7","to":"motore Mio Civ v1.61 · allineamento Atlante v3.1 candidato"},{"path":["migration","requirements",0],"oldExists":true,"newExists":true,"from":"Garanzia comune delle razioni del 35%/15% non ha ancora azione whitelisted","to":"La scelta culturale e l’effetto priorita_cacciatori sono gestiti atomicamente dal motore nativo v1.61"},{"path":["migration","requirements",1],"oldExists":true,"newExists":true,"from":"Registra scelta collettiva e quota nel motore originale; azione filosofia non basta","to":"L’evento è nativo: non importare duplicati nel gioco"},{"path":["migration","requirements",2],"oldExists":true,"newExists":false,"from":"Richiede 90 albe dopo il Patto e limite <=3600"},{"path":["runtimeSource"],"oldExists":true,"newExists":true,"from":"// GIOCO v1.57 · righe 3082–3137\n3082      razioni; questo evento può garantire una quota iniziale per tutte le fasce,\n3083      PRIMA di applicare quella scelta. Non crea cibo e non cambia il lavoro. */\n3084   collectiveContext(){\n3085    const r=this.inhabited();if(!r)return null;\n3086    const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);\n3087    const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));\n3088    const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);\n3089    const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));\n3090    return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,\n3091     popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,\n3092     foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,\n3093     currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,\n3094     pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};\n3095   },\n3096   collectiveEvent(p){\n3097    const ctx=p.context||this.collectiveContext();if(!ctx)return null;\n3098    const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);\n3099    const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:\n3100      ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:\n3101      `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;\n3102    const pact=ctx.pact?.choice;\n3103    const pactScene=pact==='scorte_comuni'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:\n3104     pact==='sostegno_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:\n3105     pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:\n3106     pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:\n3107     pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:\n3108     `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;\n3109    const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:\n3110     `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;\n3111    return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\\n\\n${pactScene}\\n\\n${scarcityScene}\\n\\nQuando le provviste non basteranno, dovremo assicurare a ciascuno almeno un piccolo sostegno comune, oppure lasciare che prevalgano gli accordi già presi e le responsabilità delle singole famiglie?`,choices:[\n3112     ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],\n3113     ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],\n3114     ['Garantire un primo aiuto, senza imporre tutto','La comunità riconoscerà un aiuto minimo per ciascuno, ma lascerà che il resto venga distribuito secondo gli accordi già stabiliti.','reciprocita','In scarsità: prima quota comune fino al 15% del fabbisogno di ogni fascia; il resto segue il diritto già in vigore. Nessuna modifica alle direttive.'],\n3115     ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']\n3116    ]};\n3117   },\n3118   adoptCollective(choice,ctx){\n3119    const social=S.social=this.normalize(S.social);\n3120    if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';\n3121    const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Un primo aiuto condiviso',aperto:'Nessun nuovo obbligo'};\n3122    if(!Object.hasOwn(names,choice)||!ctx)return '';\n3123    const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};\n3124    const floor={comune:.35,autonomia:0,reciprocita:.15,aperto:0}[choice];\n3125    const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:\n3126     choice==='reciprocita'?`Il popolo riconosce un aiuto minimo comune, lasciando che la maggior parte del cibo venga distribuita secondo «${FoodDistributionEngine.label(FoodDistributionEngine.current())}».`:\n3127     choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:\n3128     `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;\n3129    const effect={type:floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};\n3130    const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};\n3131    social.collectiveChoice=outcome;social.formative.collective=true;\n3132    social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]||0);\n3133    this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);\n3134    const exp=ExperienceEngine.ensure();\n3135    exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; quota garantita ${floor*100}%.`};\n3136    return result;\n3137   },","to":"// ESTRATTO FEDELE — SocialEngine del gioco Mio Civ v1.61\ncollectiveContext(){\n  const r=this.inhabited();if(!r)return null;\n  const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);\n  const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));\n  const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);\n  const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));\n  return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,\n   popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,\n   foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,\n   currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,\n   pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};\n },\n collectiveEvent(p){\n  const ctx=p.context||this.collectiveContext();if(!ctx)return null;\n  const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);\n  const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:\n    ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:\n    `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;\n  const pact=ctx.pact?.choice;\n  const pactScene=pact==='scorte_comuni'||pact==='condivisione_pari'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:\n   pact==='sostegno_adulti'||pact==='priorita_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:\n   pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:\n   pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:\n   pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:\n   `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;\n  const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:\n   `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;\n  return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\\n\\n${pactScene}\\n\\n${scarcityScene}\\n\\nQuando le provviste non basteranno, dobbiamo assicurare a tutti una parte iniziale, sostenere prima chi parte per la caccia, o lasciare che valgano soltanto le regole già stabilite?`,choices:[\n   ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],\n   ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],\n   ['Nutrire prima chi va a caccia','Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.','reciprocita','Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive.'],\n   ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']\n  ]};\n },\n adoptCollective(choice,ctx){\n  const social=S.social=this.normalize(S.social);\n  if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';\n  const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Chi caccia riceve la prima razione',aperto:'Nessun nuovo obbligo'};\n  if(!Object.hasOwn(names,choice)||!ctx)return '';\n  const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};\n  const floor={comune:.35,autonomia:0,reciprocita:0,aperto:0}[choice];\n  const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:\n   choice==='reciprocita'?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:\n   choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:\n   `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;\n  const effect={type:choice==='reciprocita'?'priorita_cacciatori':floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};\n  const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};\n  social.collectiveChoice=outcome;social.formative.collective=true;\n  social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]||0);\n  this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);\n  const exp=ExperienceEngine.ensure();\n  exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};\n  return result;\n },"},{"path":["completeNarratives",13,"text"],"oldExists":true,"newExists":true,"from":"Il popolo riconosce un aiuto minimo comune, lasciando che la maggior parte del cibo venga distribuita secondo «${FoodDistributionEngine.label(FoodDistributionEngine.current())}».","to":"La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste."},{"path":["completeNarratives",13,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del testo dinamico nel motore v1.61 (documentale)"},{"path":["completeNarratives",17,"text"],"oldExists":true,"newExists":true,"from":").join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; quota garantita ${floor*100}%.","to":"exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};"},{"path":["completeNarratives",17,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del codice tecnico v1.61 (documentale)"},{"path":["completeNarratives",30,"text"],"oldExists":true,"newExists":true,"from":"La comunità riconoscerà un aiuto minimo per ciascuno, ma lascerà che il resto venga distribuito secondo gli accordi già stabiliti.","to":"Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto."},{"path":["completeNarratives",31,"text"],"oldExists":true,"newExists":true,"from":"In scarsità: prima quota comune fino al 15% del fabbisogno di ogni fascia; il resto segue il diritto già in vigore. Nessuna modifica alle direttive.","to":"Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive."},{"path":["completeNarratives",36,"text"],"oldExists":true,"newExists":true,"from":"?`Il popolo riconosce un aiuto minimo comune, lasciando che la maggior parte del cibo venga distribuita secondo «${FoodDistributionEngine.label(FoodDistributionEngine.current())}».`:\n3127     choice===","to":"?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:\n   choice==='autonomia'?"},{"path":["completeNarratives",36,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del codice dinamico v1.61 (documentale)"},{"path":["runtimeSourceVersion"],"oldExists":true,"newExists":true,"from":"1.57","to":"1.61"},{"path":["nativeSlotTexts"],"oldExists":false,"newExists":true,"to":{"choice/garantire-un-primo-aiuto-senza-impo/description":"Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.","choice/garantire-un-primo-aiuto-senza-impo/outcome":"{{originale}}"}},{"path":["textNote"],"oldExists":true,"newExists":true,"from":"Scheda allineata al gioco v1.61. Gli ID stabili sono invariati; la terza scelta mantiene il proprio ID editoriale storico ma i testi collegati descrivono l’effetto priorita_cacciatori.","to":"Scheda allineata al gioco v1.61. L’ID tecnico della terza scelta rimane storico per compatibilità. La descrizione è collegata mediante ID stabile; l’esito predefinito resta dinamico ({{originale}}) e cita il diritto alimentare realmente attivo. Le trascrizioni complete contrassegnate v1.57 sono conservate come materiale storico, non come codice v1.61."},{"path":["designNotes"],"oldExists":true,"newExists":true,"from":"ALLINEAMENTO v3.1 CANDIDATO — La terza scelta mantiene l’ID stabile garantire-un-primo-aiuto-senza-impo per compatibilità editoriale, ma nella v1.61 corrisponde alla scelta runtime reciprocita e all’effetto priorita_cacciatori. La precedenza riguarda solo i cacciatori effettivamente assegnati all’alba, usa cibo reale e lascia il resto al diritto del Primo Patto. Nessuna modifica a trigger, altre scelte, direttive o motore.","to":"ALLINEAMENTO v3.1 CANDIDATO — La terza scelta mantiene l’ID stabile garantire-un-primo-aiuto-senza-impo per compatibilità editoriale, ma nella v1.61 corrisponde alla scelta runtime reciprocita e all’effetto priorita_cacciatori. La precedenza riguarda solo i cacciatori effettivamente assegnati all’alba, usa cibo reale e lascia il resto al diritto del Primo Patto. Nessuna modifica a trigger, altre scelte, direttive o motore.\nREVISIONE CHATGPT — Esito mantenuto dinamico tramite {{originale}} nel campo collegato; sorgente di riferimento aggiornata al motore v1.61. I materiali originali v1.57 rimangono storici, non sono testo importabile."},{"path":["runtimeSource"],"oldExists":true,"newExists":true,"from":"// GIOCO v1.57 · righe 3082–3137\n3082      razioni; questo evento può garantire una quota iniziale per tutte le fasce,\n3083      PRIMA di applicare quella scelta. Non crea cibo e non cambia il lavoro. */\n3084   collectiveContext(){\n3085    const r=this.inhabited();if(!r)return null;\n3086    const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);\n3087    const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));\n3088    const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);\n3089    const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));\n3090    return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,\n3091     popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,\n3092     foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,\n3093     currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,\n3094     pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};\n3095   },\n3096   collectiveEvent(p){\n3097    const ctx=p.context||this.collectiveContext();if(!ctx)return null;\n3098    const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);\n3099    const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:\n3100      ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:\n3101      `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;\n3102    const pact=ctx.pact?.choice;\n3103    const pactScene=pact==='scorte_comuni'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:\n3104     pact==='sostegno_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:\n3105     pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:\n3106     pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:\n3107     pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:\n3108     `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;\n3109    const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:\n3110     `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;\n3111    return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\\n\\n${pactScene}\\n\\n${scarcityScene}\\n\\nQuando le provviste non basteranno, dovremo assicurare a ciascuno almeno un piccolo sostegno comune, oppure lasciare che prevalgano gli accordi già presi e le responsabilità delle singole famiglie?`,choices:[\n3112     ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],\n3113     ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],\n3114     ['Nutrire prima chi va a caccia','Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.','reciprocita','Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive.'],\n3115     ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']\n3116    ]};\n3117   },\n3118   adoptCollective(choice,ctx){\n3119    const social=S.social=this.normalize(S.social);\n3120    if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';\n3121    const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Chi caccia riceve la prima razione',aperto:'Nessun nuovo obbligo'};\n3122    if(!Object.hasOwn(names,choice)||!ctx)return '';\n3123    const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};\n3124    const floor={comune:.35,autonomia:0,reciprocita:0,aperto:0}[choice];\n3125    const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:\n3126     choice==='reciprocita'?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:\n3127     choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:\n3128     `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;\n3129    const effect={type:choice==='reciprocita'?'priorita_cacciatori':floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};\n3130    const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};\n3131    social.collectiveChoice=outcome;social.formative.collective=true;\n3132    social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]||0);\n3133    this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);\n3134    const exp=ExperienceEngine.ensure();\n3135    exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; quota garantita ${floor*100}%.`};\n3136    return result;\n3137   },","to":"// ESTRATTO FEDELE — SocialEngine del gioco Mio Civ v1.61\ncollectiveContext(){\n  const r=this.inhabited();if(!r)return null;\n  const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);\n  const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));\n  const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);\n  const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));\n  return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,\n   popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,\n   foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,\n   currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,\n   pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};\n },\n collectiveEvent(p){\n  const ctx=p.context||this.collectiveContext();if(!ctx)return null;\n  const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);\n  const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:\n    ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:\n    `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;\n  const pact=ctx.pact?.choice;\n  const pactScene=pact==='scorte_comuni'||pact==='condivisione_pari'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:\n   pact==='sostegno_adulti'||pact==='priorita_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:\n   pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:\n   pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:\n   pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:\n   `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;\n  const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:\n   `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;\n  return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\\n\\n${pactScene}\\n\\n${scarcityScene}\\n\\nQuando le provviste non basteranno, dobbiamo assicurare a tutti una parte iniziale, sostenere prima chi parte per la caccia, o lasciare che valgano soltanto le regole già stabilite?`,choices:[\n   ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],\n   ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],\n   ['Nutrire prima chi va a caccia','Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.','reciprocita','Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive.'],\n   ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']\n  ]};\n },\n adoptCollective(choice,ctx){\n  const social=S.social=this.normalize(S.social);\n  if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';\n  const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Chi caccia riceve la prima razione',aperto:'Nessun nuovo obbligo'};\n  if(!Object.hasOwn(names,choice)||!ctx)return '';\n  const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};\n  const floor={comune:.35,autonomia:0,reciprocita:0,aperto:0}[choice];\n  const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:\n   choice==='reciprocita'?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:\n   choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:\n   `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;\n  const effect={type:choice==='reciprocita'?'priorita_cacciatori':floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};\n  const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};\n  social.collectiveChoice=outcome;social.formative.collective=true;\n  social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]||0);\n  this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);\n  const exp=ExperienceEngine.ensure();\n  exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};\n  return result;\n },"},{"path":["completeNarratives",13,"text"],"oldExists":true,"newExists":true,"from":"La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare già riconosciuto. La consuetudine non impone la caccia, non modifica le direttive e non crea provviste.","to":"La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste."},{"path":["completeNarratives",13,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del testo dinamico nel motore v1.61 (documentale)"},{"path":["completeNarratives",17,"text"],"oldExists":true,"newExists":true,"from":").join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; effetto collettivo ${choice==='reciprocita'?'priorita_cacciatori':floor>0?`garanzia_${floor*100}%`:'nessuna_nuova_quota'}.","to":"exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};"},{"path":["completeNarratives",17,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del codice tecnico v1.61 (documentale)"},{"path":["completeNarratives",36,"text"],"oldExists":true,"newExists":true,"from":"?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare già riconosciuto. La consuetudine non impone la caccia, non modifica le direttive e non crea provviste.`:\n3127     choice===","to":"?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:\n   choice==='autonomia'?"},{"path":["completeNarratives",36,"origin"],"oldExists":true,"newExists":true,"from":"testo letterale o modello dinamico v1.57","to":"estratto del codice dinamico v1.61 (documentale)"},{"path":["nativeSlotTexts","choice/garantire-un-primo-aiuto-senza-impo/outcome"],"oldExists":true,"newExists":true,"from":"La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare già riconosciuto. La consuetudine non impone la caccia, non modifica le direttive e non crea provviste.","to":"{{originale}}"}],"links":[{"path":[14,"description"],"oldExists":true,"newExists":true,"from":"L’aiuto comune del 15%/35% può essere modificato o abrogato.","to":"Le consuetudini operative nate dall’Uno e i Molti possono essere riesaminate; la precedenza ai cacciatori è distinta dalla garanzia comune del 35%."}]};
 function migrateSavedBaseline(){
  let count=0;
  const event=D.events.find(e=>e.id==='uno-molti');
  const compare=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const apply=(target,patch)=>{
   if(!target||!patch.path.length)return 0;
   let parent=target;
   for(const k of patch.path.slice(0,-1)){if(parent==null||!Object.hasOwn(parent,k))return 0;parent=parent[k];}
   if(parent==null||typeof parent!=='object')return 0;
   const key=patch.path[patch.path.length-1],has=Object.hasOwn(parent,key);
   if(has!==patch.oldExists||has&&!compare(parent[key],patch.from))return 0;
   if(patch.newExists)parent[key]=clone(patch.to);
   else if(Array.isArray(parent)&&Number.isInteger(key))parent.splice(key,1);
   else delete parent[key];
   return 1;
  };
  if(event)for(const p of UNO_MOLTI_MIGRATION.event)count+=apply(event,p);
  for(const p of UNO_MOLTI_MIGRATION.links)count+=apply(D.links,p);
  return count;
 }
 
 const NATIVE_SLOT_REGISTRY={"memoria-scorte":{"kind":"social","runtime":"stock-first-memory","choiceIds":["consumare-liberamente","stagioni","inverno","emergenza"],"outcome":true},"prima-voce":{"kind":"social","runtime":"first-voice","choiceIds":["riconoscere-un-capo-trib","formare-un-consiglio-degli-esperti","riunire-un-assemblea-comunitaria","affidarsi-a-guide-temporanee"],"outcome":true},"oltre-visibile":{"kind":"social","runtime":"beyond-visible","choiceIds":["le-presenze-invisibili","il-segno-di-una-divinit","la-sacralit-della-natura","la-memoria-di-ci-che-visibile"],"outcome":true},"primo-patto":{"kind":"social","runtime":"first-pact","choiceIds":["scorte_comuni","sostegno_giovani","sostegno_adulti","sostegno_fragili","tutela_locale","autonomia"],"outcome":true},"primo-boccone":{"kind":"social","runtime":"food-rights","choiceIds":["condividere-la-scarsit","dare-da-mangiare-prima-ai-giovani","sostenere-prima-gli-adulti","proteggere-i-pi-piccoli-e-gli-anzia"],"outcome":true},"uno-molti":{"kind":"social","runtime":"one-and-many","choiceIds":["nessuno-sia-lasciato-senza-una-part","lasciare-libert-alle-famiglie","garantire-un-primo-aiuto-senza-impo","non-fissare-un-nuovo-obbligo"],"outcome":true},"confini":{"kind":"social","runtime":"beyond-our-borders","choiceIds":["ascoltare-chi-arriva","avvicinarci-con-cautela","proteggere-il-nostro-campo","decidere-quando-sar-il-momento"],"outcome":true},"via-forza":{"kind":"social","runtime":"the-way-of-force","choiceIds":["affrontare-il-pericolo-con-decision","evitare-lo-scontro-quando-possibile","difendersi-soltanto-se-non-c-altra-","decidere-secondo-ci-che-accade"],"outcome":true},"peso-scelta":{"kind":"social","runtime":"tradition-focus","choiceIds":["il-diritto-alle-razioni","l-aiuto-comune-nei-giorni-difficili","la-custodia-delle-provviste","la-protezione-di-un-animale"],"outcome":true},"peso-riforma":{"kind":"social","runtime":"weight-of-traditions","choiceIds":["custodire-ci-che-ci-stato-tramandat","adattare-l-accordo-ai-bisogni-di-og","scegliere-una-strada-diversa","rimandare-una-decisione-generale"],"outcome":true},"predatore-campo":{"kind":"predator","runtime":"campo","choiceIds":["cercare-di-respingerlo","riunire-tutti-al-riparo","sospendere-le-uscite-dal-campo"],"outcome":true},"predatore-caccia":{"kind":"predator","runtime":"caccia","choiceIds":["rinunciare-alla-battuta-e-tornare","affrontare-il-predatore","aggirarlo-e-procedere-con-prudenza"],"outcome":true},"predatore-raccolta":{"kind":"predator","runtime":"raccolta","choiceIds":["ritirarsi-e-lasciare-la-zona","tentare-di-scacciare-l-animale","raccogliere-altrove-con-prudenza"],"outcome":true},"campo-abbandonato":{"kind":"return","runtime":"abandoned-return","choiceIds":["ristabilire-il-campo","raggiungere-la-comunit"],"outcome":false},"criteri-guide":{"kind":"social","runtime":"institution-selection","choiceIds":["chief--forza","chief--saggezza","chief--generosita","chief--abilita","council--memoria","council--capacita","council--fiducia","council--incarichi","assembly--parola","assembly--accordo","assembly--coinvolti","assembly--portavoce","guides--esperienza","guides--coraggio","guides--fiducia","guides--rotazione"],"outcome":true},"sped-sentiero":{"kind":"expedition","runtime":"sentiero","choiceIds":["cercare-un-percorso-meno-impegnativ","affrontare-il-passaggio","interrompere-la-ricerca-e-tornare"],"outcome":false},"sped-acqua":{"kind":"expedition","runtime":"acqua","choiceIds":["cercare-un-itinerario-meno-esposto","proseguire-senza-deviazioni","interrompere-la-ricerca-e-rientrare"],"outcome":false},"sped-orientamento":{"kind":"expedition","runtime":"orientamento","choiceIds":["fermarsi-e-ricostruire-la-direzione","continuare-cercando-di-orientarsi","rinunciare-alla-ricerca-e-rientrare"],"outcome":false},"sped-fauna":{"kind":"expedition","runtime":"fauna","choiceIds":["allontanarsi-senza-provocare-gli-an","osservare-da-una-distanza-prudente","tentare-di-passare-rapidamente"],"outcome":false},"sped-isolamento":{"kind":"expedition","runtime":"isolamento","choiceIds":["dedicare-due-albe-alla-ricerca-di-c","procedere-senza-soste","alleggerire-il-carico-e-concentrars"],"outcome":false},"un-animale-nei-dintorni":{"kind":"chronicle","runtime":"Un animale nei dintorni","choiceIds":[],"outcome":false},"fame-cibo-disponibile-ma-protetto":{"kind":"signal","runtime":"Razioni ostacolate dalle riserve","choiceIds":[],"outcome":false},"la-vita-segue-il-suo-corso":{"kind":"chronicle","runtime":"La vita segue il suo corso","choiceIds":[],"outcome":false},"origine-esploratori":{"kind":"origin","runtime":"esploratori","choiceIds":[],"outcome":false},"origine-mandrie":{"kind":"origin","runtime":"mandrie","choiceIds":[],"outcome":false},"origine-nuove-terre":{"kind":"origin","runtime":"nuove-terre","choiceIds":[],"outcome":false},"origine-oltre-orizzonte":{"kind":"origin","runtime":"oltre-orizzonte","choiceIds":[],"outcome":false},"rimedi-insufficienti":{"kind":"signal","runtime":"Rimedi insufficienti per i feriti","choiceIds":[],"outcome":false},"spedizione-richiede-attenzione":{"kind":"signal","runtime":"Una spedizione richiede attenzione","choiceIds":[],"outcome":false},"morale-fragile":{"kind":"signal","runtime":"Lo spirito della comunità è fragile","choiceIds":[],"outcome":false},"tutorial-lavoro":{"kind":"tutorial","runtime":"WorkTutorial.show","choiceIds":[],"outcome":false},"condizioni-avverse":{"kind":"exp-auto","runtime":"condizioni","choiceIds":[],"outcome":false},"tracce-nel-territorio":{"kind":"exp-auto","runtime":"tracce","choiceIds":[],"outcome":false},"materiali-superficiali-osservati":{"kind":"exp-auto","runtime":"materiali","choiceIds":[],"outcome":false},"resoconto-spedizione":{"kind":"report","runtime":"showExpeditionReport","choiceIds":[],"outcome":false},"la-fame-si-avvicina":{"kind":"signal-multi","runtime":"Provviste ordinarie limitate / Razioni inferiori alla scelta del popolo","choiceIds":[],"outcome":false},"il-cambio-di-stagione":{"kind":"season","runtime":"SeasonalPlanning.headline","choiceIds":[],"outcome":false},"situazioni-correnti-v1-41":{"kind":"signals-common","runtime":"CommunitySignals.current","choiceIds":[],"outcome":false},"avvicinarsi-dell-inverno-v1-42":{"kind":"signal","runtime":"I lunghi freddi si avvicinano","choiceIds":[],"outcome":false},"arrivi-ritorni-trasferimenti":{"kind":"migration-chronicle","runtime":"deliverMigration / deliverTransfer / abandoned-return","choiceIds":[],"outcome":false},"prede-non-trovate":{"kind":"hunt-warning","runtime":"HuntingWatch.step / current","choiceIds":[],"outcome":false},"prede-tornate":{"kind":"hunt-return","runtime":"HuntingWatch.step","choiceIds":[],"outcome":false},"prelievo-scorte-spedizione":{"kind":"chronicle","runtime":"Provviste aperte per un viaggio","choiceIds":[],"outcome":false}};
 const originalMechanisms=clone(D.mechanisms||[]); let selectedMechanic='ritmo-stagionale', editingMechanic=false, mechSearch='', mechStatus='';
 const params=new Map(D.parameters.map(p=>[p.id,p]));
 const actionDefs=new Map(D.actionCatalog.map(a=>[a.id,a]));
 // Lista chiusa letta dalla versione reale dell’adattatore v1.43.
 const ENGINE_PARAMS = new Set(["tempo.alba", "tempo.anno", "tempo.stagione", "tempo.albe_alla_stagione", "civ.popolazione", "civ.morale", "civ.campi", "civ.cibo_totale", "civ.politica_scorte", "civ.politiche_scoperte", "civ.scorte_prologo", "civ.diritto_alimentare", "civ.diritto_deciso", "civ.cure", "civ.priorita_raccolta", "civ.priorita_caccia", "civ.priorita_artigianato", "civ.priorita_estrazione", "civ.priorita_commestibile", "civ.priorita_legname", "civ.priorita_medicinali", "civ.priorita_foraggio", "civ.formativa_istituzione", "civ.formativa_religione", "civ.formativa_patto", "civ.formativa_collettivo", "civ.formativa_confini", "civ.formativa_forza", "civ.formativa_tradizioni", "civ.istituzione", "civ.filosofia_authority", "civ.filosofia_force", "civ.filosofia_individualism", "civ.filosofia_openness", "civ.filosofia_tradition", "civ.carestie_registrate", "civ.esperienze_registrate", "civ.spedizioni_concluse", "civ.morti_predatori", "civ.feriti_predatori", "civ.episodi_predatori", "civ.spedizioni_attive", "civ.trasferimenti_attivi", "civ.evento_pendente", "civ.evento_completato", "regione.abitanti", "regione.cibo", "regione.medicinali", "regione.legname", "regione.materiali", "regione.foraggio", "regione.cibo_accessibile", "regione.autonomia", "regione.morale", "regione.feriti", "regione.feriti_gravi", "regione.conoscenza", "regione.nome_conosciuto", "regione.abilita_piante", "regione.abilita_caccia", "regione.abilita_esplorazione", "regione.riserve_locali", "regione.fauna_conosciuta", "regione.terreno", "regione.clima"]);
 const ENGINE_ACTIONS = new Set(["morale_varia", "filosofia_varia", "ricorda", "scorte_sblocca", "scorte_applica", "razioni_applica", "cibo_consuma", "medicinali_consuma", "ferita_aggiungi"]);
 const ENGINE_RESERVED_IDS=new Set(['constructor','prototype','toString','stock-first-memory','food-rights','first-voice','institution-selection','beyond-visible','first-pact','one-and-many','beyond-our-borders','the-way-of-force','tradition-focus','weight-of-traditions']);
 const ENGINE_NATIVE_IDS=new Set(originalEvents.filter(e=>e.legacyRuntime).map(e=>e.id));
 const EDITOR_STAGES={bozza:'Bozza',revisione:'Da revisionare',approvato:'Approvato per esportazione'};
 const STAGE_LABELS={native:'Già nel motore (nativo)',ready:'Pronto per Mio Civ v1.43',review:'Compatibile · da approvare',future:'Richiede nuove meccaniche',invalid:'Da completare / correggere'};
 const actionValid=(a)=>{const p=a?.args||{},n=k=>Number.isFinite(Number(p[k]));if(!a||!ENGINE_ACTIONS.has(a.type))return 'Azione non supportata: '+(a?.type||'?');
  if(a.type==='morale_varia'&&!(n('delta')&&Math.abs(Number(p.delta))<=20&&typeof p.causa==='string'))return 'Morale: delta max ±20, causa richiesta';
  if(a.type==='filosofia_varia'&&!(['authority','force','individualism','openness','tradition'].includes(p.asse)&&n('delta')&&Math.abs(Number(p.delta))<=5))return 'Filosofia: asse valido e delta max ±5';
  if(a.type==='ricorda'&&!(typeof p.tipo==='string'&&p.tipo.trim()&&typeof p.testo==='string'&&p.testo.trim()))return 'Memoria: tipo e testo non vuoti';
  if(['scorte_sblocca','scorte_applica'].includes(a.type)&&!['libero','stagionale','inverno','emergenza'].includes(p.politica))return 'Politica scorte non valida';
  if(a.type==='razioni_applica'&&!['pari','giovani','adulti','fragili'].includes(p.regola))return 'Regola razioni non valida';
  if(['cibo_consuma','medicinali_consuma'].includes(a.type)&&!(n('quantita')&&Number(p.quantita)>0&&Number(p.quantita)<=10000&&typeof p.regione==='string'))return 'Prelievo: quantità positiva e campo richiesto';
  if(a.type==='ferita_aggiungi'&&!( ['lieve','seria','grave'].includes(p.gravita)&&typeof p.causa==='string'))return 'Ferita: gravità e causa richieste';
  return '';
 };
 const eventSignature=(e)=>JSON.stringify([e.id,e.title,e.status,e.category,e.day,e.intro,e.variants,e.interruption,e.conditionLogic,e.conditions,e.choices,e.repeatMode,e.cooldownDays,e.mechanismIds,e.legacyRuntime,e.entryMode]);
 const assessEvent=(e)=>{const missing=[],bad=[];
  if(e.legacyRuntime||e.entryMode==='legacy'||e.pendingReview||ENGINE_NATIVE_IDS.has(e.id))return {state:'native',label:e.pendingReview?'Copia di evento nativo: verifica necessaria':STAGE_LABELS.native,errors:[],missing:[]};
  if(e.status==='implementato')bad.push('Stato «Presente nel gioco originale» non appropriato a un evento nuovo');
  if(e.status==='futuro')missing.push('L’evento è dichiarato futuro');
  for(const mechId of e.mechanismIds||[]){const mech=D.mechanisms.find(m=>m.id===mechId);if(mech?.status==='futuro')missing.push('Meccanica futura associata: '+mech.name);}
  if(String(e.variants||'').trim())missing.push('Varianti narrative dinamiche: non ancora interpretate dall’adattatore v1.43');
  if(!/^(?!__)[a-z0-9][a-z0-9._-]{0,79}$/i.test(e.id||'')||ENGINE_RESERVED_IDS.has(e.id))bad.push('ID non valido o riservato dal motore');
  if(!e.title?.trim()||e.title.length>140||!e.intro?.trim()||e.intro.length>4500)bad.push('Titolo o incipit mancanti / troppo lunghi');
  if(e.interruption!=='decisione')missing.push('L’adattatore esegue solo decisioni, non Cronaca/Avvisi');
  const rules=e.conditions||[];
  if(!Array.isArray(rules)||rules.length>12||!['all','any'].includes(e.conditionLogic||'all'))bad.push('Numero o logica dei trigger non valida');
  if(e.day!=null&&(!Number.isInteger(Number(e.day))||Number(e.day)<1))bad.push('Alba minima non valida');
  if(!['once','cooldown','continuous'].includes(e.repeatMode||'once')||((e.repeatMode||'once')!=='once'&&(!Number.isInteger(Number(e.cooldownDays))||Number(e.cooldownDays)<1)))bad.push('Ricorrenza non valida');
  if(!rules.length&&e.day==null)bad.push('Serve almeno un trigger oppure un’alba minima');
  function checkRules(arr,where){if(!Array.isArray(arr)||arr.length>12){bad.push(where+': troppe condizioni');return;}
   for(const r of arr){const def=params.get(r?.param);if(!def){bad.push(where+': parametro sconosciuto '+(r?.param||'?'));continue;}
    if(!ENGINE_PARAMS.has(r.param)){missing.push(where+': parametro non collegato '+r.param);continue;}
    const valid=optionModes(def).some(([op])=>op===r.op);if(!valid)bad.push(where+': operatore incompatibile '+r.param);
    if(def.type==='number'&&!Number.isFinite(Number(r.value)))bad.push(where+': valore numerico non valido '+r.param);
    if(['regione.fauna_conosciuta','civ.evento_completato'].includes(r.param)&&!String(r.contextKey||'').trim())bad.push(where+': manca ID di contesto '+r.param);
    if(r.param.startsWith('regione.')&&r.scopeRef&&!['evento','regione'].includes(r.scopeRef))bad.push(where+': ambito non supportato');
   }
  }
  checkRules(rules,'Trigger');
  if(!Array.isArray(e.choices)||e.choices.length<1||e.choices.length>12)bad.push('Servono da 1 a 12 scelte');
  const ids=new Set();let hasEffect=false;
  for(const c of e.choices||[]){if(!c.id||ids.has(c.id)||!c.label?.trim()||c.label.length>180){bad.push('Scelta priva di ID/testo o con ID duplicato');continue;}
   ids.add(c.id);checkRules(c.conditions||[],'Scelta '+c.id);
   if(!Array.isArray(c.actions)||c.actions.length>6){bad.push('Troppe azioni nella scelta '+c.id);continue;}
   for(const a of c.actions){if(!ENGINE_ACTIONS.has(a.type)){missing.push('Azione da implementare: '+a.type);continue;}let err=actionValid(a);if(err)bad.push(err);else hasEffect=true;}
  }
  if(!hasEffect&&!missing.length)bad.push('Nessuna conseguenza tecnica eseguibile');
  if(missing.length)return {state:'future',label:STAGE_LABELS.future,errors:bad,missing};
  if(bad.length)return {state:'invalid',label:STAGE_LABELS.invalid,errors:bad,missing};
  const state=(e.editorialStatus==='approvato'&&e.approvedSignature===eventSignature(e))?'ready':'review';return {state,label:STAGE_LABELS[state],errors:[],missing:[]};
 };
 const readiness=(e)=>assessEvent(e);
 const readinessBox=(root,e,editable=false)=>{const a=assessEvent(e),box=make('div','ai-review-box');s(box,'h3','','Compatibilità e pubblicazione');s(box,'span','atlas-readiness '+a.state,a.label);
  s(box,'p','',a.state==='ready'?'Questo evento supera i controlli TECNICI dell’editor ed è stato approvato. Verifica a parte che tutte le conseguenze narrative siano rappresentate: il motore farà altri controlli all’importazione.':a.state==='native'?'Evento protetto: già gestito dal motore. Non viene duplicato nel pacchetto degli eventi pronti.':a.state==='review'?'Le regole risultano compatibili, ma la scheda deve essere approvata dopo una revisione.':a.state==='future'?'Mancano collegamenti nel motore: conserva questa scheda nell’Atlante, non esportarla ancora come eseguibile.':'Correggi i problemi riportati prima di approvare.');
  if(a.errors.length||a.missing.length){const ul=make('ul');for(const reason of [...a.errors,...a.missing].slice(0,15))s(ul,'li','',reason);box.append(ul);}
  if(editable&&!e.legacyRuntime&&!e.pendingReview){box.append(field('Revisione editoriale',e.editorialStatus||'bozza',v=>{e.editorialStatus=v;if(v==='approvato')e.approvedSignature=eventSignature(e);else delete e.approvedSignature;persist();renderInspector(e)},'select',Object.entries(EDITOR_STAGES)));}
  else if(!e.legacyRuntime&&!e.pendingReview)box.append(B('✎ Rivedi e approva',()=>{editing=true;renderInspector(e)}));
  root.append(box);return box;
 };

 const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n};
 const B=(txt,fn,cls='')=>{const e=make('button',cls,txt);e.type='button';e.onclick=fn;return e};
 const s=(root,tag,cls,txt)=>{const n=make(tag,cls,txt);root.append(n);return n};

  // Guida contestuale: solo interfaccia, non viene serializzata nei JSON.
  const fieldHelp = {
   'Titolo':'Nome visibile al giocatore e nell’Atlante. Non identifica tecnicamente l’evento.',
   'Identificatore tecnico stabile (ID)':'Codice univoco dell’evento (es. scoperta-fibre). Serve per memoria, importazione e collegamenti. Cambiarlo può rompere riferimenti esterni.',
   'Identificatore del motore originale — solo lettura':'Identificativo storico nel JavaScript del gioco. Serve a riconoscere l’evento nativo: non è un campo da progettare.',
   'Categoria':'Raggruppamento per archivio, filtri e mappa. Non è un requisito di attivazione.',
   'Revisione editoriale':'Bozza, da revisionare o approvata. L’approvazione non può rendere eseguibile un evento che usa regole non supportate.',
   'Stato':'Avanzamento progettuale della scheda. «Presente nel gioco originale» NON significa che sia eseguibile come nuovo evento JSON.',
   'Tipologia / classificazione':'Descrizione libera del genere di evento (formativo, incontro, tutorial…). È una classificazione, non un trigger.',
   'Alba indicativa (vuoto = condizionale)':'Soglia minima di tempo usata per ordinamento e, negli eventi JSON, per impedire l’attivazione prima di quell’alba. Non obbliga l’evento a comparire esattamente allora.',
   'Presentazione':'Decisione interrompe il tempo e offre scelte; Cronaca e Avviso sono informativi. L’adattatore v1.43 esegue soltanto eventi JSON decisionali.',
   'Condizione in linguaggio naturale':'Spiegazione per noi progettisti di ciò che deve accadere. Non attiva nulla da sola: traduci i requisiti in «Condizioni di attivazione».',
   'Incipit narrativo / varianti':'Testo mostrato quando l’evento compare. Non inserire dati che gli abitanti non conoscono; le varianti automatiche richiedono una logica apposita nel gioco.',
   'Varianti già previste':'Annota gli incipit alternativi e le circostanze che li selezionano. È documentazione: non cambia automaticamente il testo.',
   'Meccaniche / conseguenze narrative':'Riassunto di sistemi toccati e risultati previsti. Non modifica il gioco; usa le azioni tecniche dentro ciascuna scelta.',
   'Ritmo e interruzioni':'Descrivi quando mostrare l’evento, se è opportuno fermare il tempo, oppure usare Cronaca/Avvisi. Nota di design.',
   'Note di progettazione':'Questioni aperte, casi limite, funzione mancante e precauzioni. Non sono interpretate dall’adattatore.',
   'X':'Posizione orizzontale del riquadro nella mappa. Non influenza il gioco.',
   'Y':'Posizione verticale del riquadro nella mappa. Non influenza il gioco.',
   'Ripetibilità':'Una sola volta; dopo un intervallo minimo; oppure quando le condizioni passano da false a vere. Il gioco registra la storia delle attivazioni.',
   'Intervallo minimo fra occorrenze (albe)':'Numero minimo di albe prima di riproporre un evento ripetibile. Per un evento unico è irrilevante.',
   'Logica delle condizioni':'AND: tutte le condizioni dell’evento devono essere vere. OR: ne basta una. L’alba minima è comunque rispettata separatamente.',
   'Testo della scelta':'Frase che il giocatore può selezionare nella finestra dell’evento.',
   'Conseguenze leggibili in gioco':'Spiegazione narrativa del risultato della scelta. Non applica effetti meccanici da sola: inserisci almeno un’azione tecnica, se necessaria.',
   'Significato':'Spiega perché i due eventi sono collegati. Una freccia sulla mappa NON crea automaticamente un prerequisito.',
   'Nome della meccanica':'Etichetta del sistema documentato. Creare una scheda non implementa la meccanica in Mio Civ.',
   'Stato di sviluppo':'Indica se la regola è presente, solo parzialmente collegata oppure ancora futura.',
   'Descrizione delle regole':'Spiega cosa fa davvero il sistema e quali vincoli rispetta.',
   'Vincoli, parti mancanti e note':'Descrivi limitazioni tecniche, interazioni non implementate e decisioni ancora aperte.',
   'Termini di ricerca nei testi':'Parole che aiutano a individuare possibili riferimenti narrativi: non sono collegamenti tecnici verificati.',
  };
  const argumentHelp = {
   'delta':'Variazione numerica: usa un valore positivo per aumentare o negativo per diminuire (rispetta i limiti dell’adattatore).',
   'causa':'Motivazione da registrare nella simulazione o nella memoria dell’evento.',
   'asse':'Asse filosofico influenzato dalla scelta (authority, force, individualism, openness o tradition).',
   'tipo':'Categoria del ricordo registrato; per esempio «evento».',
   'testo':'Frase che la comunità conserverà nella memoria storica. Non lasciarla vuota.',
   'politica':'Politica di scorte coinvolta; sbloccare una politica e applicarla sono due azioni diverse.',
   'regola':'Regola del diritto alimentare da applicare.',
   'quantita':'Quantità reale da consumare o trasferire. Deve essere disponibile nel mondo di gioco, non nasce dall’evento.',
   'regione':'ID tecnico del campo di riferimento previsto dal motore, non semplicemente il suo nome narrativo.',
   'gravita':'Gravità della ferita (lieve, seria, grave); il motore deve trovare una persona reale a cui applicarla.',
   'specie':'Specie animale interessata, quando l’azione specifica è supportata.',
   'priorita':'Parametro di una futura operazione locale: non può cambiare automaticamente le direttive del giocatore.',
   'nome':'Nome della consuetudine o del concetto culturale.',
   'gruppoOrigine':'Identificatore di un gruppo esterno realmente esistente. Questa meccanica è futura.',
   'gruppo':'Identificatore di un gruppo sociale reale nella simulazione. Questa meccanica è futura.',
   'tecnologia':'ID di una conoscenza definita nel sistema tecnologico. Non basta scriverlo per sbloccarla.',
  };
  const docForField=label=>fieldHelp[label]||argumentHelp[label]||'';
  const supportedEffectsV143=new Set(['morale_varia','filosofia_varia','ricorda','scorte_sblocca','scorte_applica','razioni_applica','cibo_consuma','medicinali_consuma','ferita_aggiungi']);
  function addEventGuide(root,e,editingMode){
   const details=make('details','atlas-event-guide');details.open=!!(editingMode&&!e.legacyRuntime&&!(e.choices||[]).length);
   const summary=make('summary','',editingMode?'📖 Come compilare questa scheda — guida ai campi':'📖 Come leggere questa scheda — guida ai campi');details.append(summary);
   const body=make('div','atlas-guide-body');details.append(body);
   s(body,'p','',editingMode?'Segui l’ordine qui sotto. Le indicazioni brevi sono presenti anche sotto i singoli campi: puoi richiudere questa guida quando non ti serve.':'Questo evento contiene testo storico e possibili regole strutturate. Non tutte le schede dell’Atlante sono già eseguibili tramite il nuovo adattatore.');
   const steps=make('div','atlas-guide-steps');body.append(steps);
   for(const [name,meaning] of [
    ['1 · Identità e tempo','Titolo e categoria servono per riconoscere l’evento. L’ID deve essere unico. L’alba indica quando può iniziare ad essere valutato, non quando accade sicuramente.'],
    ['2 · Trigger dell’evento','Definisci le condizioni con parametri, confronti e valori. AND significa tutte vere; OR significa almeno una. Un testo narrativo non è un trigger.'],
    ['3 · Incipit e opzioni','Scrivi cosa sa la comunità e ciò che il giocatore può scegliere. Puoi aggiungere requisiti specifici per rendere disponibili singole opzioni.'],
    ['4 · Conseguenze','Il testo della conseguenza spiega il risultato; solo le azioni tecniche supportate cambiano la simulazione. Le risorse e le persone devono esistere realmente.'],
    ['5 · Ricorrenza e collegamenti','Indica se l’occasione è unica o può tornare. I collegamenti grafici spiegano relazioni, ma non attivano eventi senza condizioni strutturate.'],
    ['6 · Verifica ed esporta','Usa «Convalida», poi «Progetto JSON» per salvare il lavoro. «Pacchetto integrazione» serve al gioco; gli originali nativi restano protetti.'],
   ]){const card=make('div','atlas-guide-step');s(card,'b','',name);s(card,'span','',meaning);steps.append(card)}
   const example=make('div','atlas-guide-example');s(example,'strong','','Esempio pratico · Una discussione sulle provviste');
   s(example,'div','','Alba minima: 20 · Logica: TUTTE (AND)');
   s(example,'div','','Condizione 1: Popolazione ≥ 40 · Condizione 2: Morale < 45');
   s(example,'div','','Scelta: «Riunire il gruppo» → Effetto strutturato: Morale +2 con una causa.');
   s(example,'div','','Ricorrenza: una volta. Se manca una condizione, l’evento non compare.');body.append(example);
   const warning=make('div','atlas-guide-warning');s(warning,'strong','','Attenzione alla compatibilità');s(warning,'div','','L’Atlante è uno strumento di progettazione. Mio Civ v1.43 supporta solo eventi JSON decisionali, 65 parametri e 9 tipi di effetti. Altre voci del catalogo possono essere documentate ma non eseguite. Gli eventi originali restano gestiti dal codice nativo: non importarli come copie attive senza una migrazione verificata.');body.append(warning);
   root.append(details);
  }

 const field=(label,value,onchange,kind='text',opts=null)=>{
  const wrap=make('label','editor-field');s(wrap,'span','',label);let ctrl;
  if(kind==='textarea'){ctrl=make('textarea');ctrl.rows=3;ctrl.value=value??'';}
  else if(kind==='select'){ctrl=make('select');for(const [val,caption] of opts||[]){let o=make('option','',caption);o.value=String(val);ctrl.append(o)}ctrl.value=String(value??'');}
  else {ctrl=make('input');ctrl.type=kind;ctrl.value=value??'';}
  ctrl.addEventListener('change',()=>onchange(ctrl.value));
  if(kind==='textarea'||kind==='text')ctrl.addEventListener('blur',()=>onchange(ctrl.value));
   wrap.append(ctrl);const help=docForField(label);if(help)s(wrap,'small','atlas-field-hint','ⓘ '+help);return wrap;
 };
 const section=(parent,title,helper='')=>{const d=make('div','editor-block');s(d,'h3','',title);if(helper)s(d,'p','helper',helper);parent.append(d);return d};
 const optarr=(a)=>a.map(x=>[x,x]);
 const pStatus=p=>p.availability==='futuro'?'Da sviluppare':p.scope==='derivato'?'Calcolo derivato':p.scope==='contestuale'?'Richiede contesto':'Presente in v1.42';
 const notify=(text,err=false)=>{const d=$('atlasNotice');d.hidden=false;d.classList.toggle('error',err);d.textContent=text;};
 const recompute=()=>{byId.clear();for(const e of D.events)byId.set(e.id,e);D.links=D.links.filter(x=>byId.has(x.source)&&byId.has(x.target));for(const e of D.events){e.related=[];for(const l of D.links){if(l.source===e.id)e.related.push({id:l.target,direction:'→',type:l.type,note:l.description});if(l.target===e.id)e.related.push({id:l.source,direction:'←',type:l.type,note:l.description})}}$('totalLabel').textContent=D.events.length+' schede';$('categoryFilters').querySelectorAll('.filterrow').forEach((row,i)=>{const cat=Object.keys(D.categoryNames)[i];const count=row.querySelector('.count');if(count)count.textContent=D.events.filter(e=>e.category===cat).length;});};
 const persist=()=>{try{localStorage.setItem(STORE,JSON.stringify({schema:'miociv-atlas/2.0',gameVersion:D.gameVersion,events:D.events,links:D.links,mechanisms:D.mechanisms}));return true}catch(err){notify('Il browser non è riuscito a conservare le modifiche. Esporta un JSON per non perderle.',true);return false}};
 const update=(e,key,value,{refreshUI=false}={})=>{e[key]=value;e.modifiedDay=new Date().toISOString().slice(0,10);persist();if(refreshUI){recompute();refresh(false)}else renderGraph();syncFullscreenHeader();};
 const rerender=()=>{const scroll=$('inspector').scrollTop;persist();recompute();refresh(false);if(state.selected&&byId.has(state.selected))renderInspector(byId.get(state.selected));$('inspector').scrollTop=scroll;};
 const download=(filename,data)=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);};
 const unusedId=(name)=>{const root=(name||'nuovo-evento').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,44)||'nuovo-evento';let id=root,n=2;while(byId.has(id)){id=root+'-'+n++;}return id;};
 const newEvent=()=>{const id=unusedId('nuovo-evento');const n=D.events.filter(e=>e.entryMode==='structured').length;
  const e={id,title:'Nuovo evento',kind:'EVENTO DA PROGETTARE',category:'cultura',day:null,period:'condizionale',status:'proposta',intro:'',trigger:'',mechanics:'',variants:'',flow:'',textNote:'Testo in progettazione: non presente nel gioco.',sourceId:null,choices:[],conditionLogic:'all',conditions:[],repeatMode:'once',cooldownDays:0,interruption:'decisione',entryMode:'structured',editorialStatus:'bozza',designNotes:'',position:[250+n%5*290,1775+Math.floor(n/5)*170],related:[]};
  D.events.push(e);recompute();state.selected=e.id;editing=true;rerender();showEvent(id);notify('Nuovo evento creato. Le modifiche vengono salvate in questo browser; esporta JSON per trasferirle.');};
 const duplicate=()=>{const old=byId.get(state.selected);if(!old)return;const cp=clone(old);cp.id=unusedId(old.id+'-variante');cp.title=old.title+' — variante';cp.sourceId=null;cp.status='proposta';cp.entryMode='structured';cp.editorialStatus='bozza';cp.legacyRuntime=false;cp.pendingReview=!!old.legacyRuntime;cp.migration={source:'variante editor',coverage:'nuova-proposta',requirements:[],nativeActive:false};cp.position=[old.position[0]+35,old.position[1]+155];cp.related=[];D.events.push(cp);recompute();state.selected=cp.id;editing=true;rerender();showEvent(cp.id);notify('Scheda duplicata come proposta: nessun effetto è stato aggiunto automaticamente al gioco.');};
 const removeEvent=()=>{const e=byId.get(state.selected);if(!e)return;if(!confirm('Eliminare dall’Atlante «'+e.title+'» e i suoi collegamenti? Questa operazione non modifica il gioco.'))return;D.events.splice(D.events.indexOf(e),1);D.links=D.links.filter(l=>l.source!==e.id&&l.target!==e.id);recompute();persist();editing=false;state.selected=null;closeFullscreen();refresh(true);$('inspectorContent').replaceChildren(make('p','smallmuted','Evento eliminato dal progetto.'))};
 const showEvent=id=>{selectEvent(id);$('inspector').scrollTop=0;if(state.tab==='map')focusNode(id)};
 const renameId=(e,next)=>{const clean=String(next||'').trim().toLowerCase().replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');if(!clean||clean===e.id)return;if(byId.has(clean)){notify('ID già utilizzato: scegli un identificatore differente.',true);renderInspector(e);return;}const before=e.id;e.id=clean;for(const l of D.links){if(l.source===before)l.source=clean;if(l.target===before)l.target=clean;}state.selected=clean;rerender();};
 const flags={implementato:'Presente nel gioco originale',proposta:'Da integrare',revisione:'Da revisionare',futuro:'Dipende da sistemi futuri'};
 const statusControl=()=>optarr(Object.keys(flags)).map(([a])=>[a,flags[a]]);

 function syncFullscreenHeader(){const e=byId.get(state.selected);$('fsEventTitle').textContent=e?.title||'Scheda evento';$('fsEventMeta').textContent=e?`${e.id} · ${editing?(e.legacyRuntime?'Editor dei testi narrativi':'Editor delle condizioni e delle scelte'):'Lettura completa'}`:'Nessun evento';$('fsRead').classList.toggle('fs-active',!editing);$('fsEdit').classList.toggle('fs-active',editing);}
 function openFullscreen(){if(!state.selected)return;fullscreen=true;$('inspector').classList.add('fullscreen');document.body.classList.add('atlas-event-expanded');$('atlasFullscreenBar').hidden=false;syncFullscreenHeader();$('inspector').scrollTop=0;}
 function shrinkFullscreen(){document.activeElement?.blur?.();fullscreen=false;$('inspector').classList.remove('fullscreen');document.body.classList.remove('atlas-event-expanded');$('atlasFullscreenBar').hidden=true;if(window.matchMedia('(max-width:880px)').matches)$('inspector').classList.add('mobileopen');}
 function closeFullscreen(){shrinkFullscreen();$('inspector').classList.remove('mobileopen');}
 const readInspector=renderInspector;
 function inspect(e){
  if(!e)return;syncFullscreenHeader();
  if(e.legacyRuntime){renderNativeUnified(e,editing);return;}
  if(editing)renderEditor(e);else{const root=$('inspectorContent');root.classList.remove('editor-mode');readInspector(e);readinessBox(root,e,false);
   const bar=make('div','editor-inspecthead');bar.append(B('⛶ Schermo intero',openFullscreen,'selected'),B('✎ Modifica scheda',()=>{editing=true;openFullscreen();renderInspector(e)}),B('⧉ Duplica',duplicate),B('＋ Nuovo',newEvent));root.prepend(bar);
    addEventGuide(root,e,false);root.insertBefore(root.lastElementChild,root.children[1]||null);
   const inf=root.querySelector('.inspectinfo');if(inf){const badges=inf.querySelectorAll('.pill');if(badges[1])badges[1].textContent=flags[e.status]||e.status;}
   if(e.conditions?.length){const sub=section(root,'Condizioni strutturate',e.conditionLogic==='any'?'Basta una condizione verificata.':'Tutte le condizioni devono essere verificate.');for(const c of e.conditions){const p=params.get(c.param);s(sub,'p','helper',(p?.label||c.param)+' '+c.op+' '+String(c.value)+' · '+(c.scopeRef||'contesto evento'));}}
   const arr=(e.choices||[]).flatMap(c=>c.actions||[]);if(arr.length){const sub=section(root,'Effetti strutturati');for(const a of arr){const def=actionDefs.get(a.type);s(sub,'p','helper',(def?.label||a.type)+' · '+JSON.stringify(a.args||{}));}}
   if((e.mechanismIds||[]).length){const sub=section(root,'Meccaniche collegate esplicitamente');for(const id of e.mechanismIds){const m=D.mechanisms.find(x=>x.id===id);sub.append(B(m?m.name:id,()=>openMechanic(id),'mechanic-link'));}}
   if(e.designNotes)s(root,'p','helper',e.designNotes);
   s(root,'p','footer-note','Incipit e conseguenze descrittive originali non vengono convertiti automaticamente in regole eseguibili. Usa «Modifica» per aggiungere trigger ed effetti strutturati.');
  }
 }

 /* v3.0 — Editor narrativo comune. Per gli originali questa vista lavora
  * sulla STESSA matrice completeNarratives già esportata dalla v2.8.
  * I ruoli sono metadati editoriali, mai nuovi trigger o nuove azioni. */
 const NATIVE_ROLE_OPTIONS=[['intro','Incipit / contesto'],['choice','Scelta del giocatore'],['outcome','Conseguenza / resoconto'],['chronicle','Cronaca / avviso'],['guide','Passaggio della guida'],['review','Da identificare / revisionare']];
 const NAT_ROLES=Object.fromEntries(NATIVE_ROLE_OPTIONS);
 const originalNativeById=new Map(originalEvents.filter(x=>x.legacyRuntime).map(x=>[x.id,x]));
 const roleIsEditable=r=>NAT_ROLES[r]!=null;
 const narrativeOriginal=(e,i)=>originalNativeById.get(e.id)?.completeNarratives?.[i]?.text||'';
 function mergeAuditMetadataFromBaseline(){
  // Aggiorna solo metadati di revisione ASSENTI nelle schede caricate da salvataggi candidati precedenti.
  // Conserva le trascrizioni storiche personalizzate e ogni etichetta editoriale già impostata.
  const keys=['editorRole','editorTitle','editorCondition','editorChoiceId','editorRuntimeSlot','editorArchiveStatus','editorAuditCategory'];
  for(const event of D.events){
   const baseline=originalNativeById.get(event.id);
   if(!baseline||!event.legacyRuntime)continue;
   if(!event.editorialAudit&&baseline.editorialAudit)event.editorialAudit=clone(baseline.editorialAudit);
   for(let i=0;i<Math.min(event.completeNarratives?.length||0,baseline.completeNarratives?.length||0);i++){
    const row=event.completeNarratives[i],source=baseline.completeNarratives[i];
    for(const k of keys)if(row[k]==null||row[k]==='')if(source[k]!=null)row[k]=clone(source[k]);
   }
  }
 }
 function nativeParts(str){
  const literals=[],tokens=[];let at=0;
  while(true){const start=str.indexOf('${',at);if(start<0){literals.push(str.slice(at));break;}
   literals.push(str.slice(at,start));let depth=1,j=start+2;
   for(;j<str.length&&depth;j++){if(str[j]==='{')depth++;else if(str[j]==='}')depth--;}
   if(depth)return null;tokens.push(str.slice(start,j));at=j;
  }
  return {literals,tokens};
 }
 function nativeTokenProblem(from,to){
  const a=nativeParts(from),b=nativeParts(to);
  if(!a||!b)return 'Un segnaposto ${…} è incompleto.';
  if(a.tokens.length!==b.tokens.length||a.tokens.some((v,i)=>v!==b.tokens[i]))return 'I segnaposto dinamici non coincidono con quelli originali. Mantieni espressioni e ordine.';
  if(a.tokens.length&&a.literals.join('').trim().length<25)return 'Il testo originale ha troppo poche parole fisse per riconoscere con sicurezza la variante.';
  return '';
 }
 function nativeSuspect(text){
  const v=String(text||'');
  if(/(?:^|\n|\s)\d{4}\s+(?:const|return|if|for|while|case|\}|\{|\/\/|\w+\s*\()/m.test(v))return true;
  if(/(?:\}\s*;\s*const\b|\breturn\s*`|\bfunction\s*\w+\s*\()/m.test(v))return true;
  let opened=(v.match(/\$\{/g)||[]).length,closed=(v.match(/\$\{[^{}]*\}/g)||[]).length;
  return opened>0&&closed===0;
 }
 function nativeGuessRole(e,row,i){
  if(roleIsEditable(row.editorRole))return row.editorRole;
  const l=String(row.label||'').toLowerCase().trim();
  if(/^scelta(?:\s|$)/.test(l))return 'choice';
  if(/^(?:conseguenza|esito|resoconto|risultato|rientro)/.test(l))return 'outcome';
  if(/^(?:passo\s*\d+|fase\s*\d+)/.test(l))return 'guide';
  if(/^(?:cronaca|avviso|segnalazione)/.test(l))return 'chronicle';
  if(/^(?:incipit|passaggio condiviso|introduzione|testo introduttivo|testo parametrico|testo completo|descrizione iniziale)/.test(l))return 'intro';
  if(/^testo integrale\s*\/\s*variante/i.test(l))return 'review';
  if((e.completeNarratives||[]).length===1&&!(e.choices||[]).length)return 'intro';
  return 'review';
 }
 function nativeGuessChoice(e,row,i){
  if(typeof row.editorChoiceId==='string')return row.editorChoiceId;
  const label=String(row.label||'');
  const indexed=label.match(/^Scelta\s+(\d+)\s*[·:]/i);
  if(indexed&&e.choices?.[Number(indexed[1])-1])return e.choices[Number(indexed[1])-1].id;
  if(e.id==='primo-patto'&&/Scelta condizionata|Tutela di una specie venerata/i.test(label))return 'tutela_locale';
  if(e.id==='primo-patto'&&/Nessun nuovo obbligo/i.test(label))return 'autonomia';
  // Nessun abbinamento casuale: nei vecchi estratti l'ordine del testo
  // non coincide necessariamente con l'ordine delle decisioni.
  return '';
 }
 function nativeTitle(row,i){
  if(String(row.editorTitle||'').trim())return row.editorTitle.trim();
  const current=String(row.label||'').trim();
  if(current&&!/^Testo integrale\s*\/\s*variante\s*\d+$/i.test(current))return current;
  const first=String(row.text||'').replace(/\s+/g,' ').trim().replace(/^\d{4}\s+/, '');
  return (first.length>84?first.slice(0,81).replace(/\s+\S*$/,'')+'…':first)||'Frammento senza contenuto';
 }
 function nativeRoleLabel(row,e,i){
  const role=nativeGuessRole(e,row,i),title=nativeTitle(row,i);
  // Classificazione editoriale delle conseguenze; il gioco usa slot ID stabili.
  if(role==='outcome'&&!/^Conseguenza\s*·/i.test(title))return 'Conseguenza · '+title;
  if(role!=='outcome'&&/^Conseguenza\s*·/i.test(title))return 'Testo · '+title;
  return title;
 }
 function nativeRuntimeNote(e,row,i){
  if(e.id==='primo-patto'&&i>=0&&i<=15)return 'Modello ricostruito dal motore v1.58; compatibilità provata sulla v1.59 per i testi rappresentativi.';
  return 'Fonte '+(e.runtimeSourceVersion||'1.57')+': estratto storico non collegato mediante ID. Modificalo solo a fini documentali.';
 }

 /* v3.0: ogni modifica esportabile ha un indirizzo stabile, distinto dalle
  trascrizioni legacy v1.57. '{{originale}}' incorpora il testo vivo del gioco,
  mantenendo numeri, località e conoscenze dipendenti dalla partita. */
 function stableValue(e,slot,def='{{originale}}'){
  if(e.id==='primo-patto'){
   const scene={'scene-scarcity':0,'scene-hunting':1,'scene-default':2};
   const desc={'scorte_comuni':4,'sostegno_giovani':5,'sostegno_adulti':6,'sostegno_fragili':7,'tutela_locale':8,'autonomia':9};
   const outcome={'scorte_comuni':10,'sostegno_giovani':11,'sostegno_adulti':12,'sostegno_fragili':13,'tutela_locale':14,'autonomia':15};
   let n=slot in scene?scene[slot]:null;
   const m=/^choice\/([^/]+)\/(description|outcome)$/.exec(slot);
   if(m)n=(m[2]==='description'?desc:outcome)[m[1]]??null;
   if(n!=null)return e.completeNarratives?.[n]?.text??def;
  }
  return e.nativeSlotTexts?.[slot]??def;
 }
 function setStableValue(e,slot,value){
  if(e.id==='primo-patto'){
   const scene={'scene-scarcity':0,'scene-hunting':1,'scene-default':2};
   const desc={'scorte_comuni':4,'sostegno_giovani':5,'sostegno_adulti':6,'sostegno_fragili':7,'tutela_locale':8,'autonomia':9};
   const outcome={'scorte_comuni':10,'sostegno_giovani':11,'sostegno_adulti':12,'sostegno_fragili':13,'tutela_locale':14,'autonomia':15};
   let n=slot in scene?scene[slot]:null;
   const m=/^choice\/([^/]+)\/(description|outcome)$/.exec(slot);
   if(m)n=(m[2]==='description'?desc:outcome)[m[1]]??null;
   if(n!=null&&e.completeNarratives?.[n]){e.completeNarratives[n].text=value;persist();return;}
  }
  if(!e.nativeSlotTexts||typeof e.nativeSlotTexts!=='object')e.nativeSlotTexts={};
  e.nativeSlotTexts[slot]=value;persist();
 }
 function stableEditorField(box,e,slot,title,editable,desc='',def='{{originale}}'){
  const outer=make('div','atlas-stable-field');box.append(outer);
  const line=s(outer,'div','atlas-stable-caption',title);
  s(outer,'p','atlas-stable-id','ID stabile: '+e.id+'/'+slot);
  if(desc)s(outer,'p','atlas-native-context',desc);
  const v=stableValue(e,slot,def);
  const changed=v!==def;
  if(editable){outer.append(field('Testo importabile nel gioco',v,val=>{setStableValue(e,slot,val);line.classList.toggle('atlas-stable-edited',val!==def)},'textarea'));}
  else s(outer,'div','atlas-native-current',v);
  if(changed)line.classList.add('atlas-stable-edited');
  return outer;
 }
 // Riscontro statico degli estratti nel file ufficiale v1.61: E=esatto, P=prefisso, N=non riscontrato.
 // Non certifica l'esecuzione del testo in partita. Vedi AUDIT_335_ESTRATTI_v1_61_v3_2.json.
 const NATIVE_SOURCE_AUDIT={"tutorial-lavoro":["N","N","N","N","N","N","N"],"memoria-scorte":["P","P","P","E","E","E","E","E","E","E","E","N","E"],"prima-voce":["E","N","E","E","E","N","N"],"oltre-visibile":["P","P","P","P","P","P","P","P","P","P","E","E","E","E","N","E","E","N","E","E","E","E","N","E","N","N","N","N","N","E","E"],"primo-patto":["E","E","E","N","E","E","E","E","E","E","E","E","E","E","E","E"],"primo-boccone":["E","N","E","E","E","N","E","E","E","E","N","N","N"],"uno-molti":["E","E","E","E","E","E","E","E","E","E","E","N","E","E","E","E","E","E","N","P","E","E","P","P","P","N","E","E","E","E","E","E","E","E","N","E","E","P","N","N"],"confini":["E","E","E","N","E","N","N","N","N","N","E","N","P","E","E","E","E","E","N","E","E","E","E","E","E","E","E","E","E","E","E","N","N"],"via-forza":["E","E","E","E","E","E","E","E","E","E","N","E","N","N","P","E","P","P","P","P","P","P","N","E","E","E","E","E","N","E","E","E","E","P"],"peso-scelta":["P","E","E","N"],"peso-riforma":["E","E","E","E","E","E","P","E","E","E","N","E","P","N","E","P","E","P","N","E","E","E","E","N"],"predatore-campo":["N"],"predatore-caccia":["P"],"predatore-raccolta":["P"],"campo-abbandonato":["E","E","E","E","E","P","E","E","P","P"],"criteri-guide":["N","N","N","N"],"sped-sentiero":["E","E","E","E","E","E","E","E"],"sped-acqua":["E","E","E","E","E","E","E","E"],"sped-orientamento":["E","E","E","E","E","E","E","E"],"sped-fauna":["E","E","E","E","E","E","E","E"],"sped-isolamento":["E","E","E","E","E","E","E","E"],"condizioni-avverse":["E"],"tracce-nel-territorio":["E"],"materiali-superficiali-osservati":["E"],"resoconto-spedizione":["N"],"un-animale-nei-dintorni":["E","E","E","N","N","P"],"fame-cibo-disponibile-ma-protetto":["N"],"la-fame-si-avvicina":["E"],"il-cambio-di-stagione":["E"],"la-vita-segue-il-suo-corso":["P"],"situazioni-correnti-v1-41":["E","N","N","E","E","E","E","E","E","N","N","N","N","N","N","N","P","N","N","P","P","N"],"avvicinarsi-dell-inverno-v1-42":["E","N","E","E","E","N","N","P","N"],"arrivi-ritorni-trasferimenti":["N"],"origine-esploratori":["N"],"origine-mandrie":["N"],"origine-nuove-terre":["N"],"origine-oltre-orizzonte":["N"],"prede-non-trovate":["N"],"prede-tornate":["N"],"rimedi-insufficienti":["N"],"spedizione-richiede-attenzione":["N"],"morale-fragile":["N"],"prelievo-scorte-spedizione":["N"]};
 function nativeSourceAudit(e,i){
  const v=NATIVE_SOURCE_AUDIT[e.id]?.[i]||'N';
  if(v==='E')return 'Riscontro nel codice del gioco v1.61: testo identico. Non è una verifica di visualizzazione.';
  if(v==='P')return 'Riscontro parziale nel codice v1.61: inizio trovato, testo complessivo diverso. Da controllare.';
  return 'Nessuna corrispondenza testuale diretta nel codice v1.61. Potrebbe essere dinamico o storico: da controllare.';
 }
 function renderNativeTextEditor(box,e,row,i,editable){
  const role=nativeGuessRole(e,row,i),item=make('details','atlas-narrative-entry atlas-native-slot');
  const old=narrativeOriginal(e,i),changed=old&&old!==row.text;
  const suspicious=nativeSuspect(old||row.text);
  item.open=editable&&(changed||i===0&&role!=='review');
  if(changed)item.classList.add('atlas-native-changed');
  if(suspicious)item.classList.add('atlas-native-suspect');
  const summ=make('summary','atlas-native-summary');
  const label=make('span','atlas-native-caption',nativeTitle(row,i));
  const invalid=changed&&nativeTokenProblem(old,row.text);
  const state=make('span','atlas-native-tag '+(suspicious||invalid?'danger':changed?'edited':'neutral'),invalid?'Segnaposto incompatibile':suspicious?'Estratto tecnico':changed?'Modificato':({'collegato':'TESTO COLLEGATO · riferimento','dinamico':'TESTO DINAMICO','storico':'TESTO STORICO','superato':'TESTO SUPERATO','mancante':'COLLEGAMENTO MANCANTE'}[row.editorAuditCategory]||'Da verificare'));
  summ.append(label,state);item.append(summ);
  const inner=make('div','atlas-native-body');item.append(inner);
  const choiceId=nativeGuessChoice(e,row,i),chosen=(e.choices||[]).find(c=>c.id===choiceId);
  if(chosen)s(inner,'p','atlas-native-context','Scelta di riferimento nel motore: '+chosen.label+' · '+choiceId+' (associazione documentale, non esportazione autonoma).');
   if(row.editorRuntimeSlot)s(inner,'p','atlas-native-context','Campo ID stabile pertinente: '+row.editorRuntimeSlot+' (modificabile SOLO nel campo editoriale collegato separato).');
   if(e.id==='primo-patto'&&i<=2)s(inner,'p','atlas-native-context','Ramo nativo con ancoraggio from: modifica la scena tramite il campo stabile dedicato, non come codice.');
   if(row.editorArchiveStatus)s(inner,'p','atlas-native-context','Classificazione di audit: '+row.editorArchiveStatus);
  if(row.editorCondition)s(inner,'p','atlas-native-context','Contesto indicato: '+row.editorCondition);
  else if(row.origin)s(inner,'p','atlas-native-context',row.origin);
  const status=make('div','atlas-native-footnote',nativeRuntimeNote(e,row,i));inner.append(status);
  s(inner,'p','atlas-native-context',nativeSourceAudit(e,i));
  if(suspicious)s(inner,'div','atlas-native-warning','⚠ Il testo originale contiene possibili resti di codice o segnaposto incompleti. È conservato per revisione, ma il gioco potrebbe non riconoscerlo. Modificare solo il testo di destinazione non ripara l’ancora originale.');
  if(invalid)s(inner,'div','atlas-native-warning','⚠ '+invalid+' Il JSON di gioco non includerà questa modifica finché non viene corretta.');
  const placeholders=[...String(old||row.text||'').matchAll(/\$\{[^{}]*\}/g)].map(m=>m[0]);
  if(placeholders.length)s(inner,'p','atlas-native-tokens','Segnaposto dinamici: '+placeholders.length+' · Mantienili identici e nello stesso ordine.');
  if(editable){
   inner.append(field('Titolo descrittivo (solo editor)',row.editorTitle||nativeTitle(row,i),v=>{row.editorTitle=v;persist()}));
   inner.append(field('Sezione narrativa',role,v=>{row.editorRole=v;rerender()},'select',NATIVE_ROLE_OPTIONS));
   if(role==='choice'||role==='outcome'){
    const opts=[['','Nessun collegamento certo'],...(e.choices||[]).map(c=>[c.id,c.label])];
    inner.append(field('Scelta associata (solo documentazione)',choiceId,v=>{row.editorChoiceId=v;persist()},'select',opts));
   }
   inner.append(field('Quando compare / contesto (solo documentazione)',row.editorCondition||'',v=>{row.editorCondition=v;persist()},'textarea'));
   inner.append(field('Trascrizione storica (documentazione; non garantita)',row.text||'',v=>{
     const before=narrativeOriginal(e,i);
     row.text=v;persist();
     state.textContent=before&&v!==before?(nativeTokenProblem(before,v)?'Segnaposto incompatibile':'Modificato'):suspicious?'Estratto da ripulire':e.id==='primo-patto'?'v1.58':'Da verificare';
     item.classList.toggle('atlas-native-changed',!!before&&v!==before);
    },'textarea'));
   const controls=s(inner,'div','atlas-native-controls');
   controls.append(B('↺ Ripristina testo originale',()=>{if(!confirm('Ripristinare soltanto questo testo?'))return;row.text=narrativeOriginal(e,i);rerender()}));
  }else{
   const pre=make('div','atlas-narrative-text');pre.textContent=row.text||'';inner.append(pre);
  }
  box.append(item);return item;
 }
 // Copertura dichiarativa basata sui punti d'aggancio effettivi di NativeSlots v1.61.
 // I registri da soli non attestano che l'evento si attivi durante una partita.
 const NATIVE_TITLE_KINDS=new Set(['tutorial','social','predator','return','expedition','origin','chronicle','signal']);
 function nativeTitleLinked(e){return !!NATIVE_SLOT_REGISTRY[e.id]&&NATIVE_TITLE_KINDS.has(NATIVE_SLOT_REGISTRY[e.id].kind);}
 // v1.61: tradition-focus elenca candidature DINAMICHE (massimo 15) e NativeSlots.choiceId
 // le associa solo per indice. Gli ID statici dell'Atlante qui NON sono affidabili.
 function nativeChoiceLinked(e){return e.id!=='peso-scelta'&&(NATIVE_SLOT_REGISTRY[e.id]?.choiceIds?.length||0)>0;}
 function nativeReturnChoiceAmbiguous(e,key){return ['sped-sentiero','sped-acqua','sped-orientamento'].includes(e.id)&&NATIVE_SLOT_REGISTRY[e.id]?.choiceIds?.[2]===key;}
 function nativeSlotInventory(e){
   const reg=NATIVE_SLOT_REGISTRY[e.id];if(!reg)return {count:0,descriptors:[]};
   const countChoices=nativeChoiceLinked(e)?reg.choiceIds.length:0,summary=['incipit: 1'];
   if(nativeTitleLinked(e))summary.push('titolo: 1');
   if(countChoices)summary.push('etichette: '+countChoices,'descrizioni: '+countChoices);
   if(reg.outcome)summary.push('esiti: '+countChoices);
   if(e.id==='primo-patto')summary.push('scene alternative: 3');
   if(e.id==='peso-scelta')summary.push('scelte dinamiche: SOLO DOCUMENTAZIONE, nessuna esportazione per posizione');
   else if(!countChoices&&(e.choices||[]).length)summary.push('passaggi catalogati: SOLO DOCUMENTAZIONE, non sono scelte native');
   const count=1+Number(nativeTitleLinked(e))+countChoices*2+(reg.outcome?countChoices:0)+(e.id==='primo-patto'?3:0)-(nativeReturnChoiceAmbiguous(e,reg.choiceIds?.[2])?2:0);
   return {count,descriptors:summary};
 }
 function renderNativeUnified(e,editable){
  const root=$('inspectorContent');root.replaceChildren();root.classList.toggle('editor-mode',editable);root.classList.add('atlas-native-unified');
  const bar=make('div','editor-inspecthead');bar.append(B('⛶ Schermo intero',openFullscreen,'selected'));
  bar.append(editable?B('◁ Leggi',()=>{editing=false;renderInspector(e)}):B('✎ Modifica testi',()=>{editing=true;openFullscreen();renderInspector(e)}));
  bar.append(B('⧉ Duplica evento',duplicate),B('＋ Nuovo evento',newEvent));root.append(bar);
  s(root,'div','eyebrow',(editable?'EDITOR NARRATIVO':'SCHEDA NARRATIVA')+' · EVENTO ORIGINALE · '+e.id);
  s(root,'h2','',e.title);
  const note=make('div','atlas-native-intro');root.append(note);
  s(note,'strong','','Narrativa modificabile · motore protetto');
  s(note,'p','','La struttura corrisponde a quella dei nuovi eventi. Qui, però, soltanto i testi vengono esportati: le condizioni, la disponibilità delle opzioni e gli effetti continuano a dipendere dal codice del gioco. Il gioco v1.61 applica soltanto campi COLLEGATI tramite ID stabili. I vecchi estratti restano documentali e non vengono trasformati automaticamente in campi giocabili.');
  if(e.editorialAudit){
    const detail=make('details','atlas-native-technical');
    s(detail,'summary','','Audit tecnico · v1.61 · limiti e destinazioni');
    const items=[['Attivazione verificata',e.editorialAudit.activation],['Funzioni del motore',e.editorialAudit.fn||e.editorialAudit.engine],['Cosa viene mostrato',e.editorialAudit.rendering],['Limitazioni degli slot',e.editorialAudit.limitation],['Rischi',e.editorialAudit.risk],['Nota',e.editorialAudit.warning]];
    for(const [label,value] of items)if(value)s(detail,'p','atlas-native-context',label+': '+value);
    if(e.editorialAudit.runtimeReference){const ref=make('details','atlas-native-technical');s(ref,'summary','','Testo nativo integrale v1.61 · solo consultazione');s(ref,'p','atlas-native-context',e.editorialAudit.runtimeReferenceSource||'Sorgente diretta del motore');const pre=make('pre');pre.textContent=e.editorialAudit.runtimeReference;ref.append(pre);detail.append(ref);}
    note.append(detail);
   }
   const counts=(e.completeNarratives||[]).reduce((acc,r,i)=>(acc[nativeGuessRole(e,r,i)]++,acc),{intro:0,choice:0,outcome:0,chronicle:0,guide:0,review:0});
  s(note,'p','atlas-native-metrics',`${(e.completeNarratives||[]).length} estratti storici · ${counts.review} ancora da identificare · ${e.choices?.length||0} scelte documentate · base v${e.runtimeSourceVersion||'1.57'}`);
  const auditTags=NATIVE_SOURCE_AUDIT[e.id]||[];
  s(note,'p','atlas-native-context','Confronto statico dei testi storici con il sorgente v1.61: '+auditTags.filter(v=>v==='E').length+' esatti · '+auditTags.filter(v=>v==='P').length+' parziali · '+auditTags.filter(v=>v==='N').length+' non riscontrati. Non prova che siano visualizzati in partita.');
  if(e.id==='primo-patto')s(note,'p','atlas-native-good','✓ Il Primo Patto possiede tre scene con slot distinti e sei ID di scelta sicuri. In partita compaiono CINQUE scelte, oppure SEI quando la tutela di un animale venerato è realmente disponibile.');
  else if(counts.review)s(note,'p','atlas-native-warning','⚠ Questa scheda conserva testi estratti in precedenza. I frammenti da identificare NON sono varianti già collegate e garantite nel gioco.');
  const linked=NATIVE_SLOT_REGISTRY[e.id];if(linked){const coverage=nativeSlotInventory(e);s(note,'p','atlas-native-good','Registro tecnico v1.61: '+linked.kind+' · '+coverage.count+' campi con indirizzo stabile ('+coverage.descriptors.join(' · ')+').');s(note,'p','atlas-native-context','Verifica del codice, NON prova in partita. Le trascrizioni storiche nella sezione 7 non diventano esportabili cambiando il loro ruolo.');
   if(e.id==='peso-scelta')s(note,'p','atlas-native-warning','⚠ Le opzioni di questo evento sono create dinamicamente dal gioco (fino a 15) fra razioni, garanzia comune, precedenza ai cacciatori, consuetudini di lavoro, scorte e tutela venatoria. In v1.61 l’ID viene collegato per posizione: i campi scelta/descrizione/esito di questa scheda sono SOLO DOCUMENTALI e non saranno esportati come patch stabili.');
   else if(!nativeChoiceLinked(e)&&(e.choices||[]).length)s(note,'p','atlas-native-context','La scheda presenta passaggi descrittivi, non scelte tecniche riconosciute dal gioco. Le relative etichette e descrizioni sono catalogate soltanto nell’Atlante.');}else s(note,'p','atlas-native-warning','Questo evento non ha un aggancio nel registro v1.61. I testi storici non possono essere esportati come campi attivi.');
  const identity=section(root,'1 · Identità e presentazione','Identificativo stabile: '+e.id+(e.sourceId?' · Motore: '+e.sourceId:''));identity.classList.add('wide');
  if(editable)identity.append(field(nativeTitleLinked(e)?'Titolo evento (collegato a ID stabile)':'Titolo scheda (solo catalogo Atlante; NON esportato nel gioco)',e.title,v=>{e.title=v;update(e,'title',v,{refreshUI:false})}));
  else s(identity,'p','atlas-native-current',e.title);
  if(linked&&!['social','predator','expedition','return'].includes(linked.kind)){const live=section(root,'3 · Testo collegato al gioco','Questo campo è agganciato al motore mediante ID stabile; {{originale}} mantiene i valori dinamici.');live.classList.add('wide','atlas-complete-texts');stableEditorField(live,e,'intro','Narrazione visualizzata',editable,'Per Origini, Segnalazioni e Cronache il testo cambia secondo il contesto.');}
  s(identity,'p','helper','Categoria: '+(D.categoryNames[e.category]||e.category)+' · Tipo: '+(e.interruption||'cronaca'));
  const triggers=section(root,'2 · Condizioni di attivazione','Descrizione dei requisiti conservata nell’Atlante. Le condizioni effettive sono determinate dal codice del gioco e non vengono modificate dal JSON narrativo.');triggers.classList.add('wide');
  s(triggers,'p','atlas-native-current',e.trigger||'Attivazione gestita dal motore; descrizione non documentata.');
  if((e.migration?.requirements||[]).length){const det=make('details','atlas-native-technical');s(det,'summary','','Vincoli tecnici già noti · '+e.migration.requirements.length);const list=make('ul');for(const x of e.migration.requirements)s(list,'li','',x);det.append(list);triggers.append(det);}
  const intro=section(root,'3 · Incipit e varianti','Il testo importabile ha un ID stabile. Scrivi {{originale}} per conservare le parole e i dati generati dalla partita.');intro.classList.add('wide','atlas-complete-texts');
  if(linked&&['social','predator','expedition','return'].includes(linked.kind)){stableEditorField(intro,e,'intro','Incipit dell’evento · testo visualizzato',editable,'Sostituzione diretta nel momento della visualizzazione. Usa {{originale}} per non perdere i dati dinamici.');
   if(e.id==='primo-patto')for(const [slot,title,index] of [['scene-scarcity','Variante: scarsità ricordata',0],['scene-hunting','Variante: caccia ricordata',1],['scene-default','Variante: nessuna scarsità o caccia prevalente',2]])stableEditorField(intro,e,slot,title,editable,'Il ramo corrispondente è scelto dal motore. Conserva invariati i segnaposto ${…}.',originalEvents.find(x=>x.id===e.id).completeNarratives[index].text);
  }
  const choices=section(root,linked?.choiceIds?.length?'4 · Scelte del giocatore':'4 · Passaggi editoriali (non sono scelte native)','Le scelte e gli effetti reali restano nel motore. I campi con ID stabile sono esportabili nel gioco v1.61; le vecchie trascrizioni restano documentali.');choices.classList.add('wide','atlas-complete-texts');
  const outcomes=section(root,'5 · Conseguenze e memoria','Resoconti successivi alle decisioni e testi di risultato. Non sostituiscono gli effetti meccanici.');outcomes.classList.add('wide','atlas-complete-texts');
  const misc=section(root,'6 · Cronache, avvisi e passaggi guidati','Alcuni eventi non aprono una finestra di decisione, ma registrano avvisi, cronache o guide.');misc.classList.add('wide','atlas-complete-texts');
  const review=section(root,'7 · Testi da identificare','Frammenti storici di origine incerta. Puoi attribuire loro una sezione, ma questo NON rende automaticamente riconoscibile il testo dal gioco.');review.classList.add('wide','atlas-complete-texts','atlas-native-review');
  if(linked?.outcome&&nativeChoiceLinked(e)){for(const c of (e.choices||[]))stableEditorField(outcomes,e,'choice/'+c.id+'/outcome','Conseguenza della scelta: '+c.label,editable,'Modifica il testo del resoconto, non gli effetti. Puoi usare {{originale}}.',e.id==='primo-patto'?(originalEvents.find(x=>x.id===e.id).completeNarratives[{scorte_comuni:10,sostegno_giovani:11,sostegno_adulti:12,sostegno_fragili:13,tutela_locale:14,autonomia:15}[c.id]]?.text||'{{originale}}'):'{{originale}}');}
  const nativeRows=e.completeNarratives||[];
  const indexed=nativeRows.map((r,i)=>({row:r,i,role:nativeGuessRole(e,r,i)}));
  let shownIntro=0,shownChoice=0,shownOutcome=0,shownMisc=0,shownReview=0;
  for(const {row,i,role} of indexed){
   if(e.id==='primo-patto'&&i<=15)continue;
   if(role==='intro'){renderNativeTextEditor(intro,e,row,i,editable);shownIntro++;}
   else if(role==='outcome'){renderNativeTextEditor(outcomes,e,row,i,editable);shownOutcome++;}
   else if(role==='chronicle'||role==='guide'){renderNativeTextEditor(misc,e,row,i,editable);shownMisc++;}
   else if(role==='review'){renderNativeTextEditor(review,e,row,i,editable);shownReview++;}
  }
  if(!shownIntro&&!linked)s(intro,'p','helper','Nessun incipit identificato: potrebbero esserci testi non classificati nella sezione 7.');
  const associated=new Set();
  for(const [i,c] of (e.choices||[]).entries()){
   const card=make('div','editor-choice atlas-native-choice');choices.append(card);
   const h=s(card,'h4','',`Scelta ${i+1} · ${c.label||c.id}`);
   s(card,'p','helper','ID decisione: '+c.id+' · riferimento del motore'+(e.id==='criteri-guide'?' · variante istituzionale '+c.id.split('--')[0]:'')+' (le opzioni attive vengono generate dal gioco)');
   if(editable){card.append(field(nativeChoiceLinked(e)?'Etichetta scelta (collegata quando il gioco riconosce l’ID)':'Etichetta scelta (SOLO DOCUMENTAZIONE: elenco dinamico)',c.label||'',v=>{c.label=v;persist()}));}
   else s(card,'p','atlas-native-current',c.label||'');
   if(linked&&nativeChoiceLinked(e)){stableEditorField(card,e,'choice/'+c.id+'/description','Descrizione mostrata sotto la scelta',editable,'La decisione viene riconosciuta per ID. I dati dinamici sono preservati da {{originale}}.',e.id==='primo-patto'?(originalEvents.find(x=>x.id===e.id).completeNarratives[{scorte_comuni:4,sostegno_giovani:5,sostegno_adulti:6,sostegno_fragili:7,tutela_locale:8,autonomia:9}[c.id]]?.text||'{{originale}}'):'{{originale}}');}
   if(c.effect)s(card,'p','atlas-native-context','Effetto descritto nella scheda (non modificabile dal JSON): '+c.effect);
   const rows=indexed.filter(x=>x.role==='choice'&&nativeGuessChoice(e,x.row,x.i)===c.id);
   if(!rows.length)s(card,'p','helper','Nessuna descrizione del motore collegata con certezza a questa scelta.');
   for(const x of rows){associated.add(x.i);if(e.id!=='primo-patto'){renderNativeTextEditor(card,e,x.row,x.i,editable);shownChoice++;}}
  }
  // Un testo di scelta non collegato è visibile: nessuno viene scartato.
  const detached=indexed.filter(x=>x.role==='choice'&&!associated.has(x.i));
  if(detached.length){s(choices,'h4','atlas-native-detached','Descrizioni di scelta non ancora associate');for(const x of detached){if(e.id!=='primo-patto'){renderNativeTextEditor(choices,e,x.row,x.i,editable);shownChoice++;}}}
  if(!(e.choices||[]).length&&!shownChoice)s(choices,'p','helper','Questo evento non presenta scelte del giocatore.');
  if(!shownOutcome&&!linked?.outcome)s(outcomes,'p','helper','Nessun resoconto narrativo identificato; le conseguenze restano gestite dal motore.');
  if(!shownMisc)misc.hidden=true;
  if(!shownReview)review.hidden=true;
  const advanced=make('details','atlas-native-technical atlas-native-archive');s(advanced,'summary','','Documentazione originale, parametri e sorgente del gioco');root.append(advanced);
  s(advanced,'p','helper','Questa è una documentazione delle regole originarie, non un modulo per modificarle. I campi di progetto eventualmente presenti nell’Atlante precedente rimangono nel JSON del progetto.');
  for(const [head,body] of [['Contesto e progettazione',e.intro],['Varianti documentate',e.variants],['Meccaniche descritte',e.mechanics],['Flusso',e.flow],['Note',e.designNotes]])if(body){s(advanced,'h4','',head);s(advanced,'p','atlas-native-current',body);}
  if(e.runtimeSource){const d=make('details','atlas-narrative-source');s(d,'summary','','Codice sorgente storico · v'+(e.runtimeSourceVersion||'1.57'));const pre=make('pre');pre.textContent=e.runtimeSource;d.append(pre);advanced.append(d);}
  if(editable){const foot=s(root,'div','editor-inspecthead');foot.append(B('✓ Salva nel browser',()=>{persist();notify('Testi e metadati narrativi salvati. Usa «Testi collegati al gioco» per esportare le differenze.')}),B('↓ Esporta testi modificati',exportNativeTexts),B('◁ Torna alla lettura',()=>{editing=false;renderInspector(e)}));}
 }

 function renderIntegralNarratives(root,e,editable){
  const block=section(root,'Testi integrali e varianti · v'+(e.runtimeSourceVersion||'1.57'),'I modelli riportano parola per parola i testi disponibili nel sorgente, con ${…} per i dati della partita. Nessuna variante dinamica è stata inventata. Le modifiche narrative possono essere esportate con «Testi collegati al gioco» e applicate dal gioco v1.60, quando corrispondono ai testi realmente visualizzati. Le condizioni e le conseguenze meccaniche non vengono alterate.');
  block.classList.add('wide','atlas-complete-texts');
  const rows=Array.isArray(e.completeNarratives)?e.completeNarratives:[];
  if(!rows.length)s(block,'p','helper','Non risultano modelli di testo estratti da questo evento.');
  for(let i=0;i<rows.length;i++){
   const row=rows[i],item=make('details','atlas-narrative-entry');item.open=(i===0);
   s(item,'summary','',row.label||('Testo '+(i+1)));
   if(editable){item.append(field('Nome della variante',row.label||'',v=>{row.label=v;persist()}));item.append(field('Testo completo / modello dinamico',row.text||'',v=>{row.text=v;persist()},'textarea'));}
   else {const pre=make('div','atlas-narrative-text');pre.textContent=row.text||'';item.append(pre);}
   if(row.origin)s(item,'p','helper',row.origin);
   block.append(item);
  }
  if(editable){block.append(B('＋ Nuova variante documentale',()=>{(e.completeNarratives||(e.completeNarratives=[])).push({label:'Nuova variante',text:'',origin:'modifica editoriale'});rerender()}));}
  if(e.runtimeSource){const d=make('details','atlas-narrative-source');s(d,'summary','','Sorgente originale v'+(e.runtimeSourceVersion||'1.57')+' · testi, scelte e condizioni letterali');s(d,'p','helper','Questa è una trascrizione documentale del codice del gioco, compresi rami condizionali. Non è codice eseguito dall’Atlante.');const code=make('pre');code.textContent=e.runtimeSource;d.append(code);block.append(d);}
  return block;
 }
 function renderEditor(e){const root=$('inspectorContent');root.classList.add('editor-mode');root.replaceChildren();
  const bar=make('div','editor-inspecthead');bar.append(B('⛶ Schermo intero',openFullscreen),B('◁ Leggi',()=>{editing=false;renderInspector(e)}),B('⧉ Duplica',duplicate),B('✕ Elimina',removeEvent));root.append(bar);
   s(root,'div','eyebrow','EDITOR EVENTO · '+e.id);s(root,'h2','',e.title);addEventGuide(root,e,true);if(e.pendingReview){const note=make('div','migration-summary');s(note,'strong','','Copia da evento nativo · In attesa di verifica');s(note,'p','','Questa copia NON sarà importata come un nuovo evento finché non l’avrai rivista. Controlla che condizioni e azioni non replichino il vecchio evento.');note.append(B('✓ Ho verificato · abilita nuova attivazione',()=>{if(!confirm('Hai verificato condizioni, unicità ed effetti? Abilitando questa COPIA come evento nuovo potrà attivarsi in aggiunta agli eventi originali.'))return;e.pendingReview=false;persist();renderEditor(e)}));root.append(note)}if(e.legacyRuntime){const panel=make('div','migration-summary');s(panel,'strong','','Scheda già convertita in campi editor · Protetta contro duplicazioni');s(panel,'p','','Questo evento continua a essere gestito dal motore di Mio Civ. I testi in «Testi integrali e varianti» sono esportabili separatamente per il gioco v1.60; trigger, scelte ed effetti strutturati restano solo documentali. Le vecchie trascrizioni non sempre corrispondono al testo effettivamente mostrato.');if(e.migration?.requirements?.length){s(panel,'p','','Funzioni da completare:');const ul=make('ul');e.migration.requirements.forEach(msg=>s(ul,'li','',msg));panel.append(ul)}root.append(panel)}
  readinessBox(root,e,true);
  const base=section(root,'1 · Identità e presentazione','Gli ID esistenti rimangono stabili per conservare i collegamenti. La scelta fra informativo e decisione definisce l’interruzione desiderata, non modifica ancora il motore.');
  base.classList.add('wide','editor-identity');base.append(field('Titolo',e.title,v=>{update(e,'title',v,{refreshUI:true})}));
  base.append(field('Identificatore tecnico stabile (ID)',e.id,v=>renameId(e,v)));
  base.append(field('Identificatore del motore originale — solo lettura',e.sourceId||'Non disponibile / evento nuovo',()=>{}));
  const st=make('div','field-split');st.append(field('Categoria',e.category,v=>{update(e,'category',v);rerender()},'select',Object.entries(D.categoryNames)),field('Stato',e.status,v=>{update(e,'status',v);renderInspector(e)},'select',statusControl()));base.append(st);
  base.append(field('Tipologia / classificazione',e.kind,v=>update(e,'kind',v)));
  const tm=make('div','field-split');tm.append(field('Alba indicativa (vuoto = condizionale)',e.day??'',v=>{update(e,'day',v===''?null:Math.max(1,Math.floor(Number(v)||1)))},'number'),field('Presentazione',e.interruption||'cronaca',v=>update(e,'interruption',v),'select',[['cronaca','Cronaca · non interrompere'],['avviso','Avviso · non interrompere'],['decisione','Decisione · fermare il tempo']]));base.append(tm);
  base.append(field('Condizione in linguaggio naturale',e.trigger,v=>update(e,'trigger',v),'textarea'));
  const mechSection=section(root,'Meccaniche interessate','Spunta i sistemi coinvolti per documentare le dipendenze e calcolare l’impatto delle modifiche. Non sostituisce trigger né azioni tecniche.');mechSection.classList.add('wide');
  renderMechanicEventPicker(mechSection,e);
  base.append(field('Meccaniche / conseguenze narrative',e.mechanics||'',v=>update(e,'mechanics',v),'textarea'));
  base.append(field('Ritmo e interruzioni',e.flow||'',v=>update(e,'flow',v),'textarea'));
  base.append(field('Note di progettazione',e.designNotes||'',v=>update(e,'designNotes',v),'textarea'));
  const pos=section(root,'Collocazione nella mappa','Posizione puramente grafica; non stabilisce requisiti né sequenze storiche.');const xy=make('div','field-split');xy.append(field('X',e.position?.[0]??0,v=>{e.position[0]=Math.round(Number(v)||0);persist();renderGraph()},'number'),field('Y',e.position?.[1]??0,v=>{e.position[1]=Math.round(Number(v)||0);persist();renderGraph()},'number'));pos.append(xy);
  const repetition=section(root,'Ricorrenza e controllo anti-ripetizione','Una sola volta significa che non torna; con intervallo torna solo dopo il numero minimo di albe; «quando torna la condizione» richiede che sia prima cessata e poi ridiventata vera.');
  repetition.append(field('Ripetibilità',e.repeatMode||'once',v=>{e.repeatMode=v;persist()},'select',[['once','Una sola volta per civiltà'],['cooldown','Ripetibile con intervallo minimo'],['continuous','Ripetibile quando torna a verificarsi la condizione']]));
  repetition.append(field('Intervallo minimo fra occorrenze (albe)',e.cooldownDays??0,v=>{e.cooldownDays=Math.max(0,Math.floor(Number(v)||0));persist()},'number'));
  const trig=section(root,'2 · Condizioni di attivazione','Sono controllate PRIMA di mostrare l’evento. Scegli un parametro, un confronto e un valore: es. Popolazione · Almeno · 40. L’alba indicativa si verifica sempre separatamente.');
  trig.append(field('Logica delle condizioni',e.conditionLogic||'all',v=>{e.conditionLogic=v;persist()},'select',[['all','TUTTE le condizioni (AND)'],['any','ALMENO UNA condizione (OR)']]));
  addRuleEditor(trig,e.conditions,()=>rerender());trig.append(B('＋ Aggiungi condizione',()=>{e.conditions.push({param:'tempo.alba',op:'gte',value:1,scopeRef:'evento'});rerender()}));
  const narrativeIntro=section(root,'3 · Incipit e varianti','Questi testi sono mostrati dall’adattatore per gli eventi nuovi; le varianti condizionali libere sono per ora soltanto documentali.');narrativeIntro.classList.add('wide');narrativeIntro.append(field('Incipit narrativo / varianti',e.intro,v=>update(e,'intro',v),'textarea'),field('Varianti già previste',e.variants||'',v=>update(e,'variants',v),'textarea'));
  const choices=section(root,'4 · Scelte e conseguenze','Ogni opzione ha un testo, eventuali REQUISITI per renderla visibile e AZIONI TECNICHE da applicare quando viene scelta. Il semplice testo delle conseguenze non modifica la simulazione.');
  choices.classList.add('wide');for(const c of e.choices||[]){let card=make('div','editor-choice');choices.append(card);
    const head=make('div','editor-row');head.append(s(make('div'), 'strong', '', 'Scelta '+(e.choices.indexOf(c)+1)),B('✕ Rimuovi',()=>{if(confirm('Rimuovere questa scelta?')){e.choices.splice(e.choices.indexOf(c),1);rerender()}},'remove'));card.append(head);
    card.append(field('Testo della scelta',c.label,v=>{c.label=v;persist()}));
    card.append(field('Conseguenze leggibili in gioco',c.effect,v=>{c.effect=v;persist()},'textarea'));
    s(card,'div','miniheading','Requisiti della scelta · se assenti, la scelta è sempre disponibile quando compare l’evento');
    addRuleEditor(card,c.conditions,()=>rerender());card.append(B('＋ Condizione per la scelta',()=>{c.conditions.push({param:'regione.abitanti',op:'gt',value:0,scopeRef:'evento'});rerender()}));
    s(card,'div','miniheading','Azioni tecniche · eseguite SOLO quando il giocatore sceglie questa opzione');
    addActionEditor(card,c.actions,()=>rerender());card.append(B('＋ Aggiungi effetto strutturato',()=>{c.actions.push({type:'ricorda',args:{tipo:'evento',testo:''}});rerender()}));
  }
  choices.append(B('＋ Nuova scelta',()=>{e.choices.push({id:'choice-'+(e.choices.length+1),label:'Nuova scelta',effect:'',conditions:[],actions:[]});rerender()}));
  const links=section(root,'Collegamenti agli altri eventi','Questa sezione costruisce la MAPPA VISIVA. Per impedire che un evento si attivi prima di un altro, aggiungi una vera condizione sul completamento dell’evento precedente.');
  links.classList.add('wide');for(const [index,l] of D.links.entries())if(l.source===e.id||l.target===e.id){const card=make('div','editor-rule');const isOut=l.source===e.id;const target=byId.get(isOut?l.target:l.source);s(card,'p','helper',(isOut?'→ ':'← ')+(target?.title||'Riferimento mancante')+' · '+l.type);card.append(field('Significato',l.description,v=>{l.description=v;recompute();persist()},'textarea'));card.append(B('✕ Rimuovi collegamento',()=>{D.links.splice(index,1);rerender()},'remove'));links.append(card)}
  const to=make('select');const available=D.events.filter(x=>x.id!==e.id).map(x=>[x.id,x.title]);for(const [v,t] of available){let o=make('option','',t);o.value=v;to.append(o)}
  const ty=make('select');for(const [v,t] of [['necessario','Prerequisito'],['condizionale','Condizione'],['influenza','Influenza'],['memoria','Memoria'],['risultato','Risultato']]){let o=make('option','',t);o.value=v;ty.append(o)}
  const add=make('div','editor-row');to.style.flex='1';ty.style.flex='1';add.append(to,ty);links.append(add);
  const dsc=make('textarea');dsc.rows=2;dsc.placeholder='Spiega cosa rappresenta questo collegamento';links.append(dsc);
  links.append(B('＋ Collega questo evento →',()=>{if(!to.value||D.links.some(x=>x.source===e.id&&x.target===to.value&&x.type===ty.value)){notify('Collegamento già presente oppure destinazione mancante.',true);return;}D.links.push({source:e.id,target:to.value,type:ty.value,description:dsc.value.trim()||'Relazione da precisare'});rerender()}));
  // Identità → condizioni → narrazione → scelte anche per gli eventi nuovi.
  root.insertBefore(trig,mechSection);root.insertBefore(narrativeIntro,mechSection);root.insertBefore(choices,mechSection);
  const footer=make('div','editor-inspecthead');footer.append(B('✓ Salva nel browser',()=>{persist();notify('Progetto salvato localmente. Usa «Progetto JSON» per creare una copia trasferibile.');}),B('◁ Torna alla lettura',()=>{editing=false;renderInspector(e)}));root.append(footer);
 }
 const optionModes=p=>p.type==='boolean'?[['eq','È vero'],['ne','È falso']]:p.type==='set'?[['contains','Contiene'],['not_contains','Non contiene']]:p.type==='enum'?[['eq','È uguale a'],['ne','È diverso da']]:[['eq','Uguale a'],['ne','Diverso da'],['gt','Maggiore di'],['gte','Almeno'],['lt','Minore di'],['lte','Al massimo']];
 const coerce=(p,v)=>p?.type==='number'?Number(v):p?.type==='boolean'?v==='true':v;
 function addRuleEditor(box,array,onChange){
   for(const item of array){const p=params.get(item.param)||D.parameters[0];const d=make('div','editor-rule');box.append(d);
    {const line=s(d,'div','atlas-rule-legend');line.innerHTML='<strong>Parametro</strong> = dato del gioco · <strong>Confronto</strong> = operatore · <strong>Valore</strong> = soglia da confrontare.';}

   const chooser=make('select');const groups={};for(const x of D.parameters){(groups[x.group]??=[]).push(x)}for(const [grp,arr] of Object.entries(groups)){const o=make('optgroup');o.label=grp;for(const q of arr){const el=make('option','',q.label+(q.availability==='futuro'?' [FUTURO]':''));el.value=q.id;o.append(el)}chooser.append(o)}chooser.value=p.id;chooser.onchange=()=>{item.param=chooser.value;const pp=params.get(item.param);item.op=optionModes(pp)[0][0];item.value=pp.type==='boolean'?true:pp.type==='number'?0:'';onChange()};d.append(chooser);
   const mid=make('div','field-split');const op=make('select');for(const [k,text] of optionModes(p)){const el=make('option','',text);el.value=k;op.append(el)}op.value=item.op||'eq';op.onchange=()=>{item.op=op.value;persist()};mid.append(op);
   let val;
   if(p.type==='enum'||p.type==='boolean'){
    val=make('select');const opts=p.type==='boolean'?['true','false']:(p.options||[]);for(const x of opts){const el=make('option','',x);el.value=x;val.append(el)}val.value=String(item.value);if(!opts.includes(String(item.value))){item.value=p.type==='boolean'?true:opts[0];val.value=String(item.value)}
   }else {val=make('input');val.type=p.type==='number'?'number':'text';val.value=item.value??'';val.placeholder='Valore da confrontare';}
   val.onchange=()=>{item.value=coerce(p,val.value);persist()};mid.append(val);d.append(mid);
   if(p.path.includes('speciesName')||p.path.includes('eventId')){const key=p.path.includes('speciesName')?'Nome specie (identificatore esatto)':'ID evento già completato';d.append(field(key,item.contextKey||'',v=>{item.contextKey=v;persist()}));}
   if(['regione','contestuale','spedizione','derivato'].includes(p.scope)){const sr=make('select');for(const [k,v] of [['evento','Regione/spedizione coinvolta'],['campo_principale','Campo abitato principale'],['origine_spedizione','Campo di partenza della spedizione']]){const el=make('option','',v);el.value=k;sr.append(el)}sr.value=item.scopeRef||'evento';sr.onchange=()=>{item.scopeRef=sr.value;persist()};d.append(sr)}
   s(d,'small','editor-rule-note',pStatus(p)+' · '+p.type+' · '+p.scope+' · '+(p.knowledge==='solo-tecnica'?'DATO NON CONOSCIUTO DAL POPOLO':'conoscenza: '+p.knowledge));
   s(d,'code','',p.path);if(p.description)s(d,'p','helper',p.description);
    const note=make('div','atlas-rule-status');const opWord={eq:'uguale a',ne:'diverso da',gt:'maggiore di',gte:'almeno',lt:'minore di',lte:'al massimo',contains:'contiene',not_contains:'non contiene'};
    const updateNote=()=>{const current=params.get(item.param)||p;note.textContent='In pratica: «'+current.label+'» '+(opWord[item.op]||item.op)+' '+String(item.value)+'. '+(current.availability==='futuro'?'Parametro futuro: NON attivabile nella v1.43.':'Se il motore conosce questo parametro e il confronto è vero, questa condizione è soddisfatta.')};updateNote();d.append(note);
    const explanation=make('details','atlas-rule-mini');s(explanation,'summary','','Come leggere questa condizione?');s(explanation,'p','','Un parametro può essere generale (intera civiltà) o regionale (riguarda il campo interessato). Per i dati regionali devi indicare il contesto corretto. Quando un ID di specie o un evento completato è richiesto, compilalo con l’identificatore esatto. I dati «solo tecnici» possono pilotare regole ma non devono essere narrati come conoscenze degli abitanti.');d.append(explanation);
    op.addEventListener('change',updateNote);val.addEventListener('change',updateNote);
   d.append(B('✕ Elimina condizione',()=>{array.splice(array.indexOf(item),1);onChange()},'remove'));
  }
 }
 function addActionEditor(box,array,onChange){for(const item of array){const def=actionDefs.get(item.type)||D.actionCatalog[0];const div=make('div','editor-rule');box.append(div);
  const select=make('select');const grouped={};for(const a of D.actionCatalog)(grouped[a.group]??=[]).push(a);for(const [grp,arr] of Object.entries(grouped)){const opt=make('optgroup');opt.label=grp;for(const a of arr){const o=make('option','',a.label+(a.availability==='futuro'?' [FUTURO]':''));o.value=a.id;opt.append(o)}select.append(opt)}select.value=def.id;select.onchange=()=>{item.type=select.value;item.args={};for(const [k,t,v] of actionDefs.get(item.type).fields)item.args[k]=t==='number'?Number(v):t==='enum'?v.split('|')[0]:v;onChange()};div.append(select);
   s(div,'p','helper',def.description);s(div,'code','',def.hook);s(div,'small','editor-rule-note','Integrazione catalogo: '+def.availability+'. I punti API richiedono un adattatore per il JSON.');
   const badge=make('div','atlas-action-flag'+(supportedEffectsV143.has(item.type)?'':' needs-work'));
   const drawBadge=()=>{const ok=supportedEffectsV143.has(item.type);badge.className='atlas-action-flag'+(ok?'':' needs-work');badge.textContent=ok?'✓ Tipo d’azione riconosciuto dalla v1.43. Devono comunque essere validi trigger, contesto e argomenti.':'⚠ Questo tipo d’azione NON viene eseguito dall’adattatore v1.43: è documentazione da integrare nel motore.'};drawBadge();div.append(badge);
   select.addEventListener('change',drawBadge);
  if(!item.args)item.args={};for(const [k,t,d] of def.fields){const v=item.args[k]??(t==='enum'?d.split('|')[0]:d);item.args[k]=v;div.append(field(k,v,u=>{item.args[k]=t==='number'?Number(u):u;persist()},t==='enum'?'select':t==='number'?'number':'text',t==='enum'?optarr(d.split('|')):null));}
  div.append(B('✕ Elimina effetto',()=>{array.splice(array.indexOf(item),1);onChange()},'remove'));
 }}
 function renderParams(){const box=$('parametersContent');box.replaceChildren();const items=D.parameters.filter(p=>(!catalogGroup||p.group===catalogGroup)&&(!catalogAvailability||p.availability===catalogAvailability)&&(!catalogQuery||[p.label,p.path,p.description,p.id,p.group].join(' ').toLowerCase().includes(catalogQuery)));
  $('paramStats').textContent=`${items.length} / ${D.parameters.length} parametri · ${D.parameters.filter(x=>x.availability==='attuale').length} attuali · ${D.parameters.filter(x=>x.availability==='futuro').length} futuri`;
  for(const p of items){const c=make('article','parameter-card');const cap=make('div','param-label');s(cap,'h3','',p.label);c.append(cap);s(c,'div','meta',p.group);const m=make('div');m.append(make('span','tag'+(p.availability==='futuro'?' future':''),pStatus(p)),make('span','tag',p.type),make('span','tag',p.scope));if(p.knowledge==='solo-tecnica')m.append(make('span','tag private','NASCOSTO'));c.append(m);s(c,'code','',p.path);s(c,'p','',p.description||'Percorso disponibile.');s(c,'small','',p.id);box.append(c)}
  const acts=$('actionsContent');acts.replaceChildren();for(const a of D.actionCatalog){if(catalogQuery&&!([a.label,a.group,a.hook,a.description].join(' ').toLowerCase().includes(catalogQuery)))continue;const c=make('article','parameter-card action-card');s(c,'h3','',a.label);s(c,'div','meta',a.group+' · '+a.availability);s(c,'code','',a.hook);s(c,'p','',a.description);s(c,'small','',a.fields.map(f=>f[0]+': '+f[1]).join(' · '));acts.append(c)}
 }
 function validate(){const err=[],warn=[],keys=new Set();for(const e of D.events){if(!e.id||!e.title?.trim())err.push('Evento privo di ID o titolo.');if(keys.has(e.id))err.push('ID duplicato: '+e.id);keys.add(e.id);
  if(!D.categoryNames[e.category])err.push('Categoria sconosciuta: '+e.id);if(e.day!=null&&(!Number.isInteger(Number(e.day))||Number(e.day)<1))err.push('Alba non valida: '+e.id);
  for(const [location,rules] of [['evento',e.conditions||[]],...(e.choices||[]).map((c,i)=>['scelta '+(i+1),c.conditions||[]])])for(const rule of rules){const p=params.get(rule.param);if(!p){err.push('Parametro assente: '+e.id+' / '+rule.param);continue}if(!optionModes(p).some(([a])=>a===rule.op))err.push('Operatore incompatibile: '+e.id+' / '+rule.param);if(p.type==='number'&&!Number.isFinite(Number(rule.value)))err.push('Numero non valido: '+e.id+' / '+rule.param);if((p.path.includes('speciesName')||p.path.includes('eventId'))&&!rule.contextKey?.trim())err.push('Identificatore di contesto mancante: '+e.id+' / '+rule.param);if(p.availability==='futuro')warn.push('Parametro futuro in '+e.id+' ('+location+'): '+p.label);if(p.knowledge==='solo-tecnica')warn.push('Dato nascosto nel trigger «'+e.title+'»: non rivelarlo nel racconto al giocatore.');}
  for(const c of e.choices||[]){if(!c.label?.trim())err.push('Scelta senza testo: '+e.id);for(const a of c.actions||[]){const def=actionDefs.get(a.type);if(!def){err.push('Azione inesistente: '+e.id+' / '+a.type);continue}if(def.availability==='futuro')warn.push('Azione futura in '+e.id+': '+def.label);if(Object.keys(a.args||{}).length<def.fields.length)warn.push('Argomenti mancanti in '+e.id+': '+def.label);}}
  for(const mId of e.mechanismIds||[])if(!D.mechanisms.some(m=>m.id===mId))warn.push('Meccanica di progetto assente: '+e.id+' / '+mId);
  if((e.repeatMode||'once')==='cooldown'&&(!Number.isInteger(Number(e.cooldownDays))||Number(e.cooldownDays)<1))err.push('La ricorrenza richiede un intervallo positivo: '+e.title);if(e.status==='proposta'&&!(e.conditions?.length)&&e.day==null)warn.push('Proposta priva di condizioni codificate o alba indicativa: '+e.title);
  if(e.entryMode==='legacy'&&e.status==='implementato'){}else if(e.entryMode==='structured'&&!e.choices?.some(c=>c.actions?.length)&&e.interruption==='decisione')warn.push('Evento decisionale senza conseguenze tecniche codificate: '+e.title);
 }
 for(const l of D.links)if(!keys.has(l.source)||!keys.has(l.target))err.push('Collegamento pendente '+l.source+' → '+l.target);
 for(const m of D.mechanisms){for(const p of m.parameterIds||[])if(!params.has(p))warn.push('Registro meccaniche: parametro sconosciuto '+m.id+' / '+p);for(const a of m.actionIds||[])if(!actionDefs.has(a))warn.push('Registro meccaniche: azione sconosciuta '+m.id+' / '+a);}
 issues={errors:err,warnings:warn};return issues;
 }
 function validationDialog(){const r=validate();const d=$('inspectorContent');editing=false;d.replaceChildren();s(d,'div','eyebrow','VERIFICA PROGETTO');s(d,'h2','','Convalida');s(d,'p','',`${D.events.length} schede · ${r.errors.length} errori · ${r.warnings.length} avvisi`);
  const box=section(d,'Esito','La convalida controlla struttura e compatibilità del catalogo, NON garantisce che l’evento funzioni nel motore.');for(const t of r.errors)s(box,'p','failure', '✕ '+t);for(const t of r.warnings.slice(0,45))s(box,'p','caution','! '+t);if(r.warnings.length>45)s(box,'p','caution','… '+(r.warnings.length-45)+' altri avvisi.');if(!r.errors.length&&!r.warnings.length)s(box,'p','','Nessuna anomalia strutturale trovata.');
  box.append(B('Esporta progetto JSON',exportProject));notify(r.errors.length?'Convalida: '+r.errors.length+' errori strutturali rilevati.':'Convalida terminata. '+r.warnings.length+' avvisi.',!!r.errors);
 }

 /* v2.8 — esportazione distinta per sostituzioni NARRATIVE native.
  * Il progetto mantiene la fotografia originale: la differenza non genera nuovi eventi,
  * non esegue espressioni JavaScript e non tocca gli effetti delle scelte. */
 function nativeTextEdits(){
  const originals=new Map(originalEvents.filter(e=>e.legacyRuntime).map(e=>[e.id,e]));
  const patches=[],warnings=[];
  const add=(e,kind,index,label,from,to)=>{
   if(typeof from!=='string'||typeof to!=='string'||from===to)return;
   if(!from.trim()||!to.trim()){warnings.push(e.title+' / '+label+': testo vuoto non esportato.');return;}
   if(from.length>24000||to.length>24000){warnings.push(e.title+' / '+label+': testo troppo lungo.');return;}
   if(from.length<12){warnings.push(e.title+' / '+label+': originale troppo breve per una sostituzione sicura.');return;}
   const tokenError=nativeTokenProblem(from,to);if(tokenError){warnings.push(e.title+' / '+label+': '+tokenError+' Modifica non esportata.');return;}
   patches.push({eventId:e.id,sourceId:e.sourceId||'',kind,index,label,from,to});
  };
  for(const e of D.events){
   const base=originals.get(e.id);if(!base||!e.legacyRuntime)continue;
   add(e,'title',-1,'Titolo',base.title,e.title);
   const oldRows=base.completeNarratives||[],newRows=e.completeNarratives||[];
   for(let i=0;i<Math.min(oldRows.length,newRows.length);i++){
    if(oldRows[i].text!==newRows[i].text&&nativeSuspect(oldRows[i].text))warnings.push(e.title+' / '+nativeTitle(newRows[i],i)+': l’estratto originale sembra incompleto. Verifica nel gioco dopo l’importazione.');
    add(e,'narrative',i,nativeRoleLabel(newRows[i],e,i),oldRows[i].text,newRows[i].text);
   }
   for(let i=0;i<Math.min((base.choices||[]).length,(e.choices||[]).length);i++){
    add(e,'choice-label',i,'Etichetta scelta '+(i+1),base.choices[i].label,e.choices[i].label);
   }
  }
  return {schema:'miociv-native-texts/1.0',sourceGameVersion:'1.58',createdBy:'Atlante degli Eventi v3.0',exportedAt:new Date().toISOString(),patches,warnings};
 }

 function stableTextEdits(){
  const patches=[],warnings=[];
  const base=new Map(originalEvents.map(e=>[e.id,e]));
  const add=(id,slot,text,def,from)=>{
   if(typeof text!=='string'||text===def)return;
   if(!text.trim()){warnings.push(id+'/'+slot+': testo vuoto non esportato');return;}
   if(text.length>24000){warnings.push(id+'/'+slot+': testo troppo lungo');return;}
   const p={slotId:id+'/'+slot,text};
   if(from!=null){const t=nativeTokenProblem(from,text);if(t){warnings.push(id+'/'+slot+': '+t);return;}p.from=from;}
   patches.push(p);
  };
  for(const e of D.events){const reg=NATIVE_SLOT_REGISTRY[e.id],orig=base.get(e.id);
   if(!reg||!e.legacyRuntime||!orig)continue;
   if(nativeTitleLinked(e))add(e.id,'title',e.title,orig.title);else if(e.title!==orig.title)warnings.push(e.title+': titolo non collegato in questo sottosistema; modifica archiviata ma non esportata.');
   add(e.id,'intro',stableValue(e,'intro'),'{{originale}}');
   if(e.id==='primo-patto')for(const [slot,n] of [['scene-scarcity',0],['scene-hunting',1],['scene-default',2]]){
    const from=orig.completeNarratives[n].text;
    add(e.id,slot,stableValue(e,slot,from),from,from);
   }
   if(!nativeChoiceLinked(e)){
    const changedChoice=(e.choices||[]).some(c=>{const before=orig.choices?.find(x=>x.id===c.id);return before&&c.label!==before.label;});
    const changedSlot=Object.keys(e.nativeSlotTexts||{}).some(k=>k.startsWith('choice/'));
    if(changedChoice||changedSlot)warnings.push(e.title+(e.id==='peso-scelta'?': scelte generate dinamicamente, modifiche editoriali NON esportate in v1.61 per evitare collegamenti per posizione.':': passaggi editoriali NON collegati a ID di scelta nel motore v1.61; modifiche non esportate.'));
   }
   for(let i=0;nativeChoiceLinked(e)&&i<reg.choiceIds.length;i++){const key=reg.choiceIds[i],origCh=orig.choices?.find(c=>c.id===key),current=e.choices?.find(c=>c.id===key);
    if(!origCh||!current)continue;
    if(nativeReturnChoiceAmbiguous(e,key)){if(current.label!==origCh.label||stableValue(e,'choice/'+key+'/description')!=='{{originale}}')warnings.push(e.id+': terza scelta variabile durante il ritorno, etichetta/descrizione non esportate.');continue;}
    add(e.id,'choice/'+key+'/label',current.label,origCh.label);
    let defaultDesc='{{originale}}',defaultOut='{{originale}}';
    if(e.id==='primo-patto'){
     const di={scorte_comuni:4,sostegno_giovani:5,sostegno_adulti:6,sostegno_fragili:7,tutela_locale:8,autonomia:9}[key];
     const oi={scorte_comuni:10,sostegno_giovani:11,sostegno_adulti:12,sostegno_fragili:13,tutela_locale:14,autonomia:15}[key];
     defaultDesc=orig.completeNarratives?.[di]?.text||defaultDesc;
     defaultOut=orig.completeNarratives?.[oi]?.text||defaultOut;
    }
    add(e.id,'choice/'+key+'/description',stableValue(e,'choice/'+key+'/description',defaultDesc),defaultDesc);
    if(reg.outcome)add(e.id,'choice/'+key+'/outcome',stableValue(e,'choice/'+key+'/outcome',defaultOut),defaultOut);
   }
   // I vecchi estratti restano nel progetto ma non sono dichiarati importabili.
   if(e.id!=='primo-patto'&&(e.completeNarratives||[]).some((r,i)=>r.text!==orig.completeNarratives?.[i]?.text))warnings.push(e.title+': alcune trascrizioni legacy modificate NON sono collegate.');
  }
  return {schema:'miociv-native-slots/2.0',sourceGameVersion:D.gameVersion,createdBy:'Atlante degli Eventi v3.6 candidato',exportedAt:new Date().toISOString(),patches,warnings};
 }
 function exportNativeTexts(){
  const result=stableTextEdits();
  if(!result.patches.length){notify('Nessun testo COLLEGATO modificato. Apri una scheda con ✓ Collegamento per ID e modifica il campo importabile.',true);return;}
  download('MioCiv_Testi_Collegati_v3_6_CANDIDATO.json',result);
  notify('Esportati '+result.patches.length+' testi con ID stabile per il gioco v1.61; '+result.warnings.length+' avvisi sul catalogo storico.');
 }
 function exportProject(){const project={schema:'miociv-atlas/2.0',atlasVersion:D.version,gameVersion:D.gameVersion,engineIntegration:'v1.43-con-supporto-parziale',exportedAt:new Date().toISOString(),nativeTextEdits:nativeTextEdits(),nativeSlotEdits:stableTextEdits(),events:D.events,links:D.links,mechanisms:D.mechanisms,parameters:D.parameters,actionCatalog:D.actionCatalog,categoryNames:D.categoryNames};download('MioCiv_Atlante_Eventi_Progetto_v4_0_ARCHIVIO.json',project);notify('Progetto JSON esportato: include '+D.events.length+' schede, modifiche, collegamenti e registro parametri.');}
 function makePack(events,links){return {schema:'miociv-event-pack/2.0',sourceGameVersion:'1.43',requiresAdapter:true,createdBy:'Atlante degli Eventi v2.5',notes:['Gli eventi devono essere nuovamente validati dal motore v1.43, che è l’autorità finale.','Il gioco sostituisce il pacchetto precedente e AZZERA le sue occorrenze registrate: non reimportare su partite in corso senza un salvataggio di sicurezza. Esportare TUTTI gli eventi esterni da mantenere.','Gli eventi nativi rimangono gestiti dal motore, mai duplicarli.','Le meccaniche future richiedono implementazione nel gioco.'],events:events.map(e=>({id:e.id,sourceId:e.sourceId||null,title:e.title,category:e.category,status:e.status,origin:(e.legacyRuntime||e.pendingReview)?'legacy':e.entryMode,display:{intro:e.intro,variants:e.variants,interruption:e.interruption},trigger:{dayMin:e.day,recurrence:{mode:e.repeatMode||'once',minGapDays:e.cooldownDays||0},logic:e.conditionLogic||'all',conditions:e.conditions||[],narrative:e.trigger},choices:(e.choices||[]).map((c,i)=>({id:c.id||'choice-'+(i+1),label:c.label,description:c.effect,availableWhen:c.conditions||[],actions:c.actions||[]})),design:{mechanics:e.mechanics,mechanismIds:e.mechanismIds||[],migration:e.migration||null,notes:e.designNotes||'',flow:e.flow,editorialStatus:e.editorialStatus||'bozza'}})),links,parameterDefinitions:D.parameters.map(({id,type,scope,availability,knowledge,path})=>({id,type,scope,availability,knowledge,path})),actionDefinitions:D.actionCatalog.map(({id,hook,availability,fields})=>({id,hook,availability,fields}))};}
 function exportIntegration(){const v=validate();if(v.errors.length){notify('Esportazione bloccata: correggi gli errori strutturali.',true);validationDialog();return;}download('MioCiv_Eventi_Pacchetto_Completo_v2_6.json',makePack(D.events,D.links));notify('Pacchetto COMPLETO esportato. Include anche bozze, eventi nativi e azioni future, che il gioco deve escludere. Per giocare usa «Eventi pronti per il gioco».');}
 function exportReady(){const approved=D.events.filter(e=>assessEvent(e).state==='ready');if(!approved.length){notify('Nessun evento ancora pronto e approvato. Apri un evento nuovo, correggi eventuali problemi e imposta «Revisione editoriale» su «Approvato».',true);return;}if(approved.length>150){notify('Il gioco v1.43 accetta al massimo 150 eventi per pacchetto.',true);return;}
  const ids=new Set(approved.map(e=>e.id));const links=D.links.filter(l=>ids.has(l.source)&&ids.has(l.target));download('MioCiv_Eventi_Pronti_v1_43.json',makePack(approved,links));notify(`Esportati ${approved.length} eventi approvati e compatibili con l’adattatore v1.43. ATTENZIONE: importare il file nel gioco SOSTITUISCE il pacchetto esterno e AZZERA il registro delle sue occorrenze. Fai prima una copia della partita; mantieni nell’Atlante anche gli eventi già installati.`);}

 /* v2.1: importazione per sostituzione, aggiunta, aggiornamento; un solo commit dopo l'anteprima. */
 const IMPORT_LIMIT=16000000;
 const importMode=()=>document.querySelector('input[name="atlasImportMode"]:checked')?.value||'merge';
 const closeImport=()=>{if($('atlasImportDialog').open)$('atlasImportDialog').close();};
 function openImport(fromAssistant=false){assistantImport=!!fromAssistant;importDraft=null;$('atlasImportInput').value='';$('importFileName').textContent='Nessun file selezionato';$('importError').hidden=true;$('importConflicts').hidden=true;$('assistantEventPreview').replaceChildren();$('importPreview').textContent='Seleziona un file per vedere anteprima, eventi e possibili conflitti.';$('importDialogConfirm').disabled=true;document.querySelector('input[name="atlasImportMode"][value="merge"]').checked=true;$('atlasImportDialog').showModal();}
 function fromPackEvent(raw,i){const t=raw.trigger||{},d=raw.display||{},r=t.recurrence||{},design=raw.design||{};
  return {id:raw.id,title:raw.title,kind:'EVENTO IMPORTATO DA PACCHETTO',category:raw.category||'cultura',day:t.dayMin??null,period:'condizionale',status:raw.status||'proposta',intro:d.intro||'',trigger:t.narrative||'',mechanics:design.mechanics||'',mechanismIds:clone(design.mechanismIds||[]),variants:d.variants||'',flow:design.flow||'',textNote:'Evento importato da pacchetto di integrazione.',sourceId:raw.sourceId||null,choices:(raw.choices||[]).map((c,j)=>({id:c.id||'choice-'+(j+1),label:c.label||'',effect:c.description||'',conditions:clone(c.availableWhen||[]),actions:clone(c.actions||[])})),conditionLogic:t.logic||'all',conditions:clone(t.conditions||[]),repeatMode:r.mode||'once',cooldownDays:r.minGapDays||0,interruption:d.interruption||'decisione',entryMode:raw.origin||'structured',editorialStatus:design.editorialStatus||'bozza',designNotes:design.notes||'',position:[360+(i%4)*275,1880+Math.floor(i/4)*180],related:[]};
 }
 function prepareImportData(raw){let obj=raw?.project&&Array.isArray(raw.project.events)?raw.project:raw;if(!obj||typeof obj!=='object')throw Error('File JSON non riconosciuto.');if(obj.schema==='miociv-mechanic-registry/1.0'&&Array.isArray(obj.mechanisms))return {events:[],links:[],mechanisms:validateMechanismImport(obj.mechanisms),format:'Solo Registro delle Meccaniche',schema:obj.schema};
  if(!Array.isArray(obj.events)){if(typeof obj.id==='string'&&typeof obj.title==='string'&&Array.isArray(obj.choices))obj={events:[obj],links:[]};else throw Error('Servono eventi in un progetto Atlante, pacchetto integrazione o singola scheda JSON.');}
  if(obj.events.length>2000)throw Error('Troppi eventi nel file (massimo 2000).');
  const pack=obj.schema==='miociv-event-pack/2.0'||obj.events.some(e=>e.display&&e.trigger&&typeof e.trigger==='object');
  let events=pack?obj.events.map(fromPackEvent):clone(obj.events);
  const seen=new Set();for(const [i,e] of events.entries()){
    if(!e||typeof e!=='object'||typeof e.id!=='string'||!/^[-a-z0-9_]{1,110}$/.test(e.id)||typeof e.title!=='string'||!e.title.trim())throw Error('ID o titolo non valido nell’evento '+(i+1)+'.');
    if(seen.has(e.id))throw Error('Il file contiene due eventi con lo stesso ID: '+e.id);seen.add(e.id);
    if(!Array.isArray(e.choices))throw Error('Scelte mancanti o malformate in '+e.id);
    if(!Array.isArray(e.position)||e.position.length!==2||e.position.some(x=>!Number.isFinite(Number(x))))e.position=[360+(i%4)*275,1880+Math.floor(i/4)*180];
    if(!D.categoryNames[e.category])throw Error('Categoria non prevista per «'+e.title+'»: '+e.category+'.');
    e.conditions=Array.isArray(e.conditions)?e.conditions:[];e.related=[];
    e.editorialStatus=assistantImport?'bozza':(e.editorialStatus||'bozza');e.entryMode=e.entryMode||'structured';e.interruption=e.interruption||'decisione';e.conditionLogic=e.conditionLogic||'all';e.repeatMode=e.repeatMode||'once';
    for(const c of e.choices){if(!c||typeof c.label!=='string')throw Error('Scelta malformata in '+e.id);c.conditions=Array.isArray(c.conditions)?c.conditions:[];c.actions=Array.isArray(c.actions)?c.actions:[];}
  }
  const links=Array.isArray(obj.links)?clone(obj.links):[];
  for(const l of links){if(!l||typeof l.source!=='string'||typeof l.target!=='string'||typeof l.type!=='string')throw Error('Collegamento non valido nel file.');}
  return {events,links,mechanisms:Array.isArray(obj.mechanisms)?validateMechanismImport(obj.mechanisms):null,format:pack?'Pacchetto integrazione':'Progetto Atlante',schema:obj.schema||'evento singolo'};
 }
 async function readImportFile(file){if(!file)return;try{if(file.size>IMPORT_LIMIT)throw Error('Il file supera 16 MB.');const raw=JSON.parse(await file.text());importDraft={...prepareImportData(raw),filename:file.name};$('importFileName').textContent=file.name;$('importError').hidden=true;drawImportPreview();}
  catch(err){importDraft=null;$('importFileName').textContent=file?.name||'File non valido';$('importError').hidden=false;$('importError').textContent='Impossibile importare: '+err.message;$('importDialogConfirm').disabled=true;$('importConflicts').hidden=true;}}
 function uniqueImportId(name,ids){const root=(name+'-importato').slice(0,90);let id=root,n=2;while(ids.has(id))id=(root+'-'+n++).slice(0,108);ids.add(id);return id;}
 function drawImportPreview(){if(!importDraft)return;const mode=importMode(),existing=new Set(D.events.map(e=>e.id)),collision=importDraft.events.filter(e=>existing.has(e.id));
  $('importPreview').textContent=`${importDraft.filename} · ${importDraft.format} · ${importDraft.events.length} eventi · ${importDraft.links.length} collegamenti · ${importDraft.mechanisms?importDraft.mechanisms.length+' schede meccaniche · ':''}${collision.length} ID già presenti · Modalità: ${mode==='replace'?'Sostituisci tutto':mode==='update'?'Aggiorna per ID':'Aggiungi'}.`;
  const root=$('importConflicts');root.replaceChildren();root.hidden=mode==='replace'||!collision.length;
  if(mode!=='replace'&&collision.length){const title=make('p','helper','Per ciascun evento già presente, scegli cosa fare. Le scelte non modificano il progetto fino a quando premi «Importa».');title.style.padding='0 12px';root.append(title);
   for(const e of collision){const row=make('div','atlas-conflict-row'),info=make('label');const title=make('strong','',e.title),id=make('small','',e.id);info.append(title,id);const select=make('select');select.dataset.importConflict=e.id;select.setAttribute('aria-label','Come gestire '+e.title);for(const [v,txt] of [['replace','Sostituisci esistente'],['skip','Ignora questo evento'],['duplicate','Conserva entrambi']]){const opt=make('option','',txt);opt.value=v;select.append(opt)}select.value=mode==='update'?'replace':'skip';row.append(info,select);root.append(row);}}
  $('importDialogConfirm').disabled=importDraft.format==='Solo Registro delle Meccaniche'&&mode==='replace';
  if(importDraft.format==='Solo Registro delle Meccaniche'&&mode==='replace')$('importPreview').textContent+=' · Il solo Registro non può sostituire l’intero progetto. Usa Aggiungi oppure Aggiorna.';
  $('importDialogConfirm').textContent=mode==='replace'?'Sostituisci progetto':mode==='update'?'Aggiorna eventi':'Aggiungi eventi';
  const grid=$('assistantEventPreview');grid.replaceChildren();let count={native:0,ready:0,review:0,future:0,invalid:0};
  for(const ev of importDraft.events){const a=assessEvent(ev);count[a.state]++;const card=make('article','ai-import-card');s(card,'strong','',ev.title);s(card,'small','',ev.id+(existing.has(ev.id)?' · ID già presente':''));s(card,'span','atlas-readiness '+a.state,a.label);s(card,'p','',`${ev.conditions?.length||0} trigger · ${ev.choices?.length||0} scelte · ${(ev.choices||[]).reduce((n,c)=>n+(c.actions?.length||0),0)} effetti`);
   const reasons=[...a.errors,...a.missing];if(reasons.length){let ul=make('ul');for(const r of reasons.slice(0,4))s(ul,'li','',r);if(reasons.length>4)s(ul,'li','','… '+(reasons.length-4)+' altre verifiche');card.append(ul);}grid.append(card);}
  const orphans=importDraft.links.filter(l=>!existing.has(l.source)&&!importDraft.events.some(e=>e.id===l.source)||!existing.has(l.target)&&!importDraft.events.some(e=>e.id===l.target));
  $('importPreview').textContent+=` · Compatibili da revisionare: ${count.review+count.ready} · Da completare: ${count.invalid} · Meccaniche mancanti: ${count.future} · Nativi protetti: ${count.native}${orphans.length?' · Attenzione: '+orphans.length+' collegamenti verso ID mancanti':''}.`;

 }
 function commitImport(){if(!importDraft)return;const mode=importMode(),file=importDraft;try{if(file.format==='Solo Registro delle Meccaniche'&&mode==='replace')throw Error('Il Registro separato va aggiunto o aggiornato, non sostituito al progetto.');
  const oldIds=new Set(D.events.map(e=>e.id)),used=new Set(mode==='replace'?[]:oldIds),mapping=new Map(),operations=new Map();let added=0,updated=0,duplicated=0,ignored=0,linked=0;
  const nextEvents=mode==='replace'?[]:clone(D.events),nextLinks=mode==='replace'?[]:clone(D.links);
  if(mode==='replace'){
   if(!confirm('Sostituire tutte le '+D.events.length+' schede attuali con '+file.events.length+' del file? Esporta prima il progetto se vuoi conservarlo.'))return;
   for(const ev of file.events){const e=clone(ev);if(assistantImport&&!e.legacyRuntime){e.editorialStatus='bozza';delete e.approvedSignature;}mapping.set(e.id,e.id);used.add(e.id);nextEvents.push(e);added++;}
  }else{
   for(const ev of file.events){const e=clone(ev);if(assistantImport&&!e.legacyRuntime){e.editorialStatus='bozza';delete e.approvedSignature;}const collision=oldIds.has(e.id);let choice=collision?(document.querySelector(`[data-import-conflict="${CSS.escape(e.id)}"]`)?.value||(mode==='update'?'replace':'skip')):'add';
    if(collision&&choice==='skip'){mapping.set(e.id,e.id);operations.set(e.id,'skip');ignored++;continue;}
    if(collision&&choice==='duplicate'){const fresh=uniqueImportId(e.id,used);mapping.set(e.id,fresh);e.id=fresh;e.sourceId=null;e.status='proposta';e.entryMode='structured';e.editorialStatus='bozza';delete e.approvedSignature;e.pendingReview=!!e.legacyRuntime||!!e.sourceId;e.legacyRuntime=false;e.migration={source:'copia importata',coverage:'proposta',requirements:[],nativeActive:false};e.position=[Number(e.position[0])+50,Number(e.position[1])+115];nextEvents.push(e);duplicated++;operations.set(ev.id,'duplicate');continue;}
    mapping.set(e.id,e.id);if(collision&&choice==='replace'){const idx=nextEvents.findIndex(x=>x.id===e.id);if(idx<0)throw Error('Conflitto non risolvibile: '+e.id);if(file.format==='Pacchetto integrazione'){const old=nextEvents[idx];for(const k of ['kind','period','position','variantChoices','textNote']){if(old[k]!==undefined)e[k]=clone(old[k]);}}nextEvents[idx]=e;updated++;operations.set(e.id,'replace');}
    else{used.add(e.id);nextEvents.push(e);added++;operations.set(e.id,'add');}
   }
  }
  const nextIds=new Set(nextEvents.map(e=>e.id));let missing=0;
  for(const sourceLink of file.links){const l=clone(sourceLink);l.source=mapping.get(l.source)||l.source;l.target=mapping.get(l.target)||l.target;
   if(!nextIds.has(l.source)||!nextIds.has(l.target)){missing++;continue;}
   const found=nextLinks.findIndex(x=>x.source===l.source&&x.target===l.target&&x.type===l.type);
   if(found>=0){if(mode==='replace'||(mode==='update'&&(operations.get(sourceLink.source)==='replace'||operations.get(sourceLink.target)==='replace'))){nextLinks[found]=l;linked++;}}
   else{nextLinks.push(l);linked++;}
  }
  if(mode==='replace'&&missing)throw Error('Il progetto contiene '+missing+' collegamenti a eventi assenti: sostituzione annullata.');
  // Il registro delle meccaniche segue la modalità scelta, senza alterare il vocabolario tecnico verificato.
  let nextMechanisms=clone(D.mechanisms);if(file.mechanisms){if(mode==='replace')nextMechanisms=clone(file.mechanisms);else for(const m of file.mechanisms){const idx=nextMechanisms.findIndex(x=>x.id===m.id);if(idx<0)nextMechanisms.push(clone(m));else if(mode==='update')nextMechanisms[idx]=clone(m);}}
  // Il commit sostituisce gli array solo dopo tutte le verifiche, evitando importazioni parziali.
  D.mechanisms=nextMechanisms;D.events.splice(0,D.events.length,...nextEvents);D.links.splice(0,D.links.length,...nextLinks);migrateSavedBaseline();const upgraded=upgradeOriginalEventRecords();recompute();persist();refresh(true);editing=false;closeImport();
  const first=file.events.find(e=>operations.get(e.id)!=='skip')||file.events[0],firstId=first?(mapping.get(first.id)||first.id):null;
  if(file.format==='Solo Registro delle Meccaniche'){editingMechanic=false;selectedMechanic=file.mechanisms[0]?.id||selectedMechanic;setView('mechanics');renderMechanics();}else if(firstId&&byId.has(firstId)){selectEvent(firstId);}else{state.selected=null;$('inspectorContent').replaceChildren(make('p','smallmuted','Importazione completata. Seleziona un evento.'));}
  notify(`Importazione completata · ${added} nuovi · ${updated} aggiornati · ${duplicated} duplicati · ${ignored} ignorati · ${linked} collegamenti incorporati${missing?' · '+missing+' collegamenti non applicabili ignorati':''}. Esporta «Progetto JSON» per una copia sicura.`);
  }catch(err){$('importError').hidden=false;$('importError').textContent='Importazione annullata: '+err.message;}}
 /* v2.2: registro documentale delle meccaniche. Le associazioni agli eventi sono
    esplicite, strutturate oppure soltanto indizi testuali. Non usa eval né esegue
    le azioni del simulatore. */
 let mechanicDraft=null, mechanicDirty=false;
 const mechStateLabel={attuale:'Presente nel motore',parziale:'Parziale / da collegare',futuro:'In progettazione'};
 const safeText=x=>String(x||'').toLocaleLowerCase('it');
 function validateMechanismImport(input){
  if(!Array.isArray(input)||input.length>300)throw Error('Registro delle meccaniche non valido (massimo 300 voci).');
  const seen=new Set();return input.map((raw,i)=>{
   if(!raw||typeof raw!=='object'||typeof raw.id!=='string'||!/^[-a-z0-9_]{1,100}$/.test(raw.id)||!String(raw.name||'').trim()||seen.has(raw.id))throw Error('ID, nome o duplicato non valido alla meccanica '+(i+1));
   seen.add(raw.id);
   if(!['attuale','parziale','futuro'].includes(raw.status))throw Error('Stato della meccanica non valido: '+raw.id);
   const result=clone(raw);result.parameterIds=Array.isArray(raw.parameterIds)?[...new Set(raw.parameterIds.filter(x=>typeof x==='string'))]:[];
   result.actionIds=Array.isArray(raw.actionIds)?[...new Set(raw.actionIds.filter(x=>typeof x==='string'))]:[];
   result.keywords=Array.isArray(raw.keywords)?raw.keywords.filter(x=>typeof x==='string').slice(0,30):[];
   result.dependencies=Array.isArray(raw.dependencies)?raw.dependencies.filter(x=>typeof x==='string'):[];
   result.group=String(raw.group||'Altro');result.description=String(raw.description||'');result.notes=String(raw.notes||'');result.origin=raw.origin==='progetto'?'progetto':'catalogo-verificato';
   return result;
  });
 }
 function mechanicImpact(m){
  const paramSet=new Set(m.parameterIds||[]),actionSet=new Set(m.actionIds||[]),wordList=(m.keywords||[]).map(safeText).filter(x=>x.length>3);
  const found=[];
  for(const e of D.events){
   const explicit=(e.mechanismIds||[]).includes(m.id);
   const allRules=[...(e.conditions||[]),...(e.choices||[]).flatMap(c=>c.conditions||[])];
   const allActions=(e.choices||[]).flatMap(c=>c.actions||[]);
   const viaParam=allRules.filter(r=>paramSet.has(r.param)).map(r=>r.param);
   const viaAction=allActions.filter(a=>actionSet.has(a.type)).map(a=>a.type);
   // Le corrispondenze narrative sono soltanto indizi da verificare manualmente.
   const words=[e.mechanics||'',e.trigger||'',...(e.choices||[]).map(c=>c.effect||'')].join(' ').toLocaleLowerCase('it');
   const matched=wordList.filter(k=>words.includes(k));
   if(explicit||viaParam.length||viaAction.length||matched.length){
    found.push({event:e,explicit,viaParam:[...new Set(viaParam)],viaAction:[...new Set(viaAction)],keywords:matched,classification:explicit?'esplicito':viaParam.length||viaAction.length?'strutturato':'testuale'});
   }
  }
  return found.sort((a,b)=>({esplicito:0,strutturato:1,testuale:2}[a.classification]-{esplicito:0,strutturato:1,testuale:2}[b.classification])||a.event.title.localeCompare(b.event.title,'it'));
 }
 const mm=(tag,cl,text)=>make(tag,cl,text);
 function buildTag(target,text,cls=''){target.append(mm('span','mechanic-status '+cls,text));}
 function mechIdUnused(name){let slug=safeText(name||'nuova-meccanica').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'nuova-meccanica';let id=slug,n=2;while(D.mechanisms.some(x=>x.id===id))id=slug+'-'+n++;return id;}
 function discardMechanicEdit(){if(editingMechanic&&mechanicDirty&&!confirm('Le modifiche alla scheda della meccanica non sono state salvate. Abbandonarle?'))return false;editingMechanic=false;mechanicDraft=null;mechanicDirty=false;return true;}
 function openMechanic(id){const m=D.mechanisms.find(x=>x.id===id);if(!m)return;if(!discardMechanicEdit())return;closeFullscreen();selectedMechanic=id;setView('mechanics');renderMechanics();const detail=$('mechanicDetail');if(window.matchMedia('(max-width:1030px)').matches)detail.scrollIntoView({block:'start',behavior:'auto'});}
 function renderMechanicEventPicker(parent,e){
  e.mechanismIds=Array.isArray(e.mechanismIds)?e.mechanismIds:[];
  const row=mm('div','mechanic-event-refs');
  for(const m of D.mechanisms){const label=mm('label'),input=mm('input');input.type='checkbox';input.checked=e.mechanismIds.includes(m.id);input.onchange=()=>{const k=new Set(e.mechanismIds||[]);if(input.checked)k.add(m.id);else k.delete(m.id);e.mechanismIds=[...k];persist();};label.append(input,mm('span','',m.name));row.append(label);}parent.append(row);
  s(parent,'p','helper','Questi collegamenti documentano le meccaniche coinvolte, ma non aggiungono automaticamente condizioni o effetti al motore.');
 }
 function renderMechanics(){
  if(!$('mechanicList'))return;
  const list=$('mechanicList');list.replaceChildren();
  const q=mechSearch;const items=D.mechanisms.filter(m=>{
   if(mechStatus&&m.status!==mechStatus)return false;
   if(!q)return true;
   const paramNames=(m.parameterIds||[]).map(id=>params.get(id)?.label||id);
   const actionNames=(m.actionIds||[]).map(id=>actionDefs.get(id)?.label||id);
   const impacted=mechanicImpact(m).map(o=>o.event.title);
   return [m.name,m.id,m.group,m.description,m.notes,...paramNames,...actionNames,...impacted].join(' ').toLocaleLowerCase('it').includes(q);
  });
  $('mechanicStats').textContent=`${items.length} / ${D.mechanisms.length} meccaniche · ${D.mechanisms.filter(m=>m.status==='attuale').length} presenti · ${D.mechanisms.filter(m=>m.status==='parziale').length} parziali · ${D.mechanisms.filter(m=>m.status==='futuro').length} future`;
  for(const m of items){const button=B('',()=>{if(!discardMechanicEdit())return;selectedMechanic=m.id;renderMechanics();if(window.matchMedia('(max-width:1030px)').matches)requestAnimationFrame(()=>$('mechanicDetail').scrollIntoView({block:'start',behavior:'auto'}));},'mechanic-entry'+(m.id===selectedMechanic?' current':''));const impact=mechanicImpact(m);button.append(mm('strong','',m.name),mm('small','',m.group+' · '+(mechStateLabel[m.status]||m.status)+' · '+impact.length+' eventi collegati/candidati'));list.append(button);}
  if(!items.length)s(list,'p','mechanic-empty','Nessuna meccanica corrisponde ai filtri.');
  const m=(editingMechanic?D.mechanisms.find(x=>x.id===selectedMechanic):items.find(x=>x.id===selectedMechanic))||items[0];if(!m){$('mechanicDetail').replaceChildren(mm('p','mechanic-empty','Registro vuoto. Crea la prima meccanica.'));return;}
  if(m.id!==selectedMechanic){selectedMechanic=m.id;editingMechanic=false;}
  renderMechanicDetail(m);
 }
 function renderMechanicDetail(m){
  const root=$('mechanicDetail');root.replaceChildren();
  s(root,'div','eyebrow',editingMechanic?'MODIFICA REGISTRO · SOLO DOCUMENTAZIONE':'SCHEMA DELLA MECCANICA');
  if(editingMechanic){renderMechanicEditor(m,root);return;}
  s(root,'h2','',m.name);s(root,'p','mechanic-sub',m.id+' · '+m.group);
  buildTag(root,mechStateLabel[m.status]||m.status,m.status==='futuro'?'future':m.status==='parziale'?'partial':'');
  buildTag(root,m.origin==='progetto'?'Proposta personalizzata':'Catalogo di riferimento');
  s(root,'p','',m.description||'Descrizione da completare.');
  if(m.notes)s(root,'p','mechanic-manual',m.notes);
  const toolbar=s(root,'div','mechanic-toolbar');toolbar.append(B('✎ Modifica scheda',()=>{editingMechanic=true;mechanicDirty=false;mechanicDraft=clone(m);renderMechanicDetail(m)}));
  if(m.origin==='progetto')toolbar.append(B('✕ Elimina proposta',()=>deleteMechanism(m)));
  if((m.dependencies||[]).length){s(root,'h3','','Dipendenze previste');const r=s(root,'div','mechanic-chips');for(const id of m.dependencies){const d=D.mechanisms.find(x=>x.id===id);r.append(B(d?.name||id,()=>openMechanic(id),'mechanic-link'));}}
  s(root,'h3','','Parametri consultabili ('+(m.parameterIds||[]).length+')');
  s(root,'p','mechanic-sub','Un parametro è utilizzabile come trigger soltanto se lo stato e il contesto sono supportati dal gioco. Non autorizza a modificare direttamente lo stato interno.');
  const pRow=s(root,'div','mechanic-chips');
  if(!(m.parameterIds||[]).length)s(pRow,'span','mechanic-empty','Nessun parametro collegato.');
  for(const id of m.parameterIds||[]){const p=params.get(id);const b=B(p?.label||id,()=>openParameter(id),'mechanic-link');b.append(mm('small','',id+(p?.availability==='futuro'?' · FUTURO':'')));pRow.append(b);}
  s(root,'h3','','Azioni e conseguenze ('+(m.actionIds||[]).length+')');
  const aRow=s(root,'div','mechanic-chips');if(!(m.actionIds||[]).length)s(aRow,'span','mechanic-empty','Nessuna azione disponibile: la meccanica non può essere modificata dagli eventi JSON attuali.');
  for(const id of m.actionIds||[]){const a=actionDefs.get(id);const b=B(a?.label||id,()=>openAction(id),'mechanic-link');b.append(mm('small','',id+' · '+(a?.availability||'sconosciuto')));aRow.append(b);}
  s(root,'p','mechanic-warning','La presenza di un’azione nel catalogo non garantisce che sia eseguibile nell’adattatore v1.43. Le azioni future vanno implementate separatamente nel motore.');
  s(root,'h3','','Eventi potenzialmente interessati');
  const related=mechanicImpact(m),struct=related.filter(r=>r.classification!=='testuale'),text=related.filter(r=>r.classification==='testuale');
  s(root,'p','mechanic-metric',`${struct.length} collegamenti espliciti o strutturati · ${text.length} possibili riferimenti narrativi da verificare`);
  if(!related.length)s(root,'p','mechanic-empty','Nessun evento collegato. Crea regole strutturate o associa la meccanica a un evento dall’editor.');
  for(const r of related){const b=s(root,'div','mechanic-impact');const label=r.classification==='esplicito'?'COLLEGAMENTO DICHIARATO':r.classification==='strutturato'?'REGOLA STRUTTURATA':'TESTO DA VERIFICARE';buildTag(b,label,r.classification==='testuale'?'partial':'');const open=B(r.event.title,()=>{state.selected=r.event.id;editing=false;showEvent(r.event.id)},'mechanic-link');b.append(open);let why='';if(r.explicit)why='Assegnato manualmente nell’editor';if(r.viaParam.length)why+=(why?' · ':'')+'Trigger: '+r.viaParam.join(', ');if(r.viaAction.length)why+=(why?' · ':'')+'Effetti: '+r.viaAction.join(', ');if(r.classification==='testuale')why='Riferimenti testuali: '+r.keywords.join(', ')+' (nessuna dipendenza verificata)';s(b,'p','',why);}
 }
 function openParameter(id){setView('parameters');$('paramSearch').value=id;$('paramSearch').dispatchEvent(new Event('input',{bubbles:true}));$('view-parameters').querySelector('.scrollpane').scrollTop=0;}
 function openAction(id){const a=actionDefs.get(id);setView('parameters');$('paramSearch').value=a?.label||id;$('paramSearch').dispatchEvent(new Event('input',{bubbles:true}));$('actionsContent').scrollIntoView({block:'start'});}
 function renderMechanicEditor(m,root){
  const draft=mechanicDraft&&mechanicDraft.id===m.id?mechanicDraft:(mechanicDraft=clone(m));
  const mark=()=>{mechanicDirty=true};const wrap=s(root,'div','mechanic-edit-fields');
  s(root,'h2','',m.name);
  s(root,'p','mechanic-manual','Questa scheda è documentazione progettuale. Per nuovi parametri o azioni servirà aggiornare il gioco e il catalogo tecnico.');
  const addField=(title,key,kind='text')=>{const ctrl=field(title,draft[key]??'',v=>{draft[key]=v;mark()},kind);wrap.append(ctrl);return ctrl;};
  addField('Nome della meccanica','name');
  const idLabel=s(wrap,'p','mechanic-sub','ID stabile: '+draft.id+' (non modificabile)');
  addField('Categoria / gruppo','group');
  wrap.append(field('Stato di sviluppo',draft.status,v=>{draft.status=v;mark()},'select',Object.entries(mechStateLabel)));
  addField('Descrizione delle regole','description','textarea');
  addField('Vincoli, parti mancanti e note','notes','textarea');
  const k=s(wrap,'p','mechanic-picker-info','Indizi testuali per evidenziare collegamenti narrativi NON verificati. Uno per riga o separati da virgola.');
  const keyfield=field('Termini di ricerca nei testi',draft.keywords.join(', '),v=>{draft.keywords=v.split(/[,\n]/).map(x=>x.trim()).filter(Boolean);mark()},'textarea');wrap.append(keyfield);
  const choose=(title,available,key)=>{
   s(wrap,'h3','',title+' · '+draft[key].length+' selezionati');const search=mm('input','mechanic-field-search');search.placeholder='Filtra elenco…';search.setAttribute('aria-label','Cerca '+title);wrap.append(search);
   const list=s(wrap,'div','mechanic-picker');const fill=()=>{list.replaceChildren();const q=safeText(search.value);for(const info of available){if(q&&!safeText(info.title+' '+info.id).includes(q))continue;const label=mm('label'),check=mm('input');check.type='checkbox';check.checked=draft[key].includes(info.id);check.onchange=()=>{const set=new Set(draft[key]);check.checked?set.add(info.id):set.delete(info.id);draft[key]=[...set];mark();};label.append(check,mm('span',info.future?'future':'',info.title+' ['+info.id+']'+(info.future?' · FUTURO':'')));list.append(label);}};
   search.oninput=fill;fill();};
  choose('Parametri',D.parameters.map(p=>({id:p.id,title:p.label,future:p.availability==='futuro'})),'parameterIds');
  choose('Azioni',D.actionCatalog.map(a=>({id:a.id,title:a.label,future:a.availability==='futuro'})),'actionIds');
  s(wrap,'h3','','Dipendenze da altre meccaniche');
  const depBox=s(wrap,'div','mechanic-picker');for(const other of D.mechanisms.filter(x=>x.id!==draft.id)){const label=mm('label'),check=mm('input');check.type='checkbox';check.checked=draft.dependencies.includes(other.id);check.onchange=()=>{const set=new Set(draft.dependencies);check.checked?set.add(other.id):set.delete(other.id);draft.dependencies=[...set];mark()};label.append(check,mm('span','',other.name));depBox.append(label);}
  const tools=s(root,'div','mechanic-toolbar');tools.append(B('✓ Salva scheda',()=>{if(!draft.name.trim()){notify('La meccanica deve avere un nome.',true);return;}const i=D.mechanisms.findIndex(x=>x.id===draft.id);if(i<0)return;draft.modifiedDay=new Date().toISOString().slice(0,10);D.mechanisms[i]=clone(draft);editingMechanic=false;mechanicDirty=false;mechanicDraft=null;persist();renderMechanics();notify('Scheda meccanica aggiornata nel registro progettuale. La simulazione non è stata modificata.')}),B('Annulla',()=>{editingMechanic=false;mechanicDirty=false;mechanicDraft=null;renderMechanics()}));
 }
 function createMechanism(){if(!discardMechanicEdit())return;const id=mechIdUnused('nuova-meccanica');D.mechanisms.push({id,name:'Nuova meccanica',group:'Futuro',status:'futuro',description:'',parameterIds:[],actionIds:[],keywords:[],notes:'',dependencies:[],origin:'progetto',modifiedDay:null});selectedMechanic=id;editingMechanic=true;mechanicDirty=false;mechanicDraft=clone(D.mechanisms.at(-1));persist();setView('mechanics');renderMechanics();if(window.matchMedia('(max-width:1030px)').matches)requestAnimationFrame(()=>$('mechanicDetail').scrollIntoView({block:'start',behavior:'auto'}));notify('Creata una scheda progettuale. Non è una nuova meccanica del gioco finché non sarà sviluppata nel motore.');}
 function deleteMechanism(m){if(m.origin!=='progetto')return;if(!confirm('Eliminare la scheda «'+m.name+'»? Verranno rimossi soltanto i collegamenti documentali dell’Atlante.'))return;
  D.mechanisms=D.mechanisms.filter(x=>x.id!==m.id);for(const x of D.mechanisms)x.dependencies=(x.dependencies||[]).filter(k=>k!==m.id);for(const e of D.events)e.mechanismIds=(e.mechanismIds||[]).filter(k=>k!==m.id);
  selectedMechanic=D.mechanisms[0]?.id||'';editingMechanic=false;persist();renderMechanics();notify('Scheda di progetto eliminata. Il gioco non è stato modificato.');}
 function exportMechanisms(){const obj={schema:'miociv-mechanic-registry/1.0',atlasVersion:'2.6',sourceGameVersion:'1.43',description:'Registro documentale delle meccaniche, senza esecuzione di codice',mechanisms:D.mechanisms};download('MioCiv_Registro_Meccaniche_v2_6.json',obj);notify('Registro delle Meccaniche esportato. Puoi reimportarlo nell’Atlante v2.5 con «Importa JSON» → Aggiungi/Aggiorna.');}

 function restore(){if(!confirm('Ripristinare eventi e meccaniche originali di questa versione dell’Atlante? Tutte le modifiche locali non esportate andranno perse.'))return;try{localStorage.removeItem(STORE)}catch(err){}D.events.splice(0,D.events.length,...clone(originalEvents));D.links=clone(originalLinks);D.mechanisms=clone(originalMechanisms);editingMechanic=false;selectedMechanic='ritmo-stagionale';renderMechanics();persist();state.selected=null;editing=false;closeFullscreen();recompute();refresh(true);$('inspectorContent').replaceChildren(make('p','smallmuted','Atlante originale ripristinato. Nessuna modifica è stata applicata al gioco.'));notify('Ripristinati i '+D.events.length+' eventi originali.');}
 function upgradeOriginalEventRecords(){let count=0;const seedMap=new Map(originalEvents.filter(e=>e.legacyRuntime).map(e=>[e.id,e]));for(const record of D.events){const template=seedMap.get(record.id);if(!template||record.legacyRuntime===false||record.legacyRuntime===true)continue;if(record.entryMode!=='legacy')continue;record.legacyRuntime=true;record.entryMode='structured';record.migration=clone(template.migration);record.mechanismIds=Array.isArray(record.mechanismIds)&&record.mechanismIds.length?record.mechanismIds:clone(template.mechanismIds);if(!record.conditions?.length)record.conditions=clone(template.conditions);for(let idx=0;idx<(record.choices||[]).length;idx++){const choice=record.choices[idx];const from=template.choices[idx];if(!from||choice.id!==from.id)continue;if(!choice.conditions?.length)choice.conditions=clone(from.conditions);if(!choice.actions?.length)choice.actions=clone(from.actions)}const oldNotes=String(record.designNotes||'');if(!oldNotes.includes('CONVERSIONE V2.3'))record.designNotes=oldNotes?oldNotes+'\n\n'+template.designNotes:template.designNotes;count++}return count;}
function initAssistantImport(){
  const prompt=`Preparami eventi per Mio Civ — Le Prime Lune (motore v1.43, Atlante v2.5) in UN SOLO file JSON. Usa schema miociv-atlas-event-bundle/1.0 con events[] e links[]. Ogni evento deve avere id univoco minuscolo, title, category (cultura, guida, predatori, spedizioni, spostamenti, cronaca, avvisi; per eventi decisionali ordinari preferisci cultura), intro, interruption "decisione", day (alba minima o null), conditionLogic "all"/"any", conditions[] con {param,op,value,scopeRef:"evento"}, choices[] con {id,label,effect,conditions:[],actions:[{type,args}]}, repeatMode "once", cooldownDays 0, entryMode "structured", status "proposta", editorialStatus "bozza". Usa esclusivamente i parametri e le nove azioni esistenti in v1.43; per meccaniche future indica ciò che manca nelle designNotes, senza inventare funzioni del motore. Non usare eventi nativi, non modificare priorità, non creare persone o risorse dal nulla. Mantieni testi narrativi separati dagli effetti tecnici. Non includere JavaScript. Se non possiedi il catalogo dei parametri di questa versione, chiedimi prima di allegare il Progetto JSON esportato dall’Atlante, che contiene i registri completi. Restituisci un file JSON scaricabile.`;
  $('assistantInstructions').value=prompt;
  $('copyAssistantPrompt').onclick=async()=>{try{await navigator.clipboard.writeText(prompt);notify('Istruzioni copiate. Incollale nella conversazione in cui vuoi chiedere nuovi eventi.');}catch(e){const t=$('assistantInstructions');t.focus();t.select();notify('Seleziona il testo delle istruzioni e copialo con Ctrl+C: questo browser non consente la copia automatica.');}};
  $('downloadAssistantExample').onclick=()=>download('MioCiv_Modello_Eventi_da_ChatGPT_v2_5.json',{
    schema:'miociv-atlas-event-bundle/1.0',events:[{id:'esempio-riunione-del-campo',title:'Una riunione al campo',kind:'EVENTO DI ESEMPIO — da personalizzare',category:'cultura',day:10,period:'condizionale',status:'proposta',editorialStatus:'bozza',intro:'Al tramonto qualcuno propone di riunire la comunità per ricordare un lavoro condiviso.',trigger:'Dopo la decima alba, con almeno 20 persone nella civiltà.',mechanics:'Morale e memoria',variants:'',flow:'Decisione unica',textNote:'Solo esempio; verifica e personalizza prima di esportare.',sourceId:null,choices:[{id:'ascoltare',label:'Ascoltare i racconti',effect:'La riunione rafforza lo spirito comune.',conditions:[],actions:[{type:'morale_varia',args:{delta:2,causa:'Riunione al campo'}},{type:'ricorda',args:{tipo:'riunione',testo:'La comunità ha condiviso i suoi racconti.'}}]},{id:'rimandare',label:'Rimandare la riunione',effect:'La giornata prosegue senza conseguenze.',conditions:[],actions:[]}],conditionLogic:'all',conditions:[{param:'civ.popolazione',op:'gte',value:20,scopeRef:'evento'}],repeatMode:'once',cooldownDays:0,interruption:'decisione',entryMode:'structured',designNotes:'MODELLO DIMOSTRATIVO, NON EVENTO UFFICIALE',position:[330,1880],related:[]}],links:[]});
  $('importPastedJSON').onclick=()=>{try{const raw=JSON.parse($('assistantPaste').value.trim());importDraft={...prepareImportData(raw),filename:'JSON incollato da ChatGPT'};$('importFileName').textContent='JSON incollato · '+importDraft.events.length+' eventi';$('importError').hidden=true;drawImportPreview();}catch(err){importDraft=null;$('assistantEventPreview').replaceChildren();$('importDialogConfirm').disabled=true;$('importError').hidden=false;$('importError').textContent='JSON non valido: '+err.message;}};
  const zone=$('assistantDropZone');for(const name of ['dragenter','dragover'])zone.addEventListener(name,ev=>{ev.preventDefault();zone.classList.add('dragover')});for(const name of ['dragleave','drop'])zone.addEventListener(name,ev=>{ev.preventDefault();zone.classList.remove('dragover')});zone.addEventListener('drop',ev=>{const file=ev.dataTransfer?.files?.[0];if(file)readImportFile(file)});
 }
function begin(){
  let saved=null,fromPrevious=false;try{saved=localStorage.getItem(STORE);if(!saved){saved=localStorage.getItem(V36_STORE)||localStorage.getItem(V35_STORE)||localStorage.getItem(V34_STORE)||localStorage.getItem(PREVIOUS_CANDIDATE_STORE)||localStorage.getItem(LEGACY_STORE)||localStorage.getItem(OLDER_STORE)||localStorage.getItem(OLDEST_STORE)||localStorage.getItem(ANCIENT_STORE)||localStorage.getItem(EARLIEST_STORE);fromPrevious=!!saved;}}catch(err){notify('Il browser limita il salvataggio automatico per questo file: esporta periodicamente il progetto JSON.',true)}if(saved){try{const obj=JSON.parse(saved);if(obj?.schema==='miociv-atlas/2.0'&&Array.isArray(obj.events)&&Array.isArray(obj.links)){// Nei progetti storici conserva SOLO gli eventi ideati dall'utente.
   // Le 43 schede native non devono ricomparire dai salvataggi locali.
   const allowedEvents=obj.events.filter(e=>!e?.legacyRuntime&&!Object.hasOwn(NATIVE_SLOT_REGISTRY,e?.id));
   const allowedIds=new Set(allowedEvents.map(e=>e.id));
   D.events.splice(0,D.events.length,...allowedEvents);
   D.links.splice(0,D.links.length,...obj.links.filter(l=>allowedIds.has(l.source)&&allowedIds.has(l.target)));if(Array.isArray(obj.mechanisms))D.mechanisms=validateMechanismImport(obj.mechanisms);const upgraded=upgradeOriginalEventRecords(),migrated=migrateSavedBaseline();mergeAuditMetadataFromBaseline();const guide=D.events.find(e=>e.id==='criteri-guide'),baseline=originalEvents.find(e=>e.id==='criteri-guide');if(guide?.legacyRuntime&&baseline?.choices?.length){guide.choices=Array.isArray(guide.choices)?guide.choices:[];for(const choice of baseline.choices)if(!guide.choices.some(c=>c.id===choice.id))guide.choices.push(clone(choice));}recompute();refresh(false);if(fromPrevious||migrated)persist();notify('Modifiche del progetto ripristinate dal salvataggio locale.'+(migrated?' Testi di riferimento allineati alla v1.61: '+migrated+'.':'')+(upgraded?' '+upgraded+' schede originali convertite senza sostituire i testi modificati.':''));}}catch(err){notify('Salvataggio locale non leggibile; l’Atlante originale è disponibile.',true)}}
  $('createEvent').onclick=newEvent;$('exportReady').onclick=exportReady;$('importAssistant').onclick=()=>openImport(true);$('exportProject').onclick=exportProject;$('exportNativeTexts').onclick=exportNativeTexts;$('exportIntegration').onclick=exportIntegration;$('importProject').onclick=()=>openImport(false);$('importChooseFile').onclick=()=>$('atlasImportInput').click();$('atlasImportInput').onchange=ev=>readImportFile(ev.target.files?.[0]);document.querySelectorAll('input[name="atlasImportMode"]').forEach(r=>r.addEventListener('change',drawImportPreview));$('importDialogClose').onclick=closeImport;$('importDialogCancel').onclick=closeImport;$('importDialogConfirm').onclick=commitImport;initAssistantImport();$('validateProject').onclick=validationDialog;$('resetProject').onclick=restore;
  const search=$('paramSearch'),group=$('paramGroup'),available=$('paramAvailability');search.oninput=()=>{catalogQuery=search.value.toLowerCase();renderParams()};for(const g of [...new Set(D.parameters.map(p=>p.group))]){const el=make('option','',g);el.value=g;group.append(el)}group.onchange=()=>{catalogGroup=group.value;renderParams()};available.onchange=()=>{catalogAvailability=available.value;renderParams()};renderParams();
  $('mechanicSearch').oninput=e=>{mechSearch=e.target.value.toLowerCase();renderMechanics()};$('mechanicStatus').onchange=e=>{mechStatus=e.target.value;renderMechanics()};$('mechanicNew').onclick=createMechanism;$('mechanicExport').onclick=exportMechanisms;renderMechanics();
  const oldSetView=setView;setView=function(view){document.body.classList.toggle('atlas-mechanics-view',view==='mechanics');oldSetView(view);if(view==='parameters')renderParams();if(view==='mechanics')renderMechanics()};
  const oldSelectEvent=selectEvent;selectEvent=function(id){editing=false;oldSelectEvent(id);$('inspector').scrollTop=0;};
  $('fsClose').onclick=closeFullscreen;$('fsShrink').onclick=shrinkFullscreen;$('fsRead').onclick=()=>{if(!state.selected)return;editing=false;renderInspector(byId.get(state.selected));};$('fsEdit').onclick=()=>{if(!state.selected)return;editing=true;renderInspector(byId.get(state.selected));};document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&fullscreen&&!$('atlasImportDialog').open){closeFullscreen();}});
  // Non convertiamo retroattivamente gli eventi descrittivi in regole eseguibili.
  renderInspector=function(e){inspect(e);window.AtlasBridge519?.onSelectHistorical(e?.id);};
  const oldArchive=renderArchive;renderArchive=function(){oldArchive();for(const card of $('archiveContent').querySelectorAll('.acard')){const title=card.querySelector('strong')?.textContent;const ev=D.events.find(e=>e.title===title);if(ev){const a=assessEvent(ev);card.append(make('span','atlas-readiness '+a.state,a.label));if(archiveReadinessFilter&&archiveReadinessFilter!==a.state)card.hidden=true;}}};
  const archiveFilter=make('select');archiveFilter.id='archiveReadinessFilter';archiveFilter.style.cssText='background:#182e26;color:#eee4cc;border:1px solid #667d6a;padding:10px;border-radius:7px;margin-top:12px;max-width:100%';for(const [value,caption] of [['','Tutti gli stati'],['native','Già nel motore'],['ready','Pronti per il gioco'],['review','Compatibili da approvare'],['future','Richiedono nuove meccaniche'],['invalid','Da completare']]){const opt=make('option','',caption);opt.value=value;archiveFilter.append(opt);}archiveFilter.onchange=()=>{archiveReadinessFilter=archiveFilter.value;renderArchive();};$('archiveSub').after(archiveFilter);renderArchive();
  // L'Atlante originale non possiede editor e non esegue gli effetti JSON.
  $('view-archive').querySelector('.note').textContent='Nuovi incontri, migrazioni esterne, malattie e gruppi sociali possono essere progettati nell’editor, ma sono ancora da implementare nella simulazione. Il JSON esportato richiede un adapter specifico.';
 }
 return {begin,validate,renderParams,exportProject,exportIntegration,nativeSlotIds:()=>Object.keys(NATIVE_SLOT_REGISTRY)};
})();
AtlasEditor.begin();

