const SocialEngine={
 initial(){return {institution:null,philosophy:{authority:null,force:null,individualism:null,openness:null,tradition:null},philosophyScores:{authority:0,force:0,individualism:0,openness:0,tradition:0},beliefs:[],customs:[],questions:[],memory:[],formative:{institution:false,institutionSelection:false,religion:false,customs:false,collective:false,force:false,foreign:false,tradition:false},nextReviewDay:null,workTrial:null,religiousOrigin:null,experiences:null,firstPact:null,collectiveChoice:null,forceChoice:null,foreignChoice:null,traditionChoice:null,traditionFocus:null};},
 normalize(o){const defaults=this.initial();if(!o||typeof o!=='object')return defaults;
  const scores={...defaults.philosophyScores};
  if(o.philosophyScores&&typeof o.philosophyScores==='object'){
   for(const key of Object.keys(scores))scores[key]=Math.max(-9,Math.min(9,Number(o.philosophyScores[key])||0));
  }else{
   // Vecchi salvataggi: ricostruire il quadro dai precedenti effettivamente registrati.
   scores.authority=INSTITUTION_AUTHORITY_POINTS[o.institution?.id]||0;
   scores.individualism={comune:2,autonomia:-2,reciprocita:0,aperto:0}[o.collectiveChoice?.choice]||0;
   scores.force={determinazione:-2,mediazione:2,misura:0,aperto:0}[o.forceChoice?.choice]||0;
   scores.openness={apertura:2,prudenza:0,chiusura:-2,aperto:0}[o.foreignChoice?.choice]||0;
   scores.tradition={custodire:-2,adattare:1,riformare:2,aperto:0}[o.traditionChoice?.choice]||0;
  }
  const result={...defaults,...o,philosophy:{...defaults.philosophy,...(o.philosophy||{})},philosophyScores:scores,formative:{...defaults.formative,...(o.formative||{})},beliefs:Array.isArray(o.beliefs)?o.beliefs:[],customs:Array.isArray(o.customs)?o.customs:[],questions:Array.isArray(o.questions)?o.questions:[],memory:Array.isArray(o.memory)?o.memory:[],workTrial:o.workTrial&&typeof o.workTrial==='object'?o.workTrial:null,firstPact:o.firstPact&&typeof o.firstPact==='object'?o.firstPact:null,collectiveChoice:o.collectiveChoice&&typeof o.collectiveChoice==='object'?o.collectiveChoice:null,forceChoice:o.forceChoice&&typeof o.forceChoice==='object'?o.forceChoice:null,foreignChoice:o.foreignChoice&&typeof o.foreignChoice==='object'?o.foreignChoice:null,traditionChoice:o.traditionChoice&&typeof o.traditionChoice==='object'?o.traditionChoice:null,traditionFocus:o.traditionFocus&&typeof o.traditionFocus==='object'?o.traditionFocus:null};
  if(result.institution?.selection&&!result.formative.institutionSelection)result.formative.institutionSelection=true;
  return result;},
 remember(kind,text){const social=S.social=this.normalize(S.social);social.memory.push({day:S.day,kind,text});if(social.memory.length>100)social.memory.shift();},
 inhabited(){return Object.values(S.regions).filter(r=>r.pop>0).sort((a,b)=>b.pop-a.pop)[0]||null;},
 institutionVoice(){const id=S.social?.institution?.id;return {
  chief:'La guida riconosciuta è chiamata a coordinare le attività senza perdere la fiducia di chi lavora.',
  council:'Il consiglio degli esperti confronta le esperienze di chi raccoglie e di chi svolge altri lavori.',
  assembly:'Nell’assemblea vengono ascoltati coloro che svolgono le diverse attività quotidiane.',
  guides:'Le guide incaricate dei diversi compiti chiedono come ripartire le responsabilità comuni.'
 }[id]||'La comunità riflette su come dividere le proprie attività.';},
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
 leadershipConfiguration(){return S.unifiedCatalog?.events?.find(e=>e.id==='prima-voce')?.foundation||null;},
 firstVoiceEvent(){const work=ExperienceEngine.ensure().work,main=Object.entries(work).sort((a,b)=>b[1]-a[1])[0];const activities={raccolta:'alla raccolta',caccia:'alla caccia',artigianato:'all’artigianato',estrazione:'all’estrazione',coltivazione:'alla coltivazione',pesca:'alla pesca',allevamento:'all’allevamento'};const intro=main&&main[1]>0?`Le prime albe hanno visto la comunità dedicarsi soprattutto ${activities[main[0]]||'alle attività quotidiane'}. Fra gli incarichi del campo e i bisogni di chi vi abita, cresce la necessità di riconoscere chi debba coordinare le scelte comuni.`:'Nelle prime albe, fra le necessità del campo e le decisioni quotidiane, emerge il bisogno di riconoscere una forma di coordinamento.';return {id:'first-voice',title:'La Prima Voce',text:`${intro}\n\nA chi affidare le decisioni comuni? Nessuna scelta crea un potere assoluto: le persone potranno continuare a sostenere o contestare le decisioni della guida.`,choices:[
  ['Riconoscere un capo tribù','Una guida stabile assume il coordinamento della comunità.','chief'],
  ['Formare un consiglio degli esperti','Più persone riconosciute per esperienza condividono le responsabilità.','council'],
  ['Riunire un’assemblea comunitaria','Le decisioni principali vengono discusse collettivamente.','assembly'],
  ['Affidarsi a guide temporanee','La responsabilità cambia secondo il compito e le competenze.','guides']]};},
 adoptInstitution(id,authorityOverride){const item=SOCIAL_INSTITUTIONS[id];if(!item)return;
  const social=S.social=this.normalize(S.social);social.institution={id,chosenDay:S.day,origin:'La Prima Voce',status:'attiva',selection:null,...item};social.philosophy.authority=item.orientation;social.philosophyScores.authority=(Number.isInteger(authorityOverride)&&authorityOverride>=-9&&authorityOverride<=9?authorityOverride:(this.leadershipConfiguration()?.authorityPoints?.[id]??INSTITUTION_AUTHORITY_POINTS[id]??0));social.formative.institution=true;social.formative.institutionSelection=false;
  this.remember('institution',`La comunità ha riconosciuto ${id==='chief'?'un':id==='council'?'un':id==='assembly'?'un’':'delle'} ${item.name.toLowerCase()} come prima forma di organizzazione.`);
 },
 institutionSelectionEvent(p){
  const social=S.social=this.normalize(S.social),id=social.institution?.id;
  if(!id||p?.institutionId&&p.institutionId!==id)return null;
  const config=SOCIAL_LEADERSHIP_CRITERIA[id];if(!config)return null;
  const configured=this.leadershipConfiguration()?.criteria?.[id]||{};
  return {id:'institution-selection',title:config.title,text:config.intro,choices:config.choices.map(o=>[
   o.name,o.text,o.id,
   `Effetto culturale: ${Object.entries(configured[o.id]?.deltas??o.deltas).map(([k,v])=>`${k}: ${v>0?'+':''}${v}`).join('; ')||'nessun asse direttamente modificato'}.${(configured[o.id]?.learningFactor??o.learningFactor??1)>1?' Apprendimento positivo da attività svolte: '+Math.round(((configured[o.id]?.learningFactor??o.learningFactor)-1)*100)+'%.':''} Nessuna direttiva modificata.`
  ])};
 },
 adoptInstitutionSelection(choice,override=null){
  const social=S.social=this.normalize(S.social),institution=social.institution,id=institution?.id;
  if(!id||social.formative.institutionSelection)return 'Il criterio di riconoscimento è già stato deciso.';
  const option=SOCIAL_LEADERSHIP_CRITERIA[id]?.choices.find(x=>x.id===choice);if(!option)return '';
  const tuning=this.leadershipConfiguration()?.criteria?.[id]?.[choice];
  const deltas=override?.deltas??tuning?.deltas??option.deltas,learningFactor=override?.learningFactor??tuning?.learningFactor??option.learningFactor;
  institution.selection={id:option.id,name:option.name,text:option.text,day:S.day,deltas:{...deltas},learningFactor:learningFactor||1};
  social.formative.institutionSelection=true;
  for(const [axis,value] of Object.entries(deltas))this.addPhilosophy(axis,value);
  const result=`${option.text} Da oggi questo criterio accompagnerà ${institution.name.toLowerCase()} nelle decisioni della comunità. Non cambia le direttive di lavoro.${learningFactor>1?' Le conoscenze apprese praticando le attività cresceranno leggermente più in fretta.':''}`;
  this.remember('criterio-guida',`${option.name}. ${result}`);
  note('cronaca','Il riconoscimento delle guide',result);
  return result;
 },
 addPhilosophy(axis,value){
  const social=S.social=this.normalize(S.social);if(!Object.hasOwn(social.philosophyScores,axis))return;
  social.philosophyScores[axis]=Math.max(-9,Math.min(9,(Number(social.philosophyScores[axis])||0)+value));
 },
 leadershipLearningMultiplier(){
  const x=S.social?.institution?.selection?.learningFactor;
  return Number.isFinite(Number(x))&&Number(x)>1?Math.min(1.05,Number(x)):1;
 },
 /* v1.58 — Il Primo Patto NON insegna nuovamente le politiche delle scorte:
    sono tutte state spiegate e sbloccate da «La fame alle nostre spalle».
    Qui si decide un primo diritto alimentare, una eventuale tutela animale
    fondata su credenze effettive, oppure nessun nuovo obbligo. */
 firstPactContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure(),top=ExperienceEngine.rankedSpecies()[0];
  const mainWork=Object.entries(x.work||{}).sort((a,b)=>b[1]-a[1])[0];
  const hunted=top&&top.activeDays>=2?{species:top.name,regionId:Object.entries(top.regions||{}).sort((a,b)=>b[1].hunted-a[1].hunted)[0]?.[0]||r.id,hunted:top.hunted,activeDays:top.activeDays}:null;
  const faith=(S.social?.beliefs||[]).find(v=>v.origin?.theme==='rare'&&v.origin?.kind==='fauna'&&v.religious);
  const sacred=faith?.origin?.species&&reg(faith.origin.regionId)&&ExperienceEngine.knownSpecies(faith.origin.species)?
   {species:faith.origin.species,regionId:faith.origin.regionId,beliefType:faith.type,neverHunted:!(Number(x.species?.[faith.origin.species]?.hunted)>0)}:null;
  return {kind:x.scarcityDays>0?'scarsita':hunted?'caccia':'lavoro',regionId:r.id,
   scarcityDays:x.scarcityDays,recordedDays:x.recordedDays,mainWork:mainWork?.[0]||null,
   hunted,sacred,currentPolicy:S.policy};
 },
 firstPactEvent(p){
  const ctx=p.context||this.firstPactContext();if(!ctx)return null;
  const scene=ctx.scarcityDays>0?
   `Le albe in cui il cibo non è bastato sono rimaste nella memoria del popolo. I giorni difficili hanno mostrato che non conta soltanto quante provviste si possiedano, ma anche come siano condivise fra le persone.`:
   ctx.hunted?`Nel tempo, la caccia ${ExperienceEngine.huntingSubject(ctx.hunted.species)} ha contribuito a sfamare il campo. Ma procurare il cibo non basta: quando sarà scarso, la comunità dovrà decidere a chi dare precedenza.`:
   `Le prime lune sono trascorse fra incarichi quotidiani e ricerca del necessario. Anche senza una grave scarsità, qualcuno si domanda quali responsabilità il popolo debba riconoscere quando non ci sarà abbastanza cibo per tutti.`;
  const sceneEdited=NativeSlots.scene('primo-patto',ctx.scarcityDays>0?'scarcity':ctx.hunted?'hunting':'default',scene);
  const configuredRules=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.customRules||{};
  const foodRulePreview=(id,fallback)=>configuredRules[id]||fallback;
  const choices=[
   ['Le provviste appartengono a tutti',`Quando il cibo non basta, nessuna età avrà precedenza. Il popolo dividerà la scarsità in proporzione ai bisogni di ciascuno.`, 'scorte_comuni', 'Stabilisce il diritto alimentare «Condividere la scarsità»: ogni fascia riceve la stessa quota del proprio fabbisogno. Non cambia le riserve, il razionamento volontario o gli incarichi.'],
   ['Dare precedenza ai più giovani',`I bambini e i ragazzi, fino ai quindici anni, saranno nutriti per primi. Gli altri riceveranno quello che rimane.`, 'sostegno_giovani', 'Stabilisce il diritto alimentare che dà precedenza alle fasce 0–5, 6–11 e 12–15 anni. Non cambia le politiche delle scorte.'],
   ['Sostenere prima gli adulti in età attiva',`Il popolo darà precedenza a chi è nell'età in cui si svolge gran parte del lavoro quotidiano, sperando di preservare le forze necessarie alla sopravvivenza di tutti.`, 'sostegno_adulti', 'Stabilisce il diritto alimentare con precedenza alle fasce 16–49 e 50–59 anni; non distingue i lavori realmente svolti.'],
   ['Proteggere i più piccoli e gli anziani',`Quando le provviste saranno insufficienti, i più piccoli e le persone più anziane avranno precedenza. Gli altri condivideranno ciò che resta.`, 'sostegno_fragili', 'Stabilisce il diritto alimentare con precedenza alle fasce 0–5 e 60+ anni. Non cambia la quantità complessiva di cibo.']
  ];
  const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;
  if(ctx.sacred?.neverHunted&&reg(ctx.sacred.regionId)){
   const revered=this.animalInProse(ctx.sacred.species);
   choices.push([`Custodire ${revered} nella terra conosciuta`,tutelaPriority===0?`Questo animale raro ha assunto un significato spirituale nei racconti del popolo. Si propone di rinunciare alla sua caccia in questa regione.`:`Questo animale raro ha assunto un significato spirituale nei racconti del popolo. Si propone di limitarne la caccia in questa regione con priorità locale ${tutelaPriority}, senza vietarla completamente.`, 'tutela_locale',`Priorità locale di caccia ${tutelaPriority} per ${ctx.sacred.species} in ${displayName(ctx.sacred.regionId)}; nessun altro territorio o incarico cambia. Il diritto alimentare potrà essere discusso in seguito.`]);
  }
  choices.push(['Non stabilire ancora una regola comune',`Non tutte le consuetudini devono essere decise oggi. Per ora non si impone un nuovo criterio di distribuzione; se ne potrà parlare quando il bisogno sarà più chiaro.`, 'autonomia','Non stabilisce alcun diritto alimentare e non cambia le politiche esistenti. La successiva decisione sulle razioni rimane possibile.']);
  const descriptions={pari:'Condividere la scarsità: ciascuna fascia riceve la stessa percentuale del proprio fabbisogno.',giovani:'Priorità ai giovani fino a 15 anni.',adulti:'Priorità agli adulti dai 16 ai 59 anni.',fragili:'Priorità ai più piccoli e alle persone dai 60 anni in su.'};
  for(const row of choices)if(['scorte_comuni','sostegno_giovani','sostegno_adulti','sostegno_fragili'].includes(row[2])){
   const defaults={scorte_comuni:'pari',sostegno_giovani:'giovani',sostegno_adulti:'adulti',sostegno_fragili:'fragili'};
   const real=foodRulePreview(row[2],defaults[row[2]]);
   const labels={pari:'Condividere la scarsità',giovani:'Dare precedenza ai giovani',adulti:'Sostenere gli adulti in età attiva',fragili:'Proteggere piccoli e anziani'};
   if(real!==defaults[row[2]]){
    row[0]='Stabilire: '+labels[real];
    row[1]=descriptions[real]+' La scelta riguarda soltanto le precedenze in caso di scarsità; non modifica le provviste, le direttive di lavoro o la politica delle scorte.';
   }
   row[3]='Diritto alimentare effettivo: '+descriptions[real]+' Nessuna scorta viene creata; la politica delle riserve rimane invariata.';
  }
  const previous=ctx.currentPolicy&&StockEngine.label(ctx.currentPolicy);
  return {id:'first-pact',title:'Il Primo Patto',text:`${sceneEdited}

Il popolo ha già conosciuto le diverse forme di conservazione delle provviste. ${previous?`Oggi segue la politica «${previous}». `:''}Decidere quanto mettere da parte e quanto mangiare è diverso dal decidere come condividere il cibo quando non basta: le politiche delle scorte e le razioni quotidiane resteranno sotto il tuo controllo.

Quale accordo sarà ricordato dal popolo?`,choices};
 },
 adoptFirstPact(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.customs)return 'Il Primo Patto è già stato affrontato.';
  if(!ctx)return '';
  let consequence='',effect={type:'precedente'},name='',kind='precedente',before={policy:S.policy,foodRule:S.foodCustom?.rule||'pari',hunt:null};
  const foodPacts={
   scorte_comuni:{rule:'pari',name:'Il diritto alle provviste comuni',kind:'diritto',consequence:'Il popolo riconosce che, nella scarsità, tutte le fasce d’età condivideranno la stessa proporzione del fabbisogno. Le riserve, le razioni volontarie e gli incarichi restano invariati.'},
   sostegno_giovani:{rule:'giovani',name:'La precedenza ai giovani',kind:'diritto alimentare',consequence:'Il popolo decide che, quando il cibo non basta, bambini e ragazzi fino a quindici anni ricevano per primi le razioni. Le provviste totali non cambiano.'},
   sostegno_adulti:{rule:'adulti',name:'Il sostegno agli adulti in età attiva',kind:'diritto alimentare',consequence:'Il popolo decide che, nella scarsità, gli adulti dai 16 ai 59 anni siano nutriti prima degli altri. Conta l’età, non il mestiere svolto; le scorte rimangono disciplinate dalla politica vigente.'},
   sostegno_fragili:{rule:'fragili',name:'La protezione dei piccoli e degli anziani',kind:'diritto alimentare',consequence:'Il popolo decide che i bambini più piccoli e le persone dai sessant’anni in su abbiano precedenza quando le provviste sono insufficienti. Non viene creato cibo aggiuntivo.'}
  };
  if(Object.hasOwn(foodPacts,choice)){
   const p=foodPacts[choice];name=p.name;kind=p.kind;
   const configuredRule=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.customRules?.[choice];
   const actualRule=configuredRule||p.rule;
   if(actualRule!==p.rule){
    name={pari:'Il diritto alle provviste comuni',giovani:'La precedenza ai giovani',adulti:'Il sostegno agli adulti in età attiva',fragili:'La protezione dei piccoli e degli anziani'}[actualRule];
    kind='diritto alimentare';
   }
   const customDescriptions={pari:'Nella scarsità ogni fascia riceverà la stessa percentuale del proprio fabbisogno.',giovani:'Nella scarsità saranno nutriti prima i giovani fino a 15 anni.',adulti:'Nella scarsità saranno nutriti prima gli adulti dai 16 ai 59 anni.',fragili:'Nella scarsità avranno precedenza i più piccoli e le persone dai 60 anni in su.'};
   const food=S.foodCustom=FoodDistributionEngine.normalize(S.foodCustom);
   food.rule=actualRule;food.decided=true;food.day=S.day;
   food.origin={kind:'primo-patto',name};
   effect={type:'ripartizione_alimentare',rule:actualRule};consequence=customDescriptions[actualRule]+' Non cambia le scorte o le razioni volontarie.';
  }else if(choice==='tutela_locale'&&ctx.sacred?.neverHunted){
   const r=reg(ctx.sacred.regionId);if(!r)return '';
   r.local=r.local||{};r.local.hunt=r.local.hunt||{};
   before.hunt=Object.hasOwn(r.local.hunt,ctx.sacred.species)?r.local.hunt[ctx.sacred.species]:null;
   const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;
   r.local.hunt[ctx.sacred.species]=tutelaPriority;
   name=`La tutela della specie ${ctx.sacred.species}`;kind='consuetudine';
   effect={type:'caccia_locale',regionId:r.id,species:ctx.sacred.species,priority:tutelaPriority};
   consequence=tutelaPriority===0?`La comunità decide di non cacciare ${this.animalInProse(ctx.sacred.species)} in ${displayName(r.id)}. La rinuncia nasce da una credenza già esistente e rimane circoscritta a questa regione. Le politiche alimentari non cambiano.`:`La comunità riconosce un limite di caccia locale (priorità ${tutelaPriority}) per ${ctx.sacred.species} in ${displayName(r.id)}. Le politiche alimentari non cambiano.`;
  }else if(choice==='autonomia'){
   name='La scelta di non imporre ancora un diritto alimentare';
   consequence='Il popolo non stabilisce ancora un criterio comune per distribuire il cibo nella scarsità. Le politiche delle scorte, le razioni quotidiane e gli incarichi restano invariati; la questione potrà essere affrontata più avanti.';
  }else return '';
  const pact={id:'first-pact',name,kind,chosenDay:S.day,choice,origin:ctx,consequence,effect,before,status:'precedente',established:false};
  social.firstPact=pact;social.customs.push(pact);social.formative.customs=true;
  const words=`${pact.name}. ${consequence}`;
  this.remember('primo-patto',words);note('cronaca','Il Primo Patto',words,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Il Primo Patto',justification:`Origine ${ctx.kind}; scarsità documentata ${ctx.scarcityDays} albe; scelta ${choice}; effetto ${effect.type}.`};
  return consequence;
 },
 /* v1.61 — «L’Uno e i Molti»: una sola eccezione sociale alle
    precedenze del Primo Patto, senza creare cibo o persone. Le vecchie
    garanzie dei salvataggi rimangono valide per compatibilità. */
 collectiveContext(){
  const r=this.inhabited();if(!r)return null;
  const exp=ExperienceEngine.ensure(),work=Object.entries(exp.work||{}).filter(([key,val])=>Number(val)>0&&ACTIVITIES[key]).sort((a,b)=>b[1]-a[1]);
  const popular=work.slice(0,2).map(([key,val])=>({key,amount:Number(val)}));
  const pact=S.social?.firstPact,food=FoodDistributionEngine.current(),scarcity=Math.max(0,Number(exp.scarcityDays)||0);
  const poorest=Object.values(S.regions).filter(v=>v.pop>0).map(v=>v.civ?.last).filter(x=>x?.lastAlba===S.day&&Number.isFinite(x.foodFactor));
  return {regionId:r.id,startedDay:exp.startedDay,recordedDays:exp.recordedDays,
   popular,totalWork:work.reduce((sum,[,v])=>sum+Number(v),0),scarcityDays:scarcity,
   foodRule:food,foodOrigin:S.foodCustom?.origin?.name||null,
   currentFoodRatio:poorest.length?Math.min(...poorest.map(v=>Number(v.foodFactor))):null,
   pact:pact?{choice:pact.choice,name:pact.name,status:pact.status,kind:pact.kind}:null};
 },
 collectiveEvent(p){
  const ctx=p.context||this.collectiveContext();if(!ctx)return null;
  const named=ctx.popular.map(w=>ACTIVITIES[w.key]?.[0]?.toLocaleLowerCase('it-IT')||w.key);
  const workScene=ctx.popular.length>=2?`Nel corso delle lune, ${named[0]} e ${named[1]} hanno richiesto molte delle energie del campo. Ciascuno ha contribuito in modo diverso, e non tutti sono sempre stati in grado di fare la propria parte.`:
    ctx.popular.length===1?`Finora è stata soprattutto ${named[0]} a impegnare gli abitanti. Ma non tutti possono sostenere lo stesso lavoro, né affrontano le stesse difficoltà.`:
    `La comunità ha imparato a vivere insieme, anche se le persone non contribuiscono tutte nello stesso modo alle necessità del campo.`;
  const pact=ctx.pact?.choice;
  const pactScene=pact==='scorte_comuni'||pact==='condivisione_pari'?`Il Primo Patto ha riconosciuto che le provviste appartengono a tutti. Ora alcuni si domandano se basti dividerle secondo la regola stabilita o se debba essere protetta anche una parte minima per ciascuno.`:
   pact==='sostegno_adulti'||pact==='priorita_adulti'?`Il Primo Patto ha dato precedenza agli adulti quando il cibo scarseggia. È una regola ricordata da tutti, ma c'è chi teme che, nelle giornate peggiori, agli altri non rimanga neppure una piccola razione.`:
   pact==='tutela_locale'?`Il Primo Patto ha già mostrato che una consuetudine può limitare ciò che la comunità fa, come nel caso dell'animale protetto in una terra conosciuta. Ora la discussione riguarda invece ciò che ciascuno può aspettarsi dagli altri.`:
   pact?.startsWith('scorta_')?`Il Primo Patto ha insegnato a conservare una parte del cibo per il futuro. Ma anche davanti a un magazzino condiviso, non tutti sono certi di quanto debba essere garantito a chi resta in difficoltà.`:
   pact==='autonomia'?`Il Primo Patto ha lasciato alle persone maggiore libertà, senza imporre nuovi obblighi. Qualcuno desidera conservare quella scelta; altri pensano che nelle giornate difficili serva almeno un impegno condiviso.`:
   `La comunità ha già discusso delle proprie responsabilità. Rimane da capire quanto ciascuno debba poter contare sugli altri nelle giornate più difficili.`;
  const scarcityScene=ctx.scarcityDays>0?`La memoria conserva ${ctx.scarcityDays===1?'un’alba in cui il cibo non è bastato':`${ctx.scarcityDays} albe di scarsità`}. Le rinunce non sono state uguali per tutti.`:
   `Da quando il campo vive in queste terre, non è ancora stata registrata una vera scarsità. Eppure il timore che le riserve possano un giorno non bastare resta vivo nei discorsi.`;
  return {id:'one-and-many',title:'L’Uno e i Molti',text:`${workScene}\n\n${pactScene}\n\n${scarcityScene}\n\nQuando le provviste non basteranno, dobbiamo assicurare a tutti una parte iniziale, sostenere prima chi parte per la caccia, o lasciare che valgano soltanto le regole già stabilite?`,choices:[
   ['Nessuno sia lasciato senza una parte','Prima di applicare il diritto alimentare già riconosciuto, il campo cercherà di assicurare a ogni fascia una parte della razione necessaria. Solo il cibo rimasto seguirà le precedenze stabilite in passato.','comune','In scarsità: si destina prima a tutte le fasce fino al 35% del loro fabbisogno, nei limiti del cibo presente; il resto segue il diritto alimentare già in vigore. Nessun cibo aggiunto.'],
   ['Lasciare libertà alle famiglie','Non nascerà una nuova quota obbligatoria. Le famiglie potranno aiutarsi come preferiscono, senza che il campo stabilisca un altro vincolo sulle razioni. Restano validi gli accordi già presi.','autonomia','Nessuna modifica alla distribuzione effettiva: non esistono ancora inventari familiari o donazioni simulate. Precedente individualista.'],
   ['Nutrire prima chi va a caccia','Nelle albe di scarsità, chi è realmente assegnato alla caccia riceverà per primo il proprio sostentamento. Il cibo rimanente seguirà il diritto alimentare del Primo Patto.','reciprocita','Solo i cacciatori effettivamente assegnati in questa alba ricevono la prima razione; il resto segue il Primo Patto. Non modifica chi può cacciare o le direttive.'],
   ['Non fissare un nuovo obbligo','Il popolo conserva il Primo Patto e le regole sulle razioni già adottate. Saranno le esperienze successive a suggerire se occorra un altro accordo.','aperto','Nessuna nuova quota comune né modifica al diritto vigente; orientamento filosofico non determinato.']
  ]};
 },
 adoptCollective(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.collective)return 'La comunità ha già affrontato questa scelta formativa.';
  const names={comune:'Nessuno sia lasciato senza una parte',autonomia:'La libertà delle famiglie',reciprocita:'Chi caccia riceve la prima razione',aperto:'Nessun nuovo obbligo'};
  if(!Object.hasOwn(names,choice)||!ctx)return '';
  const orientations={comune:'collettivista',autonomia:'individualista',reciprocita:'equilibrio',aperto:null};
  const floor={comune:(S.unifiedCatalog?.events?.find(e=>e.id==='uno-molti')?.collectiveGuaranteePercent??35)/100,autonomia:0,reciprocita:0,aperto:0}[choice];
  const result=choice==='comune'?`Nasce una garanzia alimentare comune: nelle giornate di scarsità una prima parte delle provviste è ripartita fra tutte le fasce d'età; il resto continua a seguire «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». Non vengono alterate le direttive di lavoro.`:
   choice==='reciprocita'?`La comunità decide che chi viene realmente assegnato alla caccia riceva per primo la razione nei giorni di scarsità. Le altre persone continuano a seguire il diritto alimentare «${FoodDistributionEngine.label(FoodDistributionEngine.current())}». La consuetudine non impone la caccia né inventa provviste.`:
   choice==='autonomia'?`La comunità lascia alle famiglie la libertà di aiutarsi senza istituire una nuova quota alimentare obbligatoria. La distribuzione già adottata resta valida; non vengono simulate scorte private.`:
   `Non nasce una nuova garanzia sulle razioni. Il Primo Patto e gli accordi alimentari rimangono validi senza nuove restrizioni.`;
  const effect={type:choice==='reciprocita'?'priorita_cacciatori':floor>0?'garanzia_razione':'precedente',floor,priorRule:FoodDistributionEngine.current()};
  const outcome={id:'one-and-many',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,effect,status:'precedente',result};
  social.collectiveChoice=outcome;social.formative.collective=true;
  social.philosophy.individualism=orientations[choice];this.addPhilosophy('individualism',S.unifiedCatalog?.events?.find(e=>e.id==='uno-molti')?.philosophyPoints?.[choice]??{comune:2,autonomia:-2,reciprocita:0,aperto:0}[choice]);
  this.remember('filosofia-individuo-collettivo',`${names[choice]}. ${result}`);note('cronaca','L’Uno e i Molti',result,ctx.regionId);
  const exp=ExperienceEngine.ensure();
  exp.latestContext={day:S.day,description:'L’Uno e i Molti',justification:`Albe documentate ${ctx.recordedDays}; scarsità ${ctx.scarcityDays}; lavoro prevalente: ${ctx.popular.map(x=>`${x.key} ${x.amount.toFixed(2)}`).join('; ')||'non determinato'}; Primo Patto ${ctx.pact?.choice||'assente'}; diritto alimentare ${ctx.foodRule}; eccezione ${effect.type}; quota garantita ${floor*100}%.`};
  return result;
 },
 auditCollectiveChoice(){
  // Le nuove garanzie si applicano senza modificare direttive generali.
  // La verifica pre-v1.26 resta soltanto per i precedenti di vecchi salvataggi.
  const social=S.social=this.normalize(S.social),c=social.collectiveChoice;
  if(!c||c.status!=='precedente'||c.effect?.type!=='priorita_lavoro')return;
  if(!Object.entries(c.effect.priorities||{}).some(([k,v])=>Number(S.priorities[k])!==Number(v)))return;
  c.status='riformato';c.changedDay=S.day;
  const description=`Le direttive generali sono cambiate rispetto al vecchio accordo «${c.name}». La scelta culturale resta nella memoria.`;
  this.remember('riforma-uno-molti',description);note('cronaca','Un accordo di lavoro riveduto',description,c.origin?.regionId||null);
 },
 /* v1.17: Ultime tre occasioni formative. La memoria fornisce solo
    avvenimenti documentati; non fingiamo nemici umani, diplomazia, guerre
    o organi coercitivi che il motore non simula ancora. */
 forceContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure(),pastQuestions=(S.social?.questions||[]).filter(q=>['risolta','contestata','negoziazione','ritirata','attesa'].includes(q.status));
  const attacks=x.predatorIncidents||{};
  const dangers={lost:Math.max(0,Number(x.expeditions?.lost)||0),injured:Math.max(0,Number(x.expeditions?.injured)||0),
   missions:Math.max(0,Number(x.expeditions?.completed)||0),disputes:pastQuestions.length,
   encounters:Math.max(0,Number(attacks.encounters)||0),wounded:Math.max(0,Number(attacks.injured)||0),
   fatalities:Math.max(0,Number(attacks.dead)||0),expeditionFauna:Math.max(0,Number(attacks.expeditionEncounters)||0)};
  const kind=dangers.fatalities>0?'attacchi-fatali':dangers.wounded>0?'attacchi-feriti':dangers.encounters>0?'incontri-animali':
   dangers.lost>0?'perdite':dangers.injured>0?'feriti':dangers.expeditionFauna>0?'fauna-spedizioni':
   dangers.disputes>0?'controversia':dangers.missions>0?'viaggi':'quotidiano';
  return {regionId:r.id,kind,dangers,lastPredator:attacks.last||null,recordedDays:x.recordedDays,startedDay:x.startedDay,
    priorInstitution:S.social?.institution?.id||null,selection:S.social?.institution?.selection?.name||null};
 },
 forceEvent(p){
  const c=p.context||this.forceContext();if(!c)return null;
  const last=c.lastPredator,animal=last?.species?.toLowerCase()||'un animale pericoloso';
  const luogo=last?.location==='raccolta'?'durante la raccolta':last?.location==='caccia'?'durante la caccia':'vicino al campo';
  const scene=c.kind==='attacchi-fatali'?`Un incontro con ${animal} ${luogo} è costato una vita. Le persone ricordano chi non è tornato al focolare e discutono di come difendere il campo senza trasformare ogni paura in uno scontro.`:
   c.kind==='attacchi-feriti'?`Gli animali selvatici hanno già ferito alcuni abitanti, nei campi o durante le attività all’aperto. Il popolo ha imparato che la vicinanza dei predatori può diventare pericolosa, anche senza volerli inseguire. C'è chi chiede fermezza e chi propone maggiore prudenza.`:
   c.kind==='incontri-animali'?`Più volte gli abitanti hanno incontrato animali pericolosi nei dintorni del campo. Finora questi incontri non hanno causato feriti né morti, ma hanno fatto riflettere su come comportarsi quando una minaccia si avvicina.`:
   c.kind==='perdite'?`Le esplorazioni hanno lasciato un ricordo doloroso: non tutti coloro che partirono sono tornati. I pericoli delle terre sconosciute sono diventati parte della memoria comune.`:
   c.kind==='feriti'?`Alcuni esploratori sono rientrati feriti. Le loro esperienze ricordano che attraversare terre sconosciute può avere conseguenze concrete.`:
   c.kind==='fauna-spedizioni'?`Durante i viaggi, gli esploratori hanno dovuto decidere come comportarsi vicino ad animali pericolosi. Le storie riportate al campo riaprono la domanda su quando affrontare una minaccia e quando evitarla.`:
   c.kind==='controversia'?`La divisione degli incarichi ha già suscitato dissensi. Il popolo ha imparato che vivere insieme non significa desiderare sempre le stesse cose. E se un giorno un contrasto più grave mettesse in pericolo tutti?`:
   c.kind==='viaggi'?`I viaggi hanno fatto conoscere nuove terre e quanto possa essere fragile la sicurezza del campo. Alcuni vorrebbero rispondere ai pericoli con decisione; altri preferirebbero evitarli quando è possibile.`:
   `Le albe sono passate senza che il popolo ricordi uno scontro particolarmente grave. C'è però chi vorrebbe decidere in anticipo come comportarsi davanti a una minaccia.`;
  const heritage=c.selection?`\n\nQuando vennero riconosciute le guide, il popolo scelse questo criterio: «${c.selection}». Oggi non tutti ritengono che quella scelta debba decidere anche come affrontare i pericoli.`:'';
  return {id:'the-way-of-force',title:'La Via della Forza',text:`${scene}${heritage}\n\nQuando il pericolo arriverà vicino alle nostre case, come dovremo affrontarlo?`,choices:[
   ['Affrontare il pericolo con decisione','Il popolo riconosce la possibilità di opporsi con la forza a chi minaccia la comunità, accettando i rischi di uno scontro.','determinazione','Orientamento militarista +2. Non crea armi, milizie o vittorie automatiche.'],
   ['Evitare lo scontro quando possibile','È preferibile allontanarsi, cercare una soluzione pacifica o capire come evitare il pericolo. Resta possibile difendersi.','mediazione','Orientamento pacifista +2. Non rende innocua la fauna.'],
   ['Difendersi soltanto se non c’è altra via','Prima si cerca una strada sicura; quando questa manca, il popolo può affrontare la minaccia.','misura','Orientamento equilibrato. Nessuna modifica occulta ai rischi naturali.'],
   ['Decidere secondo ciò che accade','Nessuna risposta vale in ogni situazione. La comunità si riserva di giudicare i pericoli uno per uno.','aperto','Nessun orientamento generale aggiunto.']
  ]};
 },
 adoptForce(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.force)return 'Questo orientamento è già stato affrontato.';
  const names={determinazione:'Affrontare il pericolo con decisione',mediazione:'Evitare lo scontro quando possibile',misura:'Difendersi soltanto quando necessario',aperto:'Decidere secondo le circostanze'};
  if(!Object.hasOwn(names,choice)||!ctx)return '';
  const orientations={determinazione:'militarista',mediazione:'pacifista',misura:'equilibrio',aperto:null};
  const texts={determinazione:'La comunità riconosce la forza come una possibile risposta a minacce concrete.',
   mediazione:'Il popolo vuole evitare gli scontri quando possibile, senza rinunciare a difendersi.',
   misura:'La comunità preferisce la prudenza e ammette la forza quando non vede alternative.',
   aperto:'Il popolo sceglie di valutare ogni pericolo senza adottare un principio generale.'};
  const outcome={id:'the-way-of-force',choice,name:names[choice],day:S.day,orientation:orientations[choice],origin:ctx,result:texts[choice],status:'precedente',effect:{type:'precedente'}};
  social.forceChoice=outcome;social.formative.force=true;social.philosophy.force=orientations[choice];this.addPhilosophy('force',S.unifiedCatalog?.events?.find(e=>e.id==='via-forza')?.philosophyPoints?.[choice]??{determinazione:-2,mediazione:2,misura:0,aperto:0}[choice]);
  this.remember('filosofia-forza',`${names[choice]}. ${texts[choice]}`);note('cronaca','La Via della Forza',texts[choice],ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'La Via della Forza',justification:`Origine: ${ctx.kind}; incontri nel campo ${ctx.dangers.encounters}, feriti ${ctx.dangers.wounded}, morti ${ctx.dangers.fatalities}; incontri durante spedizioni ${ctx.dangers.expeditionFauna}; perdite in spedizione ${ctx.dangers.lost}, feriti ${ctx.dangers.injured}, controversie ${ctx.dangers.disputes}. Nessun nemico umano inventato.`};
  return texts[choice];
 },
 /* v1.28 — L'atteggiamento verso altre tribù nasce dai viaggi realmente
    documentati. Non si generano contatti umani, commerci, guerre o estranei.
    Conserviamo un proposito leggibile da futuri incontri, non un'azione fittizia. */
 foreignContext(){
  const r=this.inhabited();if(!r)return null;
  const x=ExperienceEngine.ensure();
  const expeditions=Math.max(0,Math.trunc(Number(x.expeditions?.completed)||0));
  const returns=Math.max(0,Math.trunc(Number(x.expeditions?.returned)||0));
  const expeditionLosses=Math.max(0,Math.trunc(Number(x.expeditions?.lost)||0));
  const journeys=Math.max(0,Math.trunc(Number(x.migrations?.completed)||0));
  const migrationLosses=Math.max(0,Math.trunc(Number(x.migrations?.lost)||0));
  const inhabited=Object.values(S.regions).filter(v=>(Number(v.pop)||0)>0);
  const knownPlaces=Object.values(S.regions).filter(v=>v.id!==r.id&&Number(v.known)>=1).length;
  // Una migrazione è una storia di un nuovo insediamento, distinta dal viaggio esplorativo.
  const kind=journeys>0?'migrazioni':expeditions>0?(returns>0?'spedizioni-rientrate':'spedizioni-perdute'):
   knownPlaces>0?'territori':'orizzonte';
  const neededKind=kind==='migrazioni'?'migrazione':'spedizione';
  const lastTravel=[...(x.significant||[])].reverse().find(e=>e.kind===neededKind&&e.regionId&&S.regions[e.regionId]);
  const lastPlace=lastTravel?.regionId||null;
  return {regionId:r.id,kind,knownPlaces,expeditions,returns,expeditionLosses,journeys,migrationLosses,
   inhabitedRegions:inhabited.length,lastPlace,recordStart:x.startedDay,recordedDays:x.recordedDays,contacts:0,
   source:'memoria_delle_esperienze'};
 },
 foreignEvent(p){
  const c=p.context||this.foreignContext();if(!c)return null;
  const place=c.lastPlace&&reg(c.lastPlace)?.nameKnown?displayName(c.lastPlace):null;
  let scene='';
  if(c.kind==='migrazioni'){
   scene=`Il popolo conosce ormai cosa significa lasciare un luogo e cercarne un altro. Alcuni abitanti hanno raggiunto nuove terre${place?`, anche verso ${place}`:''}, portando con sé le abitudini e i ricordi del campo.`;
   scene+=c.migrationLosses>0?' Non tutti sono sopravvissuti al cammino: i viaggi hanno insegnato anche la prudenza.':'';
   scene+=' Se noi abbiamo cercato una nuova casa, non è difficile immaginare che un giorno anche un’altra tribù possa mettersi in viaggio.';
  }else if(c.kind==='spedizioni-rientrate'){
   scene=`Chi è partito in esplorazione ha riportato notizie di terre oltre quelle frequentate ogni giorno${place?`, come ${place}`:''}. Le storie dei viaggiatori si mescolano ai racconti attorno ai fuochi.`;
   scene+=c.expeditionLosses>0?' Alcuni compagni non sono tornati, e il ricordo di quei viaggi invita a non prendere alla leggera ciò che si trova oltre il campo.':'';
   scene+=' Finora non ci sono racconti di incontri con altre tribù. Ma quanto ancora del mondo conosciamo davvero?';
  }else if(c.kind==='spedizioni-perdute'){
   scene='Alcuni gruppi hanno lasciato il campo per esplorare terre lontane, ma nessuno dei partecipanti registrati è tornato. Non sappiamo quali difficoltà abbiano incontrato, e nessuno può raccontare di aver visto altre tribù. La loro assenza fa discutere su come affrontare, un giorno, persone sconosciute.';
  }else if(c.kind==='territori'){
   scene='La comunità conosce l’esistenza di altre terre oltre quella in cui vive. Di questi luoghi non sa ancora tutto, e non ha incontrato altre tribù. Qualcuno si domanda se, oltre i territori conosciuti, altri focolari si accendano come i nostri.';
  }else{
   scene='Il campo e le terre vicine sono ancora quasi tutto il mondo che il popolo conosce. Eppure, quando si parla dei luoghi oltre l’orizzonte, nasce una domanda: e se un giorno incontrassimo un’altra tribù?';
  }
  const talk='C’è chi vorrebbe conoscere le loro storie e chi teme di mettere a rischio le nostre provviste e le persone del campo. Altri chiedono soltanto di non decidere prima di averli guardati negli occhi.';
  return {id:'beyond-our-borders',title:'Oltre i Nostri Confini',text:`${scene}\n\n${talk}\n\nSe incontrassimo un’altra tribù, quale atteggiamento dovremmo tenere?`,choices:[
   ['Ascoltare chi arriva','Vorremmo parlare con chi incontriamo, ascoltare le sue storie e valutare se possiamo aiutarci a vicenda. Fidarsi non significa dimenticare la prudenza.','apertura','Apertura +2. Proposito per un futuro contatto: dare spazio al dialogo. Nessuna tribù o risorsa viene creata.'],
   ['Avvicinarci con cautela','Prima di accogliere degli sconosciuti nel campo, cercheremo di capire chi sono, cosa desiderano e se rappresentano un pericolo.','prudenza','Orientamento prudente (0 punti). Proposito: prima osservare e valutare; nessun incontro viene simulato.'],
   ['Proteggere il nostro campo','Non apriremo facilmente il campo a chi non conosciamo. La sicurezza della comunità verrà prima dei rapporti con altre tribù, senza obbligarci ad attaccarle.','chiusura','Chiusura −2. Proposito: mantenere le distanze. Nessuna difesa o aggressione automatica.'],
   ['Decidere quando sarà il momento','Senza conoscere nessuno di loro, non vogliamo stabilire adesso una regola. Ogni eventuale incontro meriterà una decisione propria.','aperto','Orientamento ancora indefinito (0 punti). Nessuna politica di contatto applicata.']
  ]};
 },
 adoptForeign(choice,ctx){
  const social=S.social=this.normalize(S.social);
  if(social.formative.foreign)return 'Questo orientamento è già stato affrontato.';
  const options={
   apertura:{name:'Ascoltare chi arriva',orientation:'apertura',points:2,
    result:'Se incontreremo un’altra tribù, cercheremo prima di ascoltarla e di capire se può nascere un rapporto.',guidance:'dialogo'},
   prudenza:{name:'Avvicinarci con cautela',orientation:'prudente',points:0,
    result:'Prima di accogliere una tribù sconosciuta, vorremo comprenderne le intenzioni.',guidance:'osservazione'},
   chiusura:{name:'Proteggere il nostro campo',orientation:'chiusura',points:-2,
    result:'Terremo al riparo il campo e le provviste, senza aprirci facilmente a una tribù sconosciuta.',guidance:'distanza'},
   aperto:{name:'Decidere quando sarà il momento',orientation:null,points:0,
    result:'Non abbiamo stabilito una regola generale: giudicheremo un eventuale incontro quando accadrà.',guidance:'nessuna_regola'}
  };
  const selected=options[choice];if(!selected||!ctx)return '';
  const outcome={id:'beyond-our-borders',choice,name:selected.name,day:S.day,orientation:selected.orientation,
   origin:{...ctx},result:selected.result,status:'precedente',effect:{type:'precedente',futureEncounterGuidance:selected.guidance}};
  social.foreignChoice=outcome;social.formative.foreign=true;
  social.philosophy.openness=selected.orientation;this.addPhilosophy('openness',S.unifiedCatalog?.events?.find(e=>e.id==='confini')?.philosophyPoints?.[choice]??selected.points);
  this.remember('filosofia-esterni',`${selected.name}. ${selected.result}`);
  note('cronaca','Oltre i Nostri Confini',selected.result,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Oltre i Nostri Confini',
   justification:`Contesto ${ctx.kind}; regioni note oltre il campo ${ctx.knownPlaces}; spedizioni concluse ${ctx.expeditions}, partecipanti rientrati ${ctx.returns}, perduti ${ctx.expeditionLosses}; migrazioni ${ctx.journeys}, perdite ${ctx.migrationLosses}. Nessun contatto con altre tribù simulato.`};
  return selected.result;
 },
 /* v1.35 — La memoria non è una lista di priorità da sovrascrivere.
    Il popolo individua i patti che hanno ancora un'applicazione effettiva.
    Se ce n'è più di uno, la scelta dell'argomento spetta al giocatore. */
 traditionCandidates(){
  const soc=S.social||{},p=soc.firstPact||null,c=soc.collectiveChoice||null,x=ExperienceEngine.ensure(),list=[];
  const scarcity=Math.max(0,Number(x.scarcityDays)||0),inhabited=Object.values(S.regions).filter(r=>r.pop>0).sort((a,b)=>b.pop-a.pop);
  const ageScore=day=>Math.min(1.8,Math.log1p(Math.max(0,S.day-(Number(day)||S.day)))/5);
  if(S.foodCustom?.decided&&Object.hasOwn(FoodDistributionEngine.RULES,S.foodCustom.rule)){
   const rule=S.foodCustom.rule,chosen=Number(S.foodCustom.day)||p?.chosenDay||240;
   list.push({id:'razioni',kind:'razioni',title:'Il diritto alle razioni',
    current:FoodDistributionEngine.label(rule),description:`Quando il cibo manca, il campo segue l'accordo «${FoodDistributionEngine.label(rule)}». Le diverse età non ricevono necessariamente la stessa precedenza.`,
    rule,day:chosen,weight:2.4+ageScore(chosen)+Math.min(1.7,scarcity/48),
    evidence:`Regola delle razioni ${rule}; scelta all'alba ${chosen}; albe di scarsità registrate ${scarcity}.`});
  }
  const shared=c?.effect?.type==='garanzia_razione'?Number(c.effect.floor)||0:0;
  if(shared>0){const chosen=Number(c.day)||720;
   list.push({id:'garanzia',kind:'garanzia',title:'L’aiuto comune nei giorni difficili',
    current:`Prima parte delle razioni fino al ${Math.round(shared*100)}% del fabbisogno`,
    description:`Con «L’Uno e i Molti» il popolo ha deciso che nessuna fascia d'età debba essere esclusa senza aver prima tentato di distribuire un aiuto comune. Solo il cibo che resta segue il diritto alimentare precedente.`,
    floor:shared,day:chosen,weight:2.8+ageScore(chosen)+Math.min(1.8,scarcity/36),
    evidence:`Garanzia realmente applicata ${shared*100}%; albe di scarsità ${scarcity}.`});
  }
  if(c?.effect?.type==='priorita_cacciatori'){
   const chosen=Number(c.day)||720;
   list.push({id:'cacciatori',kind:'cacciatori',title:'Il primo pasto a chi caccia',
    current:'Cacciatori attivi nutriti per primi',description:'Quando il cibo scarseggia, chi viene assegnato oggi alla caccia mangia prima. Il Primo Patto regola le altre razioni.',
    day:chosen,weight:3.35+ageScore(chosen)+Math.min(1.5,scarcity/35),
    evidence:`Priorità alimentare dei cacciatori attiva; scarsità documentata ${scarcity} albe.`});
  }
  for(const kind of WORK_NAMES){const mode=WorkCustom.rule(kind);if(mode==='tutti')continue;
   const name=ACTIVITIES[kind]?.[0]||kind,entry=(S.workCustom?.history||[]).filter(x=>x.kind===kind).at(-1),chosen=Number(entry?.day)||S.day;
   list.push({id:'lavoro:'+kind,kind:'accesso_lavoro',job:kind,mode,
    title:`Chi può svolgere ${name.toLowerCase()}`,current:WorkCustom.descriptions[mode],
    description:`La consuetudine vigente per ${name.toLowerCase()} è «${WorkCustom.descriptions[mode].toLowerCase()}». Non crea o cancella persone, ma limita le assegnazioni quotidiane.`,
    day:chosen,weight:3.0+ageScore(chosen),evidence:`Regola ${kind} = ${mode}.`});
  }
  const stockRegion=inhabited.find(r=>effectivePolicy(r.id)!=='libero');
  if(stockRegion){const policy=effectivePolicy(stockRegion.id),chosen=Number(S.stockTradition?.originDay)||p?.chosenDay||3;
   list.push({id:'scorte',kind:'scorte',title:'La custodia delle provviste',
    current:StockEngine.label(policy),policy,regionId:stockRegion.id,day:chosen,
    description:`Il campo di ${displayName(stockRegion.id)} segue la pratica «${StockEngine.label(policy)}». Nelle stagioni previste una parte delle provviste viene custodita per il futuro; se la politica lo permette, durante l’inverno può tornare disponibile.`,
    weight:2.2+ageScore(chosen)+Math.min(1.5,scarcity/55),
    evidence:`Politica effettiva ${policy} in ${stockRegion.id}; albe di scarsità ${scarcity}.`});
  }
  if(p?.effect?.type==='caccia_locale'){
   const e=p.effect,r=e.regionId&&reg(e.regionId),value=r?.local?.hunt?.[e.species];
   if(r&&Number(value)===Number(e.priority??0)){const history=x.species?.[e.species];
    list.push({id:'tutela',kind:'tutela',title:'La protezione di un animale',current:Number(e.priority??0)===0?`La caccia a ${e.species} è vietata in ${displayName(e.regionId)}`:`La caccia a ${e.species} ha priorità locale ${e.priority} in ${displayName(e.regionId)}`,
     regionId:e.regionId,species:e.species,day:Number(p.chosenDay)||180,
     description:`Fin dal Primo Patto, la comunità ha stabilito una priorità di caccia locale ${e.priority??0} per ${e.species} in ${displayName(e.regionId)}. La specie e la terra rimangono quelle della promessa originaria.`,
     weight:3.1+ageScore(p.chosenDay)+Math.min(.8,(Number(history?.activeDays)||0)/30),
     evidence:`Divieto locale applicato a ${e.species} in ${e.regionId}; override venatorio ${e.priority??0}.`});
   }
  }
  const weights=S.unifiedCatalog?.events?.find(e=>e.id==='peso-scelta')?.traditionWeights||{};
  for(const t of list)t.weight+=weights[t.kind]??0;
  return list.sort((a,b)=>b.weight-a.weight||a.id.localeCompare(b.id,'it'));
 },
 traditionContext(focusId=null){
  const r=this.inhabited();if(!r)return null;
  const choices=this.traditionCandidates(),id=focusId||S.social?.traditionFocus?.id||choices[0]?.id||null;
  const target=choices.find(v=>v.id===id)||choices[0]||null;
  return {regionId:r.id,recordedDays:ExperienceEngine.ensure().recordedDays,scarcityDays:ExperienceEngine.ensure().scarcityDays||0,
   candidates:choices.map(v=>({...v})),target:target?{...target}:null,
   institution:S.social?.institution?.name||null,firstPact:S.social?.firstPact?.name||null};
 },
 traditionFocusEvent(p){
  const ctx=p.context||this.traditionContext();if(!ctx)return null;
  const subjects=(ctx.candidates||[]).slice(0,15);
  if(!subjects.length)return this.traditionEvent({context:ctx});
  return {id:'tradition-focus',title:'Il Peso delle Tradizioni',
   text:`Da molte lune il popolo porta con sé le decisioni prese dai suoi predecessori. Alcune sono diventate parte della vita quotidiana: il modo di dividere il cibo, custodire le provviste o mantenere una rinuncia.

Non tutte queste scelte possono essere ridiscusse nello stesso momento. Attorno ai fuochi si domanda quale accordo meriti, oggi, di essere ricordato e messo alla prova.

Di quale usanza parlerà prima la comunità?`,
   choices:subjects.map(v=>[v.title,v.description,v.id,`Consuetudine applicata: ${v.current}. ${v.evidence} Punteggio di rilevanza: ${v.weight.toFixed(2)}.`])};
 },
 chooseTraditionFocus(id){
  const ctx=this.traditionContext(),found=ctx?.candidates?.find(v=>v.id===id);
  if(!found)return 'La comunità non ritrova questo accordo fra quelli ancora in vigore.';
  S.social=this.normalize(S.social);S.social.traditionFocus={id,day:S.day,title:found.title};
  return `Il popolo sceglie di discutere «${found.title}». Ora dovrà decidere se continuare a seguirlo, rivederlo oppure lasciarne immutato il ricordo.`;
 },
 traditionChanges(target){
  if(!target)return {adapt:null,reform:null};
  if(target.kind==='cacciatori'){
   const conf=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.hunterReform;
   const describe=v=>v>0?`Sostituire la precedenza dei cacciatori assegnati con una quota comune fino al ${v}% del fabbisogno per fascia, limitata alle scorte reali. Il resto segue il Primo Patto.`:'Rimuovere la precedenza dei cacciatori assegnati: tutta la distribuzione torna al diritto alimentare del Primo Patto.';
   const action=v=>({type:v>0?'garanzia_razione':'precedente',floor:v/100,text:describe(v)});
   return {adapt:action(conf?.adapt??15),reform:action(conf?.reform??0)};
  }
  if(target.kind==='accesso_lavoro'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.workReform;
   const adapt=config?.adapt??(target.mode==='nessuno'?'maschi':'tutti'),reform=config?.reform??'tutti';
   const activity=ACTIVITIES[target.job]?.[0]?.toLowerCase()||target.job;
   return {adapt:{rule:adapt,text:`Per ${activity}, la comunità propone: ${WorkCustom.descriptions[adapt].toLowerCase()}. Le direttive numeriche rimangono invariate.`},
    reform:{rule:reform,text:`Per ${activity}, la comunità propone: ${WorkCustom.descriptions[reform].toLowerCase()}. Le direttive numeriche rimangono invariate.`}};
  }
  if(target.kind==='razioni'){
   const adapt=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.rationReform?.adapt??({pari:'fragili',adulti:'pari',giovani:'fragili',fragili:'giovani'}[target.rule]);
   const defaults={adapt:{pari:'fragili',adulti:'pari',giovani:'fragili',fragili:'giovani'},reform:{pari:'giovani',adulti:'fragili',giovani:'pari',fragili:'pari'}};
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.rationReform;
   const reform=config?.reform??defaults.reform[target.rule];
   return {adapt:{rule:adapt,text:`Modificare l'accordo sulle razioni: durante una scarsità verrà applicata la regola «${FoodDistributionEngine.label(adapt)}». Il cibo disponibile resterà lo stesso.`},
    reform:{rule:reform,text:`Riconoscere un nuovo diritto alimentare al posto del precedente: «${FoodDistributionEngine.label(reform)}». Chi riceverà la prima razione cambierà davvero.`}};
  }
  if(target.kind==='garanzia'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.guaranteeReform;
   const next=config?config.adapt/100:(target.floor>=.30?.15:.35),reformed=config?config.reform/100:0;
   return {adapt:{floor:next,text:`Adeguare l'aiuto comune: prima delle altre precedenze si tenterà di destinare a ogni fascia fino al ${Math.round(next*100)}% del proprio fabbisogno, se il cibo basta.`},
    reform:{floor:reformed,text:reformed>0?`Rimodulare la garanzia comune fino al ${Math.round(reformed*100)}% del fabbisogno per fascia, nei limiti delle scorte disponibili. Il resto continua a seguire il diritto alimentare vigente.`:'Rinunciare alla garanzia comune preliminare. Le provviste torneranno a essere distribuite soltanto secondo il diritto alimentare precedentemente riconosciuto.'}};
  }
  if(target.kind==='scorte'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.stockReform;
   const choose=policy=>StockEngine.known(policy)?policy:'libero';
   const adapt=choose(config?.adapt??'libero'),reform=choose(config?.reform??'libero');
   return {adapt:{regionId:target.regionId,policy:adapt,text:`Nel campo di ${displayName(target.regionId)} si adotterà «${StockEngine.label(adapt)}». La nuova regola usa solo tecniche già conosciute e non modifica le scorte fisiche né gli altri campi.`},
    reform:{policy:reform,text:`La politica generale diventerà «${StockEngine.label(reform)}». Le eccezioni regionali restano sotto il controllo del giocatore. Nessuna risorsa sarà creata.`}};
  }
  if(target.kind==='tutela'){
   const config=S.unifiedCatalog?.events?.find(e=>e.id==='peso-riforma')?.protectionReform;
   const adapt=config&&Object.hasOwn(config,'adapt')?config.adapt:4;
   const reform=config&&Object.hasOwn(config,'reform')?config.reform:null;
   const describe=p=>p===null?'tornerà a seguire le direttive generali':p===0?'sarà vietata alla caccia':`avrà priorità locale ${p}`;
   return {adapt:{priority:adapt,text:`In ${displayName(target.regionId)}, ${target.species} ${describe(adapt)}. Le altre specie e terre non cambiano.`},
    reform:{priority:reform,text:`In ${displayName(target.regionId)}, ${target.species} ${describe(reform)}. Il patto originario rimarrà nella memoria.`}};
  }
  return {adapt:null,reform:null};
 },
 traditionEvent(p){
  const ctx=p.context||this.traditionContext();if(!ctx)return null;
  const t=ctx.target,actions=this.traditionChanges(t),scene=t?
   `Fra gli accordi tramandati, il popolo torna a parlare di «${t.title}». ${t.description}\n\nLa sua origine appartiene alle albe passate, ma la regola è ancora riconoscibile nella vita di oggi. Alcuni desiderano mantenerla; altri pensano che le nuove condizioni chiedano un cambiamento.`:
   `Il popolo ricorda i propri primi accordi, ma nessuna delle disposizioni concrete affrontate finora risulta ancora applicata come allora. Restano la memoria di quelle decisioni e il modo in cui hanno insegnato a vivere insieme.`;
  const scarcity=ctx.scarcityDays>0?`Nel frattempo ci sono state ${ctx.scarcityDays} albe in cui il cibo non è bastato per tutti. Sono esperienze che rendono più difficile decidere cosa conservare.`:
   `Anche senza aver registrato una scarsità in queste terre, la comunità conosce il valore degli accordi nati dalla necessità.`;
  return {id:'weight-of-traditions',title:'Il Peso delle Tradizioni',
   text:`${scene.replaceAll('\\n','\n')}\n\n${scarcity}\n\nQuale posto dovrà avere questa scelta nella vita delle generazioni che verranno?`,choices:[
    ['Custodire ciò che ci è stato tramandato',t?`Continuare a seguire «${t.title}», senza cambiare la regola che il popolo ha riconosciuto.`:'Ricordare le decisioni precedenti e cercare di custodirne il significato.','custodire','Nessuna modifica alle regole operative. Orientamento conservatore.'],
    ['Adattare l’accordo ai bisogni di oggi',actions.adapt?.text||'Riconoscere che le antiche scelte possono essere adattate, senza cambiare ciò che non è più in vigore.','adattare',actions.adapt?`Modifica effettiva della consuetudine «${t.title}».`:'Solo precedente culturale, nessuna modifica numerica.'],
    ['Scegliere una strada diversa',actions.reform?.text||'Riconoscere che gli accordi possono essere sostituiti quando non sono più adatti alla vita del campo.','riformare',actions.reform?`Modifica effettiva della consuetudine «${t.title}».`:'Solo precedente culturale, nessuna modifica numerica.'],
    ['Rimandare una decisione generale','Conservare per ora le regole attuali, lasciando che le generazioni successive tornino a discuterne quando ne sentiranno la necessità.','aperto','Nessuna direttiva modificata; orientamento filosofico non determinato.']
   ]};
 },
 adoptTradition(choice,ctx){
  let social=S.social=this.normalize(S.social);
  if(social.formative.tradition)return 'Il popolo ha già affrontato questa riflessione.';
  if(!ctx||!['custodire','adattare','riformare','aperto'].includes(choice))return '';
  // Un vecchio salvataggio può contenere il contesto della v1.34: in tal caso
  // ricostruiamo soltanto accordi che esistono davvero, senza inventare dati.
  let t=ctx.target||null;
  if(t){t=this.traditionCandidates().find(v=>v.id===t.id)||null;}
  const acts=this.traditionChanges(t),change=choice==='adattare'?acts.adapt:choice==='riformare'?acts.reform:null;
  const names={custodire:'Custodire gli accordi',adattare:'Adattare una consuetudine',riformare:'Riformare gli accordi',aperto:'Attendere prima di cambiare'};
  const orientations={custodire:'conservatrice',adattare:'moderatamente riformatrice',riformare:'riformatrice',aperto:null};
  let effect={type:'precedente'},consequence='';
  if(choice==='custodire')consequence=t?`Il popolo continua a custodire «${t.title}». La regola rimane in vigore, con i suoi benefici e i suoi sacrifici.`:'Il popolo decide di rispettare la memoria degli accordi precedenti, senza imporre nuove direttive.';
  if(choice==='aperto')consequence='La comunità non impone alcun cambiamento: le consuetudini attuali rimangono in vigore, e ciascuna potrà essere discussa quando sarà necessario.';
  if(change&&t?.kind==='cacciatori'){
   const old=social.collectiveChoice?.effect?.type;
   if(old==='priorita_cacciatori'){
    social.collectiveChoice.effect={type:change.type,...(change.floor?{floor:change.floor}:{}),priorRule:FoodDistributionEngine.current()};
    social.collectiveChoice.status='riformato';social.collectiveChoice.changedDay=S.day;
    effect={type:'riforma_priorita_cacciatori',from:old,to:change.type};
    consequence=change.type==='precedente'?`La precedenza dei cacciatori viene abolita. La distribuzione torna a seguire il Primo Patto.`:`La precedenza dei cacciatori viene sostituita da una prima quota comune fino al ${Math.round(change.floor*100)}%; il cibo rimanente segue il Primo Patto.`;
    // Mantiene la memoria nutrizionale media di tutte le persone, anche dopo la riforma.
   }
  }else if(change&&t?.kind==='accesso_lavoro'){
   // Il solo proprietario dei permessi e' WorkCustom: niente mutazioni parallele.
   // L'accesso alle attivita' inesistenti o non sbloccate resta vietato.
   if(WORK_NAMES.includes(t.job)&&WorkCustom.modes.includes(change.rule)&&S.unlocked?.[t.job]){
    const old=WorkCustom.rule(t.job);
    if(old!==change.rule&&WorkCustom.change(t.job,change.rule,true)){
     // WorkCustom.remember normalizza S.social: riaggancia il nuovo stato.
     social=S.social;
     effect={type:'riforma_accesso_lavoro',job:t.job,from:old,to:change.rule};
     consequence=`La consuetudine su ${ACTIVITIES[t.job]?.[0]?.toLowerCase()||t.job} cambia: ${WorkCustom.descriptions[change.rule].toLowerCase()}. Le direttive e la popolazione non vengono alterate.`;
    }
   }
  }else if(change&&t?.kind==='razioni'){
   const before=S.foodCustom.rule;S.foodCustom.rule=change.rule;S.foodCustom.lastReformDay=S.day;
   effect={type:'riforma_razioni',from:before,to:change.rule};
   consequence=`Il popolo modifica il diritto alle razioni: da «${FoodDistributionEngine.label(before)}» passa a «${FoodDistributionEngine.label(change.rule)}». Quando il cibo scarseggerà, cambierà chi riceve per primo le provviste; nessun cibo viene creato.`;
  }else if(change&&t?.kind==='garanzia'){
   const c=social.collectiveChoice,old=Number(c?.effect?.floor)||0;
   if(c?.effect?.type==='garanzia_razione'){
    c.effect={...c.effect,floor:change.floor,type:change.floor>0?'garanzia_razione':'precedente'};
    c.status='riformato';c.changedDay=S.day;
    effect={type:'riforma_garanzia_razione',from:old,to:change.floor};
    consequence=change.floor>0?`La quota di aiuto comune cambia: ora si cercherà di garantire fino al ${Math.round(change.floor*100)}% del fabbisogno di ogni fascia, nei limiti del cibo disponibile. Il diritto alle razioni preesistente continuerà a regolare ciò che resta.`:
     'La comunità rinuncia alla quota preliminare comune. Il diritto alimentare precedente continua a stabilire come distribuire tutto il cibo disponibile.';
   }
  }else if(change&&t?.kind==='scorte'){
   if(choice==='adattare'){
    const r=reg(change.regionId);
    if(r){if(!r.local)r.local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};r.local.policy=change.policy;
     effect={type:'riforma_scorte_locale',regionId:r.id,from:t.policy,to:change.policy};
     consequence=`In ${displayName(r.id)} si applicherà «${StockEngine.label(change.policy)}»; gli altri campi continueranno a seguire le rispettive direttive. Le quantità conservate non sono create né cancellate.`;}
   }else{
    const old=S.policy;S.policy=change.policy;
    if(old==='libero'&&reg(t.regionId)){if(!reg(t.regionId).local)reg(t.regionId).local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};reg(t.regionId).local.policy=change.policy;}
    effect={type:'riforma_scorte',from:old,to:change.policy};
    consequence='Il popolo cambia la politica generale delle scorte in «${StockEngine.label(change.policy)}», conservando le eccezioni territoriali. Nessuna provvista è creata o cancellata.';
   }
  }else if(change&&t?.kind==='tutela'){
   const r=reg(t.regionId);
   if(r){if(!r.local)r.local={priorities:{},harvest:{},hunt:{},extraction:{},policy:null};if(!r.local.hunt)r.local.hunt={};
    if(choice==='adattare'){if(change.priority===null)delete r.local.hunt[t.species];else r.local.hunt[t.species]=change.priority;effect={type:'riforma_caccia',regionId:t.regionId,species:t.species,priority:change.priority};
     consequence=`In ${displayName(t.regionId)}, la priorità di caccia locale di ${t.species} diventa ${change.priority===null?'quella generale':change.priority}. Fuori da quella terra, le direttive rimangono invariate.`;}
    else{if(change.priority===null)delete r.local.hunt[t.species];else r.local.hunt[t.species]=change.priority;effect={type:'riforma_caccia',regionId:t.regionId,species:t.species,priority:change.priority};
     consequence=`La priorità locale di ${t.species} in ${displayName(t.regionId)} diventa ${change.priority===null?'quella generale':change.priority}. Le altre terre non cambiano.`;}
   }
  }
  if(!consequence)consequence='Il popolo riconosce che anche gli accordi più antichi possono cambiare. Nessuna regola che non sia realmente in vigore viene modificata.';
  if(effect.type!=='precedente'){
   const p=social.firstPact;
   if(p&&((t.kind==='tutela'&&p.effect?.type==='caccia_locale')||(t.kind==='scorte'&&p.effect?.type==='sblocco_scorte')||(t.kind==='razioni'&&p.effect?.type==='ripartizione_alimentare'&&p.effect.rule===effect.from))){
    p.status='riformato';p.changedDay=S.day;
    for(const custom of social.customs||[])if(custom.id==='first-pact'){custom.status='riformato';custom.changedDay=S.day;}
   }
   social.customs.push({id:'tradition-reform-v135',day:S.day,name:`Revisione di ${t.title.toLocaleLowerCase('it-IT')}`,kind:'riforma di consuetudine',origin:'Il Peso delle Tradizioni',status:'precedente',effect:{...effect}});
  }
  const outcome={id:'weight-of-traditions',choice,name:names[choice],day:S.day,orientation:orientations[choice],
   origin:{...ctx,target:t},target:t?{id:t.id,title:t.title,current:t.current,day:t.day}:null,
   status:'precedente',effect,result:consequence};
  social.traditionChoice=outcome;social.formative.tradition=true;social.traditionFocus=null;
  social.philosophy.tradition=orientations[choice];this.addPhilosophy('tradition',{custodire:-2,adattare:1,riformare:2,aperto:0}[choice]);
  this.remember('filosofia-tradizione',`${names[choice]}. ${consequence}`);
  note('cronaca','Il Peso delle Tradizioni',consequence,ctx.regionId);
  ExperienceEngine.ensure().latestContext={day:S.day,description:'Il Peso delle Tradizioni',
   justification:`Oggetto ${t?.id||'nessun accordo ancora operativo'}; esperienza ${ctx.recordedDays} albe, scarsità ${ctx.scarcityDays||0}; scelta ${choice}; effetto ${effect.type}; alternative disponibili ${(ctx.candidates||[]).map(x=>x.id).join(', ')}.`};
  return consequence;
 },
 auditFirstPact(){const social=S.social=this.normalize(S.social),p=social.firstPact;
  if(!p||p.status!=='precedente')return;
  const e=p.effect||{};
  const undone=e.type==='priorita_lavoro'&&(Number(S.priorities.raccolta)!==1||Number(S.priorities.caccia)!==1)||
   e.type==='caccia_locale'&&reg(e.regionId)&&Number(reg(e.regionId).local?.hunt?.[e.species])!==Number(e.priority??0);
  if(!undone)return;
  p.status='riformato';p.changedDay=S.day;
  if(Array.isArray(social.customs))for(const c of social.customs)if(c.id===p.id){c.status='riformato';c.changedDay=S.day;}
  const words=`Le direttive sono cambiate rispetto a «${p.name}». Il primo patto resta nella memoria, ma la sua regola operativa non è più applicata come allora.`;
  this.remember('riforma-primo-patto',words);note('cronaca','Una consuetudine riveduta',words,e.regionId||null);
 },
 adjustMorale(delta,cause='Reazione sociale'){
  if(!Number.isFinite(Number(delta))||!delta)return 0;
  const before=CivEngine.worldMorale();
  for(const r of Object.values(S.regions))if(r.pop>0){const c=CivEngine.ensure(r);c.morale=clamp(c.morale+delta,0,100);}
  S.morale=CivEngine.worldMorale();
  const applied=S.morale-before;
  const n=v=>Number(v).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const sign=applied>0?'+':applied<0?'−':'';
  this.remember('morale',`${cause}: Morale ${n(before)} → ${n(S.morale)} (${sign}${n(Math.abs(applied))} punti effettivi).`);
  return applied;
 },
 resolve(p,i,ch){if(p.eventId==='stock-first-memory')return StockEngine.choose(ch[2]);
  if(p.eventId==='food-rights'){const map=S.unifiedCatalog?.events?.find(e=>e.id==='primo-boccone')?.foodChoiceRules;return FoodDistributionEngine.choose(map?.[ch[2]]??ch[2]);}if(p.eventId==='first-voice'){this.adoptInstitution(ch[2]);return ch[1];}if(p.eventId==='institution-selection')return this.adoptInstitutionSelection(ch[2]);
  if(p.eventId==='beyond-visible'){return this.adoptBelief(ch[2],p.context);}
  if(p.eventId==='first-pact'){return this.adoptFirstPact(ch[2],p.context);}
  if(p.eventId==='one-and-many'){return this.adoptCollective(ch[2],p.context);}
  if(p.eventId==='the-way-of-force'){return this.adoptForce(ch[2],p.context);}
  if(p.eventId==='beyond-our-borders'){return this.adoptForeign(ch[2],p.context);}
  if(p.eventId==='tradition-focus'){return this.chooseTraditionFocus(ch[2]);}
  if(p.eventId==='weight-of-traditions'){return this.adoptTradition(ch[2],p.context);}
  return ch[1]||'';
 },
 activationDay(id,defaultDay){return S.unifiedCatalog?.events?.find(e=>e.id===id)?.nativeStartDay??defaultDay;},
 tick(){const social=S.social=this.normalize(S.social);
  if(S.pending||S.expeditionReports?.length||populations()<=0)return false;
  this.auditFirstPact();this.auditCollectiveChoice();
  if(!S.stockTradition?.originDone&&S.day>=this.activationDay('memoria-scorte',3)){S.pending={kind:'social',eventId:'stock-first-memory'};note('decisioni','La fame alle nostre spalle','La comunità impara a confrontare le politiche delle scorte e delle cure: tutte le riserve saranno selezionabili dopo la decisione.');return true;}
  if(!social.formative.institution&&!EventLab.institutionPilotReady()&&S.day>=this.activationDay('prima-voce',12)&&S.day<=3600){S.pending={kind:'social',eventId:'first-voice'};
   note('decisioni','La Prima Voce','La comunità deve riconoscere una prima forma di coordinamento.');return true;}
  // Anche una vecchia partita può completare la nuova scelta, senza cambiare la guida già scelta.
  if(social.formative.institution&&!social.formative.institutionSelection&&social.institution?.id&&!EventLab.institutionPilotReady()){
   S.pending={kind:'social',eventId:'institution-selection',institutionId:social.institution.id};
   note('decisioni','Il riconoscimento delle guide','La comunità deve stabilire quale qualità riconoscere nelle proprie guide.');return true;
  }
  if(social.formative.institution&&!social.formative.religion&&S.day>=Math.max(this.activationDay('oltre-visibile',100),(social.institution?.chosenDay||12)+30)&&S.day<=3600){
   const ctx=this.religiousContext();
   if(ctx){const exp=ExperienceEngine.ensure();exp.latestContext={day:S.day,description:`Oltre il Visibile · ${ctx.subject||ctx.species||'Stagioni'}`,justification:`Tema ${ctx.theme||ctx.kind}. ${ctx.technicalReason||ctx.observed||''} Selezione casuale ponderata: ${(ctx.selection?.chosenWeight||0).toFixed(2)} su ${(ctx.selection?.totalWeight||0).toFixed(2)}; candidati: ${(ctx.selection?.candidates||[]).map(c=>c.theme+' '+c.weight.toFixed(2)).join(', ')}.`};S.pending={kind:'social',eventId:'beyond-visible',context:ctx};
    note('decisioni','Oltre il Visibile','La comunità riflette sul significato di una propria esperienza del mondo naturale.',ctx.regionId);return true;}
  }
  if(social.formative.religion&&!social.formative.customs&&S.day>=Math.max(this.activationDay('primo-patto',180),(social.religiousOrigin?.day||100)+35)&&S.day<=3600){
   const ctx=this.firstPactContext();if(ctx){S.pending={kind:'social',eventId:'first-pact',context:ctx};
    note('decisioni','Il Primo Patto','La comunità è chiamata a riconoscere la prima responsabilità o consuetudine condivisa.',ctx.regionId);return true;}
  }
  if(social.formative.customs&&!S.foodCustom?.decided&&S.day>=Math.max(this.activationDay('primo-boccone',240),(social.firstPact?.chosenDay||180)+35)&&populations()>0){
   S.pending={kind:'social',eventId:'food-rights'};
   note('decisioni','A chi dare il primo boccone','La comunità è chiamata a riconoscere come condividere il cibo quando le provviste non bastano.');return true;
  }
  if(social.formative.customs&&!social.formative.collective&&S.day>=Math.max(this.activationDay('uno-molti',720),(social.firstPact?.chosenDay||180)+90)&&S.day<=3600){
   const ctx=this.collectiveContext();if(ctx){S.pending={kind:'social',eventId:'one-and-many',context:ctx};
    note('decisioni','L’Uno e i Molti','La comunità riflette sul rapporto fra libertà individuale e responsabilità comuni.',ctx.regionId);return true;}
  }
  if(social.formative.collective&&!social.formative.foreign&&S.day>=Math.max(this.activationDay('confini',1800),(social.collectiveChoice?.day||720)+90)&&S.day<=3600){
   const ctx=this.foreignContext();if(ctx){S.pending={kind:'social',eventId:'beyond-our-borders',context:ctx};
    note('decisioni','Oltre i Nostri Confini','La comunità decide come vorrebbe comportarsi con altre tribù, se le incontrasse.',ctx.regionId);return true;}
  }
  if(social.formative.foreign&&!social.formative.force&&S.day>=Math.max(this.activationDay('via-forza',2880),(social.foreignChoice?.day||1800)+90)&&S.day<=3600){
   const ctx=this.forceContext();if(ctx){S.pending={kind:'social',eventId:'the-way-of-force',context:ctx};
    note('decisioni','La Via della Forza','La comunità riflette sulle minacce reali già incontrate e su come affrontarle in futuro.',ctx.regionId);return true;}
  }
  if(social.formative.foreign&&social.formative.force&&!social.formative.tradition&&S.day>=Math.max(this.activationDay('peso-riforma',3150),(social.forceChoice?.day||2880)+90,(social.foreignChoice?.day||1800)+90)&&S.day<=3600){
   const ctx=this.traditionContext();if(ctx){const choose=ctx.candidates.length>1&&!social.traditionFocus;
    S.pending={kind:'social',eventId:choose?'tradition-focus':'weight-of-traditions',context:ctx};
    note('decisioni','Il Peso delle Tradizioni','La comunità torna a discutere gli accordi che ancora guidano la sua vita.',ctx.regionId);return true;}
  }
  return false;
 },
 event(p){if(p?.eventId==='stock-first-memory')return StockEngine.event();if(p?.eventId==='food-rights')return FoodDistributionEngine.event();if(p?.eventId==='first-voice')return this.firstVoiceEvent();if(p?.eventId==='institution-selection')return this.institutionSelectionEvent(p);if(p?.eventId==='beyond-visible')return this.beyondVisibleEvent(p);if(p?.eventId==='first-pact')return this.firstPactEvent(p);if(p?.eventId==='one-and-many')return this.collectiveEvent(p);if(p?.eventId==='the-way-of-force')return this.forceEvent(p);if(p?.eventId==='beyond-our-borders')return this.foreignEvent(p);if(p?.eventId==='tradition-focus')return this.traditionFocusEvent(p);if(p?.eventId==='weight-of-traditions')return this.traditionEvent(p);return null;}
};
const MILESTONES={}; // gli eventi sociali usano lo stato persistente, non le date fisse


/* v1.43 — Adattatore esplicito per pacchetti JSON dell'Atlante v2.
 * Nessuna valutazione di JavaScript da JSON, nessun accesso a path arbitrari.
 * Gli eventi legacy continuano a essere gestiti dal motore originale.
 */
