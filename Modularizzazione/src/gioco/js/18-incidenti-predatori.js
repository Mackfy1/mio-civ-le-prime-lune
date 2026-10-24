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
    // La rimozione editoriale non inibisce il motore. Solo il flag validato per questo engine lo fa.
    const contract=S.unifiedCatalog?.events?.find(e=>e.id==='predatore-'+location&&e.mode==='native-presentation');
    if(contract?.disabled===true||S.day<(contract?.nativeStartDay??1))return null;
    if(!r.faunaKnowledge)r.faunaKnowledge={};
    FaunaKnowledgeV138.record(r,id,animal.name,'avvistamento',location==='campo'?'campo':location);
    const danger=clamp(.22+animal.aggression/100*.45+(location==='caccia'?.07:0),.20,.68);
    if(this.random(id,6)>=danger){
      const description=location==='campo'?`Nei pressi di ${place}, gli abitanti hanno avvistato ${species}; l'animale si è allontanato senza attaccare.`:
       `Durante ${location==='caccia'?'una battuta di caccia':'la raccolta'} nei dintorni di ${place}, un gruppo ha incontrato ${species}. Le persone sono rientrate senza conseguenze.`;
      this.record({regionId:id,species:animal.name,location},'avvistamento',0,0,description);
      // Solo il motore predatori valuta e registra l'avvistamento.
      // La cronaca passa per un unico segnale, senza riprodurre le conseguenze.
      EventLab.receiveSignal('predator.sighting.safe',{
        regionId:id,region:place,species:species,
        location:location==='campo'?'presso il campo':location==='caccia'?'durante la caccia':'durante la raccolta'
      });
      return {location,species:animal.name,result:'avvistamento'};
    }
    // L'incidente resta simulato dal motore; nessun evento nativo interrompe il gioco.
    const pending={kind:'predator-incident',regionId:id,species:animal.name,aggression:animal.aggression,location,startedDay:S.day};
    const choice=location==='campo'?['Riunire tutti al riparo','','riparo']:
      ['Ritirarsi con prudenza','','ritirata'];
    if(S.unifiedCatalog?.events?.some(e=>e.mode==='registry'&&e.triggerSource==='predator.incident.'+location&&e.delivery==='decision')){
      S.pending=pending;
      return {location,species:animal.name,result:'decisione-pendente'};
    }
    const result=this.resolve(pending,0,choice);
    return {location,species:animal.name,result:result?.result||'risolto'};
  },
  event(p){
    const name=String(p.species||'un animale pericoloso').toLowerCase(),place=displayName(p.regionId);
    const catalog=S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.triggerSource==='predator.incident.'+p.location&&e.delivery==='decision')||null;
    if(catalog){
      const allowed=p.location==='campo'?{respingere:'respingere',riparo:'riparo',uscite:'uscite'}:{ritirata:'ritirata',affrontare:'affrontare',prudenza:'prudenza'};
      const choices=catalog.choices.filter(c=>Object.hasOwn(allowed,c.id)).map(c=>[c.label,c.description,allowed[c.id]]);
      if(choices.length===3&&new Set(choices.map(c=>c[2])).size===3){
        const fill=t=>String(t).replaceAll('{{specie}}',name).replaceAll('{{regione}}',place);
        return {title:fill(catalog.title),text:fill(catalog.text),choices:choices.map(c=>[fill(c[0]),fill(c[1]),c[2]])};
      }
    }
    if(p.location==='campo')return {title:'Un predatore si avvicina al campo',
      text:`Nel territorio di ${place}, ${name} si è avvicinato fin quasi ai ripari. Gli abitanti hanno notato il pericolo e hanno richiamato chi si trova più vicino ai fuochi. Non è ancora possibile sapere se l'animale si allontanerà o tenterà di avanzare.\n\nCome risponderà la comunità?`,
      choices:[
       ['Cercare di respingerlo','Alcuni adulti terranno il campo e cercheranno di scacciare il predatore. Il lavoro potrà proseguire, ma chi si espone rischia ferite o la vita.','respingere','Nessuna interruzione programmata; rischio ferita e morte più elevato.'],
       ['Riunire tutti al riparo','Gli abitanti si stringeranno nei luoghi più protetti, rinunciando per due albe a gran parte del lavoro. Il rischio di ferite sarà molto più basso.','riparo','Per 2 albe: −60% capacità lavorativa generale; rischio di vittime molto basso.'],
       ['Sospendere le uscite dal campo','La gente rimarrà vicina ai fuochi e limiterà raccolta e caccia per tre albe. Resta un piccolo rischio per chi deve muoversi.','uscite','Per 3 albe: −45% lavoro di Raccolta e Caccia; rischio di vittime basso.']
      ]};
    if(p.location==='caccia')return {title:'Un pericolo durante la caccia',
      text:`Una battuta di caccia nei dintorni di ${place} è stata interrotta dalla presenza di ${name}. Il gruppo ha ancora modo di decidere se tentare di passare, opporsi o rinunciare per il momento alla preda.\n\nChi è fuori dal campo aspetta una decisione.`,
      choices:[
       ['Rinunciare alla battuta e tornare','Il gruppo si ritirerà e lascerà riposare la caccia per due albe, evitando per quanto possibile il confronto.','ritirata','Per 2 albe: −80% lavoro di Caccia; rischio di ferite minimo.'],
       ['Affrontare il predatore','I cacciatori cercheranno di allontanarlo con determinazione. Non abbandoneranno le battute successive, ma correranno un rischio serio.','affrontare','Lavoro invariato; rischio di ferite e morte più elevato.'],
       ['Aggirarlo e procedere con prudenza','Il gruppo cercherà un altro passaggio; nella prossima alba caccerà più lentamente per evitare un nuovo confronto.','prudenza','Per 1 alba: −35% lavoro di Caccia; rischio moderato.']
      ]};
    return {title:'Un pericolo durante la raccolta',
      text:`Alcuni raccoglitori nei dintorni di ${place} si sono trovati davanti a ${name}. Hanno ancora la possibilità di tornare sui propri passi, tentare di allontanarlo oppure evitare la zona e proseguire con cautela.\n\nChe cosa faranno?`,
      choices:[
       ['Ritirarsi e lasciare la zona','I raccoglitori torneranno al campo. Per due albe eviteranno gran parte della raccolta in quel territorio.','ritirata','Per 2 albe: −80% lavoro di Raccolta; rischio di ferite minimo.'],
       ['Tentare di scacciare l’animale','Il gruppo proverà a mantenere accessibile la zona, accettando la possibilità di uno scontro.','affrontare','Lavoro invariato; rischio di ferite e morte più elevato.'],
       ['Raccogliere altrove con prudenza','Gli abitanti cercheranno un percorso più sicuro. Nella prossima alba il lavoro sarà meno produttivo.','prudenza','Per 1 alba: −35% lavoro di Raccolta; rischio moderato.']
      ]};
  },
  resolve(p,index,ch){
    const r=reg(p.regionId);if(!r)return null;
    const c=CivEngine.ensure(r),risk=clamp(Number(p.aggression)||30,20,100)/100;
    const kind=ch[2];let woundProb=0,deathProb=0,penalty=null;
    if(kind==='respingere'||kind==='affrontare'){woundProb=.12+.23*risk;deathProb=.022+.073*risk;}
    else if(kind==='ritirata'){woundProb=.008+.025*risk;deathProb=.002+.005*risk;
      penalty={activity:p.location,remaining:2,factor:.20};}
    else if(kind==='prudenza'){woundProb=.045+.085*risk;deathProb=.005+.016*risk;
      penalty={activity:p.location,remaining:1,factor:.65};}
    else if(kind==='riparo'){woundProb=.012+.035*risk;deathProb=.001+.004*risk;
      penalty={activity:'tutte',remaining:2,factor:.40};}
    else if(kind==='uscite'){woundProb=.022+.055*risk;deathProb=.003+.008*risk;
      penalty={activity:'esterno',remaining:3,factor:.55};}
    // Parametro dichiarativo nativo: la scelta e le conseguenze restano del PredatorIncidentEngine.
    const nativePredatorId='predatore-'+p.location;
    const configuredRisk=S.unifiedCatalog?.events?.find(e=>e.id===nativePredatorId)?.predatorRiskPercent??100;
    woundProb=clamp(woundProb*configuredRisk/100,0,1);
    deathProb=clamp(deathProb*configuredRisk/100,0,1-woundProb);
    // Un solo esito per ciascuno scontro. Il rischio di morte non si somma a quello di ferita.
    const roll=this.random(p.regionId,17+index);let dead=0,injured=0,result='respinto';
    if(roll<deathProb){const removed=CivEngine.takePeople(r,1,p.location==='campo'?'all':'adult');if(removed.length){dead=1;result='morte';DemographySeasonEngine.recordDeath('predator',1,p.regionId,{species:p.species,immediate:true});}}
    else if(roll<deathProb+woundProb&&r.pop>0){
      const severity=risk>.57&&kind==='affrontare'?'grave':risk>.35?'seria':'lieve';
      if(HealthEngine.add(r,severity,'predatore',p.species)){injured=1;result='ferita';}
    }
    if(penalty){if(!Array.isArray(c.predatorInterruptions))c.predatorInterruptions=[];
      c.predatorInterruptions.push({...penalty,from:S.day+1,until:S.day+penalty.remaining,species:p.species});}
    c.morale=clamp((Number(c.morale)||50)-(dead?1.8:injured?.4:.05),0,100);
    const summary=dead?'Una persona non è sopravvissuta all’incontro.':injured?'Una persona è rimasta ferita.':'Nessuno è rimasto ferito.';
    const disruption=penalty?` Le attività saranno rallentate nei giorni successivi.`:'';
    const description=`${this.where(p.location)} a ${displayName(p.regionId)}, un incontro con ${String(p.species).toLowerCase()} ha portato alla decisione «${ch[0]}». ${summary}${disruption}`;
    const record=this.record({...p,choice:kind},result,injured,dead,description);
    note(dead||injured?'avvisi':'cronaca',dead?'Una vita perduta davanti a un predatore':injured?'Un abitante ferito da un predatore':'La comunità ha evitato lo scontro',description,p.regionId);
    return {...record,description};
  },
  // Il costo di interrompere un'attività è applicato alla manodopera reale,
  // dopo l'assegnazione del lavoro: il giocatore non perde le proprie direttive.
  applyWork(c,shares){
    if(!Array.isArray(c.predatorInterruptions))c.predatorInterruptions=[];
    c.predatorInterruptions=c.predatorInterruptions.filter(e=>Number(e.until)>=S.day);
    const before={...shares};let loss=0;
    for(const e of c.predatorInterruptions){
      if(Number(e.from)>S.day)continue;
      const keys=e.activity==='tutte'?Object.keys(shares):e.activity==='esterno'?['raccolta','caccia']: [e.activity];
      for(const k of keys){if(!(k in shares))continue;const original=Math.max(0,Number(shares[k])||0);
       shares[k]=original*clamp(Number(e.factor),0,1);loss+=original-shares[k];}
    }
    return {before,loss};
  }
};

