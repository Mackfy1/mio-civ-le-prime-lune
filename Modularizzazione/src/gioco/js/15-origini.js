const OriginEngine={
  chooseHomeland(w){
    const r=WorldGen.rng(w.seed+'|patria|2');
    const choices=w.defs.map(d=>{
      const m=w.model[d.id],comm=m.resources.commestibile,land=m.resources.legname;
      const renewal=EXCEL_REGION_MODEL.terrain[m.terreno].commestibile*(m.areaKm2/1000)*(EXCEL_REGION_MODEL.climateMultiplier[m.clima]||.1);
      const water=(d.waterType&&d.waterType!=='Nessuna')?1:0;
      const score=Math.log1p(comm.stock)/9+Math.min(1,renewal/70)*.48+Math.min(1,land.stock/100)*.16+water*.31+
        Math.min(1,(m.collegamenti||[]).length/4)*.15-(m.clima==='Artico'?.32:0)-(m.terreno==='Deserto'?.22:0);
      // Non bastano scorte ereditate: il territorio deve poter offrire sostentamento.
      const viable=comm.stock>=45&&renewal>=4&&land.stock>=1&&((water>0)||(d.rainfall>=24));
      return {id:d.id,score,viable,climate:m.clima};
    }).filter(x=>x.viable).sort((a,b)=>b.score-a.score);
    const climatic=choices.filter(x=>x.climate===w.climateTheme);
    const available=climatic.length?climatic:choices.length?choices:w.defs.map(d=>({id:d.id,score:w.model[d.id].resources.commestibile.stock,viable:false})).sort((a,b)=>b.score-a.score);
    const best=available[0].score;
    const pool=available.filter(x=>x.score>=best-.52).slice(0,Math.max(1,Math.ceil(available.length*.4)));
    return pool[Math.floor(r()*pool.length)].id;
  },
  prepareWorld(w){
    const chosen=this.chooseHomeland(w),swap={r1:chosen,[chosen]:'r1'};
    const translate=id=>swap[id]||id;
    const defs=w.defs.map(d=>({...d,id:translate(d.id),neighbors:d.neighbors.map(translate),known:d.id===chosen?3:0,pop:d.id===chosen?40:0}));
    for(const d of defs){
      const n=Number(d.id.slice(1));
      if(d.id==='r1'){
        d.name='Terra dei Primi Fuochi '+n;
        d.namingTheme='cultural';d.namingReason='La patria storica di questa comunità';
      }else{d.name=d.name.replace(/\s+\d+$/, ' '+n);}
      d.unknown=`Regione ${n} sconosciuta`;
    }
    defs.sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)));
    const model={};for(const [id,m] of Object.entries(w.model))model[translate(id)]={...m,excelId:Number(translate(id).slice(1)),collegamenti:m.collegamenti.map(translate)};
    const fauna={};for(const [id,animals] of Object.entries(w.faunaInitial))fauna[String(Number(translate('r'+id).slice(1)))]=animals;
    const hazard={};for(const [id,value] of Object.entries(w.hazard))hazard[translate(id)]=value;
    w.defs=defs;w.model=model;w.faunaInitial=fauna;w.hazard=hazard;
    w.rivers=(w.rivers||[]).map(path=>path.map(translate));
    w.homelandSource=chosen;
    return w;
  },
  eligible(w){
    const home=w.defs[0],neighbors=home.neighbors||[],packs=w.faunaInitial;
    const dangerous=neighbors.filter(id=>Number(w.hazard[id])>=.25);
    const source=packs['1']||{},eligibleHerds=[];
    for(const [name,count] of Object.entries(source)){
      const species=EXCEL_FAUNA_MODEL.species[name];
      if(!species||species.dieta==='Carnivoro'||species.quotaAnimale>0||count<50||species.resaCibo<.9)continue;
      for(const target of neighbors){const dest=w.model[target];if(EXCEL_FAUNA_MODEL.climateCompatibility[name]?.[dest.clima])eligibleHerds.push({name,target,count});}
    }
    return {dangerous,herds:eligibleHerds,curiosity:neighbors.length>0};
  },
  assign(w,requested='auto'){
    if(w.mode!=='procedurale')return {id:'nuove-terre',name:'La ricerca di nuove terre',target:null};
    const eligible=this.eligible(w),r=WorldGen.rng(w.seed+'|origini|2');
    const options=['nuove-terre','oltre-orizzonte'];
    if(eligible.dangerous.length)options.push('esploratori');
    if(eligible.herds.length)options.push('mandrie');
    const id=options.includes(requested)?requested:options[Math.floor(r()*options.length)];
    const origin={id,target:null,species:null,transfer:0,seen:false};
    if(id==='esploratori')origin.target=eligible.dangerous[Math.floor(r()*eligible.dangerous.length)];
    if(id==='mandrie'){
      const herd=eligible.herds[Math.floor(r()*eligible.herds.length)],count=Math.max(1,Math.floor(herd.count*(.25+r()*.15)));
      const from=w.faunaInitial['1'],toKey=String(Number(herd.target.slice(1))),to=w.faunaInitial[toKey];
      const moved=Math.min(from[herd.name]-1,count);
      if(moved>0){from[herd.name]-=moved;to[herd.name]=(to[herd.name]||0)+moved;
       const dest=w.defs.find(d=>d.id===herd.target);if(!dest.fauna.includes(herd.name))dest.fauna.push(herd.name);
       origin.species=herd.name;origin.transfer=moved;origin.target=herd.target;
       const home=w.defs[0];home.fauna=[herd.name,...home.fauna.filter(n=>n!==herd.name)];
      }
    }
    return origin;
  },
  title(o){return ({esploratori:'Gli esploratori che non tornano',mandrie:'Le mandrie oltre le colline','nuove-terre':'La ricerca di nuove terre','oltre-orizzonte':'Oltre l’orizzonte'})[o?.id]||'La terra dei primi fuochi';},
  description(o){if(!o)return '';
    const start=def('r1'),biome=start?.type?.toLowerCase()||'territorio',climate=start?.climate?.toLowerCase()||'mutevole';
    const opening=`Da molte stagioni il popolo vive in queste terre di ${biome}, sotto un clima ${climate}. Conosce i luoghi attorno ai suoi fuochi e ha imparato a trarne sostentamento.`;
    if(o.id==='esploratori')return `${opening} Due esploratori sono partiti verso le terre confinanti e non sono ancora tornati. La comunità non sa se siano in difficoltà o semplicemente in ritardo. Non esiste alcuna certezza sul loro destino; un'altra spedizione sarebbe una scelta rischiosa, non un obbligo.`;
    if(o.id==='mandrie')return `${opening} Nelle ultime stagioni una parte delle mandrie di ${o.species} si è allontanata lungo un percorso che si perde oltre i confini conosciuti. Gli animali rimasti sono meno numerosi. Dove siano arrivati davvero non è ancora noto agli abitanti.`;
    if(o.id==='oltre-orizzonte')return `${opening} Talvolta qualcuno osserva il limite delle terre familiari e si domanda cosa si trovi oltre. La curiosità non nasce dalla fame, ma dal desiderio di conoscere.`;
    return `${opening} La vita qui è possibile, ma la comunità sa che oltre i confini conosciuti possono esistere altre terre. Alcuni vorrebbero comprenderne le possibilità, senza essere costretti ad abbandonare i propri fuochi.`;
  },
  activate(){
    const o=S.origin;if(!o||o.activated)return;
    o.activated=true;
    // FIX40: il prologo degli esploratori è solo narrativo. Nessuna coorte, scorta o spedizione viene alterata.
    S.social=SocialEngine.normalize(S.social);
    SocialEngine.remember('origine',this.title(o)+'. '+this.description(o));
  },
  show(){if(S.origin)S.origin.seen=true;return false;
  }
};

const TutorialPreference40={
 key:'miociv:tutorial-enabled',
 enabled(){try{return localStorage.getItem(this.key)!=='false';}catch(_){return true;}},
 set(value){try{localStorage.setItem(this.key,value?'true':'false');}catch(_){}},
 apply(){if(!this.enabled()&&S?.tutorials?.engine){const t=S.tutorials.engine;t.skipped=true;t.completed=false;t.activeModule=null;t.currentStep=0;}}
};
const TutorialEngine={
 version:1,
 steps(){const tutorial=S.unifiedCatalog?.events?.find(e=>e.id==='tutorial-iniziale'&&e.presentation==='guided-panel'&&Array.isArray(e.tutorialSteps));return tutorial?.tutorialSteps?.map(x=>({...x}))||[];},
 state(){return S.tutorials.engine;},
 applyAction(action){document.querySelectorAll('.tutorial-focus').forEach(x=>x.classList.remove('tutorial-focus'));const selectors={'highlight-time':'.time-controls','highlight-directives':'.left-panel','highlight-stocks':'#foodBtn','highlight-map':'#mapWrap','highlight-chronicle':'.right-panel'};const el=document.querySelector(selectors[action]);if(el)el.classList.add('tutorial-focus');},
 start(replay=false){if(!TutorialPreference40.enabled()){this.applyAction('');return false;}const t=this.state();if(!replay&&(t.completed||t.skipped))return false;S.speed=0;t.activeModule='interface';t.currentStep=replay?0:Math.max(0,t.currentStep||0);save(true);this.show();return true;},
 show(){const t=this.state(),steps=this.steps();if(!steps.length){announce('Tutorial non disponibile nel catalogo Atlante.');return false;}const step=steps[Math.min(t.currentStep,steps.length-1)],last=t.currentStep>=steps.length-1;this.applyAction(step.action);openModal(modalShell('GUIDA INIZIALE · '+(t.currentStep+1)+' / '+steps.length,step.title,`<p>${esc(step.text)}</p><div class="notice">La guida non fa avanzare il tempo e non applica effetti alla simulazione.</div><div class="modal-actions"><button class="btn-outline" id="tutorialSkip">Salta la guida</button>${t.currentStep>0?'<button class="btn-outline" id="tutorialPrevious">Indietro</button>':''}<button class="btn-main" id="tutorialNext">${last?'Apri le Politiche e termina':'Continua'}</button></div>`));},
 next(){const t=this.state(),steps=this.steps();if(t.currentStep<steps.length-1){t.currentStep++;save(true);this.show();return;}t.modules.interface='completed';t.modules.stocks='completed';t.completed=true;t.skipped=false;t.activeModule=null;const finalAction=steps[steps.length-1]?.action;t.currentStep=0;if(S.stockTradition)S.stockTradition.originDone=true;save(true);closeModal();if(finalAction==='open-policies')showPolicies(true);announce('Guida completata. Puoi riaprirla dalle Impostazioni.');},
 previous(){const t=this.state();t.currentStep=Math.max(0,t.currentStep-1);save(true);this.show();},
 skip(){if(!confirm('Saltare la guida iniziale? Potrai riaprirla dalle Impostazioni.'))return;const t=this.state();t.skipped=true;t.completed=false;t.activeModule=null;t.currentStep=0;save(true);closeModal();announce('Guida saltata. Puoi riaprirla dalle Impostazioni.');},
 resume(){if(!TutorialPreference40.enabled())return false;const t=this.state();if(t.activeModule==='interface'&&!t.completed&&!t.skipped){this.show();return true;}return false;},
 unlock(module){const t=this.state();if(t.modules[module]==='locked')t.modules[module]='available';save(true);}
};
const WorldGen={
 version:1,
 seedHash(seed){let h=2166136261>>>0;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;}return h||1;},
 rng(seed){let a=this.seedHash(seed);return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};},
 between(r,a,b){return a+(b-a)*r();},
 pick(r,items){return items[Math.floor(r()*items.length)];},
 // Clipping di Voronoi: partizione contigua in 30 poligoni (6 colonne x 5 righe).
 cut(poly,site,other){const mx=(site.x+other.x)/2,my=(site.y+other.y)/2,nx=other.x-site.x,ny=other.y-site.y;
  const inside=p=>(p.x-mx)*nx+(p.y-my)*ny<=1e-7;
  const f=p=>(p.x-mx)*nx+(p.y-my)*ny;
  const output=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);
   if(ia)output.push(a);
   if(ia!==ib){const fa=f(a),fb=f(b),t=fa/(fa-fb);output.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
  }return output;
 },
 polygonArea(poly){let n=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];n+=a.x*b.y-b.x*a.y;}return Math.abs(n)/2;},
 polygonCenter(poly){let sum=0,x=0,y=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],cross=a.x*b.y-b.x*a.y;sum+=cross;x+=(a.x+b.x)*cross;y+=(a.y+b.y)*cross;}if(Math.abs(sum)<1e-8)return poly[0];return {x:x/(3*sum),y:y/(3*sum)};},
 makeSites(r){const sites=[];for(let j=0;j<5;j++)for(let i=0;i<6;i++)sites.push({x:120+i*170+this.between(r,-38,38),y:104+j*128+this.between(r,-29,29)});
  // La regione r1 è l'insediamento di partenza, posizionato nell'entroterra.
  sites.unshift(sites.splice(2+2*6,1)[0]);return sites;
 },
 makeGeometry(r){const sites=this.makeSites(r),outer=[{x:48,y:48},{x:1052,y:48},{x:1052,y:687},{x:48,y:687}];
  const polys=sites.map((p,i)=>sites.reduce((poly,other,j)=>i===j?poly:this.cut(poly,p,other),outer));
  const centers=polys.map(p=>this.polygonCenter(p)),neighbors=sites.map(()=>new Set());
  // Adiacenza geometrica: un lato comune fra due celle di Voronoi, non la vicinanza arbitraria.
  for(let i=0;i<polys.length;i++)for(let k=0;k<polys[i].length;k++){
   const a=polys[i][k],b=polys[i][(k+1)%polys[i].length],length=Math.hypot(b.x-a.x,b.y-a.y);
   if(length<1)continue;const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
   if(mid.x<48.1||mid.x>1051.9||mid.y<48.1||mid.y>686.9)continue;
   const dist=p=>(p.x-mid.x)**2+(p.y-mid.y)**2;const own=dist(sites[i]);let match=-1,best=Infinity;
   for(let j=0;j<sites.length;j++)if(j!==i){const d=dist(sites[j]);if(Math.abs(d-own)<best){match=j;best=Math.abs(d-own);}}
   if(match>=0&&best<2){neighbors[i].add(match);neighbors[match].add(i);}
  }
  return {sites,polys,centers,neighbors:neighbors.map(s=>[...s].sort((a,b)=>a-b)),areas:polys.map(p=>this.polygonArea(p))};
 },
 // Catalogo onomastico ambientale: il nome nasce dal tratto dominante realmente presente.
 nameCatalog:{
  bases:{Prateria:['Praterie','Distese','Campi','Terre Erbose','Piane Verdi'],Pianura:['Pianure','Piane','Terre Aperte','Grandi Piane','Distese'],Collina:['Colline','Dossi','Alture','Terre Ondulate','Colline Basse'],Montagna:['Monti','Vette','Creste','Cime','Gole'],Deserto:['Terre Aride','Deserti','Distese Aride','Pietraie','Terre Secche'],Tundra:['Terre Fredde','Tundre','Distese Bianche','Terre Gelate','Piane del Gelo'],Palude:['Acquitrini','Paludi','Terre Sommerse','Pantani','Acque Basse'],Costa:['Coste','Rive','Litorali','Promontori','Sponde']},
  generic:{Prateria:['del Vento Lungo','delle Erbe Alte','dell’Orizzonte Verde','del Cielo Immenso','delle Erbe Ondeggianti','dei Semi Volanti','delle Radure Infinite','del Silenzio Verde'],Pianura:['dell’Orizzonte','dei Lunghi Passi','del Cielo Aperto','del Sole Basso','dei Sentieri Diritti','dei Grandi Spazi','della Terra Scura','del Silenzio Aperto'],Collina:['dei Dolci Pendii','delle Creste Verdi','dei Sentieri Curvi','delle Valli Nascoste','dei Mille Dossi','della Terra Rossa','delle Radure','del Lungo Tramonto'],Montagna:['delle Alte Vette','delle Creste Spezzate','delle Cime Gemelle','delle Pareti Grigie','delle Rocce Eterne','delle Gole Profonde','dei Picchi Solitari','del Silenzio Alto'],Deserto:['del Sole Bianco','delle Pietre Rosse','del Vento Secco','del Silenzio','dell’Orizzonte Tremante','delle Dune','delle Crepe Profonde','del Miraggio'],Tundra:['del Silenzio Bianco','del Vento Gelato','delle Lunghe Notti','del Sole Pallido','della Brina','del Gelo Profondo','delle Pietre Grigie','delle Ombre Blu'],Palude:['delle Acque Scure','delle Canne Alte','delle Nebbie','del Fango Profondo','delle Radici Sommerse','delle Pozze Silenziose','delle Isole Verdi','Senza Sentiero'],Costa:['delle Acque Verdi','delle Onde Lunghe','del Vento Salato','delle Rocce Bianche','delle Baie Nascoste','del Mare Ruggente','dei Promontori','dell’Orizzonte Marino']},
  water:['delle Grandi Acque','delle Acque Ruggenti','dei Mille Ruscelli','delle Sorgenti','delle Fonti Nascoste','dei Laghi Profondi','delle Acque Lucenti','delle Confluenze','del Grande Fiume','dei Fiumi Gemelli','delle Cascate Bianche','delle Cascate Gemelle','delle Grandi Cascate','dei Torrenti','del Fragore delle Acque','della Fonte Madre','delle Acque Sospese','dei Laghi Silenziosi','del Fiume Nascente','delle Mille Fonti'],
  seasonalWater:['delle Pozze Rare','delle Acque Brevi','delle Piogge Perdute','dei Ruscelli Stagionali','dei Letti Prosciugati','delle Fonti Incerte','delle Acque Nascoste','delle Piogge Brevi','delle Pozze Solitarie','del Fiume Interrotto'],
  forest:['del Bosco Senza Fine','dei Mille Tronchi','delle Querce Antiche','degli Alberi Giganti','delle Ombre Verdi','della Selva Profonda','dei Boschi Ininterrotti','delle Radici Antiche','della Grande Foresta','dei Boschi Oscuri','delle Chiome Verdi','delle Radure Nascoste','dei Boschi delle Nebbie','delle Alte Fronde','della Foresta Antica'],
  grass:['delle Erbe Alte','delle Erbe Ondeggianti','dei Pascoli Verdi','dei Pascoli Senza Fine','delle Erbe Dorate','dei Prati Aperti','del Verde Orizzonte','delle Distese Verdi','delle Erbe Dolci','del Grande Pascolo','dei Prati del Sole','delle Erbe Argentate','del Mare d’Erba','dei Prati Fioriti','dei Pascoli Lontani'],
  sparse:['della Terra Spoglia','degli Alberi Solitari','delle Erbe Rare','delle Radici Secche','dei Campi Vuoti','delle Piante Tenaci','dei Rami Secchi','della Terra Nuda','delle Erbe Spezzate','degli Arbusti Spinosi','degli Ultimi Alberi','delle Erbe Pallide'],
  cold:['del Gelo Lungo','delle Notti Fredde','della Brina','del Vento Gelato','delle Acque Fredde','del Sole Pallido','delle Ombre Blu','del Disgelo','delle Pietre Gelate','delle Nebbie Gelate'],
  arid:['del Sole Bianco','del Calore Immobile','del Vento Secco','della Polvere','del Cielo Ardente','delle Pietre Calde','delle Ombre Corte','delle Piogge Rare','della Terra Screpolata','del Miraggio'],
  wet:['delle Lunghe Piogge','delle Nebbie','delle Nubi Basse','delle Acque Cadenti','dei Cieli Grigi','delle Piogge Incessanti','della Terra Bagnata','della Bruma','delle Acque Diffuse','del Vento Umido'],
  routes:['dei Passi','dei Grandi Passaggi','dei Sentieri Incrociati','delle Molte Vie','dei Sentieri Convergenti','dei Valichi','del Cammino Lungo','dei Passaggi Nascosti','delle Piste Antiche','del Grande Crocevia','dei Cammini Aperti','delle Vie Tortuose','dei Passaggi Stretti','della Strada Naturale','dei Sentieri di Pietra'],
  unknownFauna:['delle Grandi Orme','delle Impronte Profonde','degli Zoccoli','delle Tracce Incrociate','delle Tane','dei Sentieri Animali','dei Branchi Lontani','delle Mandrie Selvatiche','delle Corna','dei Passaggi Calpestati','delle Bestie Invisibili','delle Grida Lontane','degli Ululati','delle Tane Nascoste','delle Piste Selvatiche'],
  species:{Topo:['delle Mille Tane','dei Topi','delle Piccole Orme','dei Sentieri Sotterranei'],Coniglio:['dei Conigli','delle Tane Basse','dei Lunghi Salti','delle Orecchie Alte'],Cervo:['dei Cervi','delle Grandi Corna','dei Palchi Ramificati','dei Branchi Silenziosi'],Capra:['delle Capre','delle Creste Cornute','degli Zoccoli Alti','delle Corna Bianche'],Cavallo:['dei Cavalli','delle Criniere al Vento','degli Zoccoli Veloci','del Grande Galoppo'],Bisonte:['dei Bisonti','delle Mandrie Pesanti','degli Zoccoli Profondi','del Tuono delle Mandrie'],Cinghiale:['dei Cinghiali','delle Zanne','delle Tane nel Fango','dei Sentieri Scavati'],Mucca:['delle Mandrie Lente','delle Grandi Mandrie','dei Pascoli Cornuti','delle Mucche Selvatiche'],Renna:['delle Renne','delle Corna del Gelo','delle Mandrie Bianche','dei Palchi Gelati'],Cammello:['dei Cammelli','delle Lunghe Carovane','delle Gobbe Lontane','delle Bestie delle Dune'],Gazzella:['delle Gazzelle','dei Balzi Veloci','delle Corna Sottili','delle Corse Lontane'],Elefante:['degli Elefanti','delle Grandi Orme','dei Giganti Grigi','delle Zanne Bianche'],Mammut:['dei Mammut','dei Giganti Lanosi','delle Zanne Ricurve','delle Mandrie del Gelo'],Lupo:['dei Lupi','degli Ululati','dei Branchi Grigi','dei Lupi del Crepuscolo'],Volpe:['delle Volpi','delle Code Rosse','delle Tane Astute','delle Volpi delle Nebbie'],Orso:['degli Orsi','delle Grandi Tane','delle Bestie Solitarie','degli Orsi del Bosco'],'Gatto selvatico':['dei Gatti Selvatici','delle Orme Silenziose','degli Occhi nella Notte','delle Ombre Feline'],Ghepardo:['dei Ghepardi','delle Corse Fulminee','delle Ombre Veloci','dei Predatori Dorati'],Leopardo:['dei Leopardi','delle Ombre Maculate','dei Predatori delle Rocce','dei Leopardi Silenziosi'],Leone:['dei Leoni','dei Ruggiti','delle Criniere','dei Leoni del Sole']},
  poetic:{water:['Acque Ruggenti','Mille Ruscelli','Acque Sospese','Il Fiume Nascente'],forest:['Bosco Senza Fine','Ombre Verdi','Radici Profonde','La Selva Profonda'],grass:['Vento sulle Erbe','Il Mare d’Erba','Cielo Aperto','Pascoli Senza Fine'],fauna:['Le Grandi Orme','Terra delle Tane','Mandrie del Tramonto','Creste Cornute'],cold:['Silenzio Bianco','Orme nel Gelo','Il Grande Disgelo','Le Ombre Blu'],arid:['Vento di Polvere','Pietre del Sole','La Terra Spoglia','Il Passo Silenzioso']}
 },
 namingThemes(q,natural,entries,model){
  const max=k=>natural[k]?.max||0,fill=k=>max(k)>0?(natural[k].stock/max(k)):0,area=Math.max(1,model.areaKm2),themes=[];
  const add=(key,score,reason,pool)=>{if(score>0)themes.push({key,score,reason,pool});};
  const waterScore=q.water==='Fiume'||q.water==='Lago'||q.water==='Estuario'||q.water==='Zona umida'?95:q.water==='Corso stagionale'?48:0;
  add('water',waterScore*.55,q.type==='Montagna'?'Cascate, torrenti e acque che scendono dai versanti hanno segnato il paesaggio':'La presenza evidente delle acque ha segnato il paesaggio',q.water==='Corso stagionale'?this.nameCatalog.seasonalWater:this.nameCatalog.water);
  const woodRel=max('legname')/Math.max(1,area),forageRel=max('foraggio')/Math.max(1,area);
  add('forest',clamp(woodRel/1.5,0,1)*75*fill('legname'),'Le estese aree alberate sono il tratto più memorabile della regione',this.nameCatalog.forest);
  add('grass',clamp(forageRel/1000,0,1)*70*fill('foraggio'),'Le grandi distese erbose dominano il paesaggio',this.nameCatalog.grass);
  add('sparse',(1-clamp((woodRel/1.5+forageRel/1000)/2,0,1))*58,'La scarsità della vegetazione e il terreno scoperto caratterizzano la regione',this.nameCatalog.sparse);
  add('cold',q.climate==='Artico'?82:q.climate==='Freddo'?58:0,'Il gelo e i venti freddi hanno segnato il viaggio',this.nameCatalog.cold);
  add('arid',q.climate==='Arido'?82:q.wet<22?54:0,'L’aridità, la polvere e il sole dominano queste terre',this.nameCatalog.arid);
  add('wet',q.wet>72?65:0,'Piogge, nebbie e umidità dominano il paesaggio',this.nameCatalog.wet);
  add('routes',clamp((model.collegamenti?.length||0)-2,0,5)*4+(model.risorseTerritoriali?.esplorabilita||0)*8,'I numerosi passaggi naturali rendono la regione un luogo di cammini',this.nameCatalog.routes);
  const fauna=Object.entries(entries).map(([name,count])=>({name,count,density:count/area})).sort((a,b)=>b.density-a.density),top=fauna[0];
  if(top){const exceptional=clamp(Math.log10(1+top.density)*28,12,88),knownBySight=top.density>=1||top.count>=500;add(knownBySight&&this.nameCatalog.species[top.name]?'species':'fauna',exceptional,knownBySight?`La presenza eccezionale di ${top.name} ha reso la regione immediatamente riconoscibile`:'Orme, tane e passaggi animali sono diffusi in tutta la regione',knownBySight&&this.nameCatalog.species[top.name]?this.nameCatalog.species[top.name]:this.nameCatalog.unknownFauna);}
  add('generic',38,'La forma stessa del territorio ha suggerito il nome',this.nameCatalog.generic[q.type]||[]);return themes.sort((a,b)=>b.score-a.score);
 },
 chooseRegionName(q,natural,entries,model,used,r,index){
  const themes=this.namingThemes(q,natural,entries,model),best=themes[0],second=themes[1]?.score||0,bases=this.nameCatalog.bases[q.type]||['Terre'],candidates=[];
  for(const t of themes.slice(0,5))for(const suffix of t.pool){for(const base of bases)candidates.push({name:`${base} ${suffix}`,score:t.score,reason:t.reason,theme:t.key});}
  const poeticPool=this.nameCatalog.poetic[best?.key]||[];if(best&&best.score>second*1.35)for(const name of poeticPool)candidates.unshift({name,score:best.score+8,reason:best.reason,theme:best.key});
  const available=candidates.filter(x=>!used.has(x.name)),band=available.filter(x=>x.score>=(available[0]?.score||0)-8).slice(0,12),choice=this.pick(r,band.length?band:available)||{name:`${bases[0]} dell’Orizzonte`,reason:'La forma del territorio ha suggerito il nome',theme:'generic'};used.add(choice.name);return choice;
 },
 // Indici regionali coerenti con le tipologie già previste in Mappa/Calcoli.
 generate(seed){const canonical=String(seed||'').trim().slice(0,64)||'MONDO-1',r=this.rng(canonical),geometry=this.makeGeometry(r),n=geometry.sites.length;
  const theme=this.pick(r,['Temperato','Temperato','Freddo','Tropicale','Arido']);
  const relief=(x,y)=>Math.max(0,1-Math.abs(x-(450+50*Math.sin(y/130)))/235)*.68+Math.max(0,1-Math.abs((y-280)+.34*(x-450))/170)*.33;
  const raw=geometry.sites.map((p,i)=>{
   const high=relief(p.x,p.y)+this.between(r,-.12,.12),wet=clamp(this.between(r,-8,8)+44+26*Math.sin(p.x/210)+16*Math.cos(p.y/160)-22*high+(theme==='Arido'?-28:theme==='Tropicale'?23:0),4,100);
   const north=(370-p.y)/300;const temp=(theme==='Tropicale'?1.1:theme==='Freddo'?-1.0:theme==='Arido'?.35:0)-north*.58-high*.95+this.between(r,-.12,.12);
   let climate=temp<-.95?'Artico':temp<-.36?'Freddo':temp>.72?'Tropicale':wet<24?'Arido':'Temperato';
   let type=high>.74?'Montagna':high>.49?'Collina':wet<19&&high<.48&&theme!=='Freddo'?'Deserto':wet>76&&high<.29?'Palude':((p.x<225||p.x>865)&&high<.43&&wet>23)?'Costa':wet>45?'Pianura':'Prateria';
   if(climate==='Artico'&&type==='Pianura')type='Tundra';
   const fertility=clamp(Math.round(30+wet*.5-high*21+(type==='Pianura'?17:type==='Palude'?8:type==='Deserto'?-25:0)+this.between(r,-9,9)),5,100);
   return {high,wet,climate,type,fertility,water:'Nessuna',river:false};
  });
  // v1.48: nessun bioma, fiume o risorsa imposti al primo territorio.
  // Fiumi regionali: percorsi fra territori contigui, dalle alture a un bordo basso.
  const riverPaths=[],sources=raw.map((d,i)=>({i,h:d.high})).filter(o=>o.h>.47).sort((a,b)=>b.h-a.h).slice(0,4);
  for(const source of sources.slice(0,Math.max(1,Math.min(3,sources.length)))){
   let cur=source.i,path=[cur],seen=new Set(path);
   for(let step=0;step<9;step++){
    const opts=geometry.neighbors[cur].filter(j=>!seen.has(j));if(!opts.length)break;
    opts.sort((a,b)=>(raw[a].high+Math.min(geometry.sites[a].x-48,1052-geometry.sites[a].x,geometry.sites[a].y-48,687-geometry.sites[a].y)/280*.15)-(raw[b].high+Math.min(geometry.sites[b].x-48,1052-geometry.sites[b].x,geometry.sites[b].y-48,687-geometry.sites[b].y)/280*.15));
    const next=opts[0];if(raw[next].high>raw[cur].high+.13)break;
    raw[cur].water='Fiume';raw[cur].river=true;cur=next;seen.add(cur);path.push(cur);
    if(raw[cur].type==='Costa'||Math.min(geometry.sites[cur].x-48,1052-geometry.sites[cur].x,geometry.sites[cur].y-48,687-geometry.sites[cur].y)<95)break;
   }
   if(path.length>1){raw[cur].water=raw[cur].type==='Costa'?'Estuario':'Fiume';raw[cur].river=true;riverPaths.push(path.map(i=>'r'+(i+1)));}
  }
  for(let i=0;i<n;i++)if(!raw[i].river){const q=raw[i];if(q.type==='Palude')q.water='Zona umida';else if(q.wet>65&&q.high<.24&&r()<.30)q.water='Lago';else if(q.wet>32&&r()<.19)q.water='Corso stagionale';}
  const totalArea=geometry.areas.reduce((a,b)=>a+b,0),models={},defs=[],faunaInitial={},hazard={},usedNames=new Set();
  const smallAnimals={Topo:35000,Coniglio:9500,'Lepre Artica':6000,Volpe:110,'Gatto selvatico':85};
  const herbByTerrain={Prateria:['Cavallo','Bisonte','Cervo','Coniglio','Topo','Mucca'],Pianura:['Cervo','Coniglio','Topo','Mucca','Cinghiale','Capra'],Collina:['Capra','Cervo','Cinghiale','Coniglio','Topo'],Montagna:['Capra','Cervo','Coniglio','Topo'],Deserto:['Cammello','Gazzella','Topo','Capra'],Tundra:['Renna','Lepre Artica'],Palude:['Cinghiale','Coniglio','Topo','Cervo'],Costa:['Cinghiale','Coniglio','Topo','Capra']};
  const carnByTerrain={Prateria:['Lupo','Volpe','Gatto selvatico'],Pianura:['Lupo','Volpe','Gatto selvatico'],Collina:['Lupo','Volpe','Orso'],Montagna:['Lupo','Orso'],Deserto:['Ghepardo','Gatto selvatico'],Tundra:['Lupo'],Palude:['Volpe','Gatto selvatico'],Costa:['Volpe','Leopardo']};
  for(let i=0;i<n;i++){
   const id='r'+(i+1),q=raw[i],area=Math.round(30000*geometry.areas[i]/totalArea),ter=EXCEL_REGION_MODEL.terrain[q.type],ratio=area/1000;
   const climateFill={Temperato:1,Tropicale:1.08,Freddo:.74,Arido:.42,Artico:.25}[q.climate]||1,waterFill=q.water==='Nessuna'?.82:q.water==='Corso stagionale'?.92:q.water==='Fiume'||q.water==='Lago'||q.water==='Zona umida'?1.08:1,rainFill=clamp(.25+.75*q.wet/70,.18,1.08),fertilityFill=clamp(.35+.65*q.fertility/70,.22,1.08),resourceBias={commestibile:1,foraggio:1,legname:q.type==='Deserto'?.55:q.type==='Tundra'?.6:1,medicinale:q.type==='Tundra'?1.18:1};
   const natural=Object.fromEntries(Object.entries(ter).map(([key,daily])=>{const max=Math.round(daily*90*ratio*100)/100,ecology=clamp((.38*rainFill+.34*fertilityFill+.18*climateFill+.10*waterFill)*resourceBias[key],.08,1),variation=this.between(r,.86,1.14),fill=clamp(.12+.72*ecology*variation,.08,.94);return [key,{max,stock:Math.round(max*fill*100)/100}];}));
   const profile=EXCEL_CIV_MODEL.terrain[q.type],mineralFactor=profile.materiali*(q.high>.5?1.15:1);
   const deposits={};for(const [metal,p] of Object.entries({rame:.32,stagno:.22,ferro:.40})){
    const find=r()<(p+(q.high>.38?.19:0))?Math.round(this.between(r,850,8800)*ratio*mineralFactor):0;
    deposits[metal]={stock:find,accessibilita:find?Number(clamp(profile.accessibilita*this.between(r,.45,.95),.1,.9).toFixed(3)):0,scoperto:false};
   }
   models[id]={excelId:i+1,areaKm2:area,terreno:q.type,clima:q.climate,piovosita:Math.round(q.wet),fertilita:q.fertility,stagioneIniziale:'Primavera',collegamenti:geometry.neighbors[i].map(j=>'r'+(j+1)),esplorazione:0,statoConoscenza:'Sconosciuta',acqueInterne:q.water,risorseTerritoriali:{materiali:Number(mineralFactor.toFixed(3)),accessibilita:profile.accessibilita,esplorabilita:profile.esplorabilita,pesca:profile.pesca},resources:natural,deposits};
   let candidates=(herbByTerrain[q.type]||[]).filter(s=>EXCEL_FAUNA_MODEL.climateCompatibility[s]?.[q.climate]===true),predators=(carnByTerrain[q.type]||[]).filter(s=>EXCEL_FAUNA_MODEL.climateCompatibility[s]?.[q.climate]===true);
   // Nessuna specie incompatibile col clima; consistenza numerica proporzionale all'area.
   const entries={};candidates=candidates.sort(()=>0);const shuffled=[...candidates].map(s=>({s,v:r()})).sort((a,b)=>a.v-b.v).slice(0,Math.min(5,candidates.length)).map(x=>x.s);
   const desired=[];for(const name of shuffled){const sp=EXCEL_FAUNA_MODEL.species[name],base=(smallAnimals[name]||({'Cervo':1500,'Cavallo':550,'Bisonte':800,'Cinghiale':750,'Mucca':400,'Capra':1000,'Cammello':350,'Gazzella':1600,'Renna':900,'Elefante':30}[name]||750)),rawCount=Math.max(0,base*ratio*this.between(r,.45,1.15)),densityCap=area*FAUNA_PARAMETERS.herbivoreDensity*(FAUNA_PARAMETERS.terrainMultiplier[q.type]??1)/Math.max(.0001,sp.consumo);desired.push({name,sp,count:Math.min(rawCount,densityCap)});}
   const forageBudget=natural.foraggio.stock*.58,desiredNeed=desired.reduce((sum,x)=>sum+x.count*x.sp.consumo*90,0),herbScale=desiredNeed>0?Math.min(1,forageBudget/desiredNeed):0;
   for(const x of desired){const count=Math.floor(x.count*herbScale);if(count>=1)entries[x.name]=count;}
   const preyFood=Object.entries(entries).reduce((sum,[name,count])=>sum+count*(EXCEL_FAUNA_MODEL.species[name]?.resaCibo||0),0);
   if(predators.length&&preyFood>0&&r()<clamp(.45+preyFood/50000,.45,.9)){const name=this.pick(r,predators),sp=EXCEL_FAUNA_MODEL.species[name],base=smallAnimals[name]||({'Lupo':35,'Orso':10,'Ghepardo':18,'Leopardo':16}[name]||20),desiredPred=base*ratio*this.between(r,.45,1),preyCap=preyFood*.07/Math.max(.01,sp.consumo*90),densityCap=area*FAUNA_PARAMETERS.carnivoreDensity/Math.max(.0001,sp.consumo),count=Math.floor(Math.min(desiredPred,preyCap,densityCap));if(count>=1)entries[name]=count;}
   faunaInitial[String(i+1)]=entries;
   const center=geometry.centers[i],fauna=Object.keys(entries),naming=this.chooseRegionName(q,natural,entries,models[id],usedNames,r,i),name=`${naming.name} ${i+1}`;
   defs.push({id,name,namingReason:naming.reason,namingTheme:naming.theme,unknown:`Regione ${i+1} sconosciuta`,type:q.type,climate:q.climate,rainfall:Math.round(q.wet),fertility:q.fertility,flora:80,water:q.water==='Nessuna'?Math.round(q.wet*.45):q.water==='Corso stagionale'?48:Math.max(70,Math.round(q.wet)),waterType:q.water,fauna,polygon:geometry.polys[i].map(p=>`${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '),cx:Math.round(center.x),cy:Math.round(center.y),known:0,pop:0,food:0,wood:0,material:0,medicinal:0,neighbors:models[id].collegamenti,story:`Un territorio ${regionNarrativeSizeFromArea(area)}, dominato da ${q.type.toLowerCase()}, clima ${q.climate.toLowerCase()}. ${q.water==='Nessuna'?'Non emergono grandi acque superficiali.':'Acque interne: '+q.water.toLowerCase()+'.'}`});
   hazard[id]=Number(clamp(.06+(q.type==='Montagna'?.14:q.type==='Palude'?.18:q.type==='Deserto'?.16:0)+(q.climate==='Artico'?.11:0)+this.between(r,0,.12),.05,.46).toFixed(3));
  }
  // Il seed deve garantire l'esistenza dei tre metalli senza imporli all'insediamento iniziale.
  for(const metal of ['rame','stagno','ferro'])if(!Object.values(models).some(d=>d.deposits[metal].stock>0)){
   const id='r'+(2+Math.floor(r()*(n-1)));models[id].deposits[metal]={stock:Math.round(this.between(r,900,6000)),accessibilita:.4,scoperto:false};
  }
  // Corregge gli arrotondamenti per tenere la superficie totale a 30.000 km².
  models['r'+n].areaKm2+=30000-Object.values(models).reduce((a,x)=>a+x.areaKm2,0);
  // Ricalcola le capacità dell'ultima regione dopo la correzione di superficie.
  const last=models['r'+n];for(const [k,daily] of Object.entries(EXCEL_REGION_MODEL.terrain[last.terreno])){
   const previous=last.resources[k],oldFill=previous?.max>0?previous.stock/previous.max:.5,max=Math.round(daily*90*(last.areaKm2/1000)*100)/100;last.resources[k]={max,stock:Math.round(max*clamp(oldFill,.08,.94)*100)/100};
  }
  return OriginEngine.prepareWorld({mode:'procedurale',seed:canonical,generatorVersion:2,climateTheme:theme,defs,model:models,faunaInitial,hazard,rivers:riverPaths});
 },
 install(world){
  if(!world||!Array.isArray(world.defs)||!world.model||![10,30].includes(world.defs.length))throw Error('Geografia non valida');
  const ids=new Set(world.defs.map(d=>d.id));
  if(ids.size!==world.defs.length||world.defs.some(d=>!/^r[1-9]\d?$/.test(d.id)||!world.model[d.id]||!Number.isFinite(d.cx)||!Number.isFinite(d.cy)||typeof d.polygon!=='string'||!/^[0-9., \n-]+$/.test(d.polygon)||d.polygon.length>2000||!Array.isArray(d.neighbors)||d.neighbors.some(n=>!ids.has(n))))throw Error('Regioni non valide');
  if(world.defs.some(d=>!Number.isFinite(world.model[d.id].areaKm2)||world.model[d.id].areaKm2<=0||!EXCEL_REGION_MODEL.terrain[world.model[d.id].terreno]))throw Error('Parametri regionali non validi');
  REGION_DEFS=JSON.parse(JSON.stringify(world.defs));if(world.visualScale===2){for(const d of REGION_DEFS){d.polygon=d.polygon.trim().split(/\s+/).map(p=>p.split(',').map(Number).map(v=>(v/2).toFixed(2)).join(',')).join(' ');d.cx/=2;d.cy/=2;}}const REGION_WIDTH_FACTOR=1.55;for(const d of REGION_DEFS){d.polygon=d.polygon.trim().split(/\s+/).map(p=>{const [x,y]=p.split(',').map(Number);return `${(x*REGION_WIDTH_FACTOR).toFixed(2)},${y.toFixed(2)}`;}).join(' ');d.cx*=REGION_WIDTH_FACTOR;}EXCEL_REGION_MODEL.regions=JSON.parse(JSON.stringify(world.model));EXCEL_FAUNA_MODEL.initialPopulations=JSON.parse(JSON.stringify(world.faunaInitial));REGION_HAZARD={...world.hazard};
 },
 defaultSeed(){return 'MC-'+Date.now().toString(36).toUpperCase()+'-'+Math.floor(Math.random()*1e7).toString(36).toUpperCase();},
 resetToLegacy(){this.install(LEGACY_WORLD_V038);}
};

