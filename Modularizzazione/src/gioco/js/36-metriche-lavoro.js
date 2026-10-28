const WorkMetricsEngine={
  keys:['raccolta','caccia','artigianato','estrazione','coltivazione','pesca','allevamento'],
  limit:360,
  normalize(o){
    if(!o.metrics||typeof o.metrics!=='object')o.metrics={history:[]};
    const rows=Array.isArray(o.metrics.workHistory)?o.metrics.workHistory:[];
    const cleaned=[];
    for(const src of rows){
      const day=Number(src?.day);
      if(!Number.isInteger(day)||day<1||day>Number(o.day)||(cleaned.length&&day<=cleaned.at(-1).day))continue;
      const row={day};
      for(const k of ['available','planned','assigned','lost','unused',...this.keys.map(k=>'act_'+k)])row[k]=Math.max(0,Number(src[k])||0);
      cleaned.push(row);
    }
    o.metrics.workHistory=cleaned.slice(-this.limit);
  },
  capture(){
    if(!S.metrics||!Array.isArray(S.metrics.workHistory))this.normalize(S);
    const rows=S.metrics.workHistory;
    if(rows.length&&rows.at(-1).day===S.day)return;
    const regions=Object.values(S.regions).filter(r=>r.pop>0&&r.civ?.last?.lastAlba===S.day);
    if(!regions.length)return; // I vecchi salvataggi non contengono lavoro storico recuperabile.
    const last=regions.map(r=>r.civ.last);
    const sum=f=>last.reduce((v,x)=>v+(Number(f(x))||0),0);
    const row={day:S.day,available:sum(x=>x.work),planned:sum(x=>Object.values(x.workPlan?.planned||x.predatorWorkLostByActivity||x.workByActivity||{}).reduce((v,n)=>v+(Number(n)||0),0)),assigned:sum(x=>Object.values(x.workByActivity||{}).reduce((v,n)=>v+(Number(n)||0),0)),lost:sum(x=>x.predatorWorkLost),unused:sum(x=>x.unusedWork)};
    for(const k of this.keys)row['act_'+k]=sum(x=>x.workByActivity?.[k]);
    rows.push(row);
    if(rows.length>this.limit)rows.splice(0,rows.length-this.limit);
  },
  chart(title,lines,days=90){
    if(!S.settings.technical)return '';
    const source=(S.metrics?.workHistory||[]).filter(x=>x.day>=S.day-days+1);
    const base=`<div class="mc-chart-panel"><h3>${esc(title)}</h3><p>Albe registrate: ${source.length?source[0].day+'–'+source.at(-1).day:'nessuna'}. Lavoratori equivalenti per alba, non persone distinte.</p>`;
    if(source.length<2)return base+'<div class="mc-chart-empty">Servono almeno due albe di lavoro registrate. Non vengono inventati dati per salvataggi precedenti.</div></div>';
    const colors=['#4b765d','#b07842','#9b5346','#547b85'];const ww=560,hh=215,x0=52,x1=548,y0=16,y1=184;
    const high=Math.max(1,...source.flatMap(v=>lines.map(l=>Math.max(0,Number(v[l.key])||0))));
    const px=d=>x0+(d-source[0].day)/(source.at(-1).day-source[0].day)*(x1-x0);
    const py=v=>y1-Math.max(0,v)/high*(y1-y0);const f=n=>Number(n).toFixed(2);
    let svg=`<svg viewBox="0 0 ${ww} ${hh}" role="img" aria-label="${esc(title)}">`;
    for(let i=0;i<=4;i++){const v=high*i/4,y=py(v);svg+=`<line x1="${x0}" x2="${x1}" y1="${f(y)}" y2="${f(y)}" stroke="#cbbca1" stroke-dasharray="3 4"/><text x="${x0-7}" y="${f(y+4)}" text-anchor="end" fill="#655e53" font-size="10">${esc(fmt(v,1))}</text>`;}
    for(let i=0;i<=4;i++){const day=source[0].day+Math.round((source.at(-1).day-source[0].day)*i/4);svg+=`<text x="${f(px(day))}" y="${hh-7}" text-anchor="middle" fill="#655e53" font-size="10">${day}</text>`;}
    for(let i=0;i<lines.length;i++){const l=lines[i],col=colors[i%colors.length];svg+=`<polyline points="${source.map(v=>`${f(px(v.day))},${f(py(v[l.key]||0))}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;}
    svg+='</svg>';
    return base+svg+`<div class="mc-chart-legend">${lines.map((l,i)=>`<span><i style="background:${colors[i%colors.length]}"></i>${esc(l.label)}: ${fmt(source.at(-1)[l.key]||0,2)}</span>`).join('')}</div></div>`;
  },
  charts(){return this.chart('Capacità e lavoro svolto',[{key:'available',label:'Capacità assegnabile'},{key:'assigned',label:'Lavoro svolto'},{key:'lost',label:'Perso per incidenti'}],90)+this.chart('Principali attività',[{key:'act_raccolta',label:'Raccolta'},{key:'act_caccia',label:'Caccia'},{key:'act_artigianato',label:'Artigianato'},{key:'act_estrazione',label:'Estrazione'}],90)+`<details class="mc-chart-details"><summary>Confronta l’intero anno (360 albe)</summary>${this.chart('Capacità · ultime 360 albe',[{key:'available',label:'Capacità'},{key:'assigned',label:'Svolto'},{key:'lost',label:'Interrotto'}],360)}${this.chart('Lavoro per attività · ultime 360 albe',[{key:'act_raccolta',label:'Raccolta'},{key:'act_caccia',label:'Caccia'},{key:'act_artigianato',label:'Artigianato'},{key:'act_estrazione',label:'Estrazione'}],360)}</details>`;}
};

const WorkDashboard={
  name(k){return ACTIVITIES[k]?.[0]||k;},
  formatProduction(k,last){
    if(k==='raccolta')return {main:fmt(Object.values(last.harvestByType||{}).reduce((v,n)=>v+(Number(n)||0),0),2)+' risorse',details:Object.entries(last.harvestByType||{}).filter(([,v])=>v>.0001).map(([r,v])=>`${GOODS[r]||r} ${fmt(v,2)}`).join(' · ')||'Nessuna risorsa raccolta'};
    if(k==='caccia')return {main:fmt(last.huntFood||0,2)+' Cibo',details:`${fmt(last.hunted||0,2)} animali abbattuti; il cibo ricavato è distinto dal numero di prede`};
    if(k==='pesca')return {main:fmt(last.fish||0,2)+' Cibo',details:'Cibo ottenuto dalla pesca'};
    if(k==='allevamento')return {main:fmt(last.livestock?.foodProduced||0,2)+' Cibo',details:`Cura delle mandrie e altre produzioni zootecniche non sempre misurabili in Cibo`};
    if(k==='artigianato')return {main:fmt(last.toolProduction||0,2)+' attrezzature',details:`Progressi infrastrutturali: ${fmt(last.construction||0,2)}; la produzione può richiedere più albe`};
    if(k==='estrazione')return {main:fmt(last.extracted||0,2)+' materiali',details:'Materiali comuni estratti nella regione'};
    if(k==='coltivazione')return {main:fmt(last.farming?.harvest||0,2)+' Cibo',details:'Il lavoro può accumulare potenziale di coltura prima del raccolto'};
    return {main:'—',details:''};
  },
  show(){
    const active=Object.values(S.regions).filter(r=>r.pop>0),recent=active.map(r=>({r,last:r.civ?.last?.lastAlba===S.day?r.civ.last:null})),valid=recent.filter(x=>x.last),sum=(fn)=>valid.reduce((n,x)=>n+(Number(fn(x.last,x.r))||0),0);
    const theory=active.reduce((n,r)=>n+CivEngine.theoreticalWorkers(CivEngine.ensure(r)),0),effective=active.reduce((n,r)=>n+CivEngine.workers(CivEngine.ensure(r)),0);
    const actualCapacity=sum(x=>x.work),planned=sum(x=>Object.values(x.workPlan?.planned||x.workByActivity||{}).reduce((n,v)=>n+(Number(v)||0),0));
    const assigned=sum(x=>Object.values(x.workByActivity||{}).reduce((n,v)=>n+(Number(v)||0),0)),lost=sum(x=>x.predatorWorkLost),unused=sum(x=>x.unusedWork);
    const workHealth=theory<=.0001?'Nessuno può lavorare':effective/theory<.35?'La fame e le ferite pesano molto':effective/theory<.75?'La comunità è affaticata':'La comunità può lavorare';
    const activitiesDone=WorkMetricsEngine.keys.filter(k=>(k!=='allevamento'||BreedingDiscovery.known())&&sum(x=>x.workByActivity?.[k])>.0001);
    const ordinaryHead=`<p class="mc-work-note">Ogni alba gli abitanti dividono il lavoro fra i compiti che hai indicato. Qui trovi ciò che hanno fatto e ciò che sono riusciti a procurare. Fame, ferite e pericoli possono rallentare le attività.</p><div class="mc-metrics">${MetricsEngine.indicator('Persone nei campi',populationInt(active.reduce((n,r)=>n+r.pop,0)),'Abitanti presenti')}${MetricsEngine.indicator('Condizioni del lavoro',workHealth,'Salute e forze della comunità')}${MetricsEngine.indicator('Attività svolte',valid.length?activitiesDone.length:'—','Nell’ultima alba')}${MetricsEngine.indicator('Imprevisti',valid.length?(lost>.001?'Hanno rallentato il lavoro':'Nessuna interruzione'):'—','Nell’ultima alba',lost>.001)}</div>`;
    const technicalHead=`<p class="mc-work-note">Questi valori esprimono <strong>lavoratori equivalenti</strong>, non persone distinte. Il contributo varia con l’età, la salute e le condizioni del campo.</p><div class="mc-metrics">${MetricsEngine.indicator('Lavoratori teorici ora',fmt(theory,2),'Prima di fame e ferite')}${MetricsEngine.indicator('Capacità fisica ora',fmt(effective,2),'Dopo fame e ferite')}${MetricsEngine.indicator('Capacità ultima alba',valid.length?fmt(actualCapacity,2):'—','Include l’effetto del Morale')}${MetricsEngine.indicator('Lavoro programmato',valid.length?fmt(planned,2):'—','Prima delle interruzioni')}${MetricsEngine.indicator('Lavoro effettivamente svolto',valid.length?fmt(assigned,2):'—','Dopo gli incidenti')}${MetricsEngine.indicator('Lavoro interrotto',valid.length?fmt(lost,2):'—','Pericolo animale e sospensioni',lost>.001)}</div>`;
    const head=S.settings.technical?technicalHead:ordinaryHead;
    let table='';
    if(valid.length){
      const lines=WorkMetricsEngine.keys.filter(k=>(k!=='allevamento'||BreedingDiscovery.known())&&(S.settings.technical||valid.some(({last})=>Number(last.workPlan?.priorities?.[k]||0)>0||(Number(last.workByActivity?.[k])||0)>0))).map(k=>{
        const intended=sum(x=>x.workPlan?.planned?.[k]??x.workByActivity?.[k]),done=sum(x=>x.workByActivity?.[k]),parts=valid.map(({last})=>this.formatProduction(k,last));
        const activeJob=valid.some(({r,last})=>Number(last.workPlan?.priorities?.[k]??effectivePriorities(r.id)?.[k]??0)>0);
        // Il totale della produzione usa un’unità specifica per ciascuna attività.
        let output='—';
        if(k==='raccolta')output=fmt(sum(x=>Object.values(x.harvestByType||{}).reduce((v,n)=>v+(Number(n)||0),0)),2)+' unità';
        else if(k==='caccia')output=fmt(sum(x=>x.huntFood),2)+' Cibo';
        else if(k==='pesca')output=fmt(sum(x=>x.fish),2)+' Cibo';
        else if(k==='allevamento')output=fmt(sum(x=>x.livestock?.foodProduced),2)+' Cibo';
        else if(k==='artigianato')output=fmt(sum(x=>x.toolProduction),2)+' attrezz.';
        else if(k==='estrazione')output=fmt(sum(x=>x.extracted),2)+' materiali';
        else if(k==='coltivazione')output=fmt(sum(x=>x.farming?.harvest),2)+' Cibo';
        const why=!activeJob?'Attività non attiva':intended<=.0001?'Nessuna capacità prevista':done<=.0001&&intended>.0001?'Lavoro sospeso o interrotto':done>0.0001&&output.startsWith('0,00')?'Attività svolta: produzione nulla o non ancora maturata':'';
        const detail=k==='raccolta'?['commestibile','legname','foraggio','medicinali'].map(g=>{const value=sum(x=>x.harvestByType?.[g]);return value>.005?`${GOODS[g]||g} ${fmt(value,2)}`:''}).filter(Boolean).join(' · '):k==='caccia'?`${fmt(sum(x=>x.hunted),2)} prede`:k==='artigianato'&&sum(x=>x.construction)>.001?`Lavoro per costruzioni ${fmt(sum(x=>x.construction),2)}`:'';
        if(S.settings.technical)return `<tr><td><strong>${esc(this.name(k))}</strong>${why?`<small>${esc(why)}</small>`:''}</td><td>${fmt(intended,2)}</td><td class="${done<.0001&&intended>.0001?'mc-zero':''}">${fmt(done,2)}</td><td>${esc(output)}${detail?`<small>${esc(detail)}</small>`:''}</td></tr>`;
        const portion=assigned>.0001?done/assigned:0;
        const commitment=done<=.0001?'Non svolta':portion>=.30?'Fra i lavori principali':portion>=.12?'Svolta regolarmente':'Impegno limitato';
        return `<tr><td><strong>${esc(this.name(k))}</strong>${why?`<small>${esc(why)}</small>`:''}</td><td>${esc(commitment)}</td><td>${esc(output)}${detail?`<small>${esc(detail)}</small>`:''}</td></tr>`;
      }).join('');
      const cols=S.settings.technical?'<th>Previsti</th><th>Svolti</th><th>Risultato</th>':'<th>Impegno</th><th>Risultato</th>';
      table=`<h3 class="craft-heading">Ultima alba · attività</h3><p class="mc-work-note">${S.settings.technical?'Le produzioni hanno unità differenti: Cibo, materiali e attrezzature non sono confrontabili direttamente.':'Ogni attività contribuisce a modo suo alla vita del campo. Le quantità indicano ciò che è stato davvero ottenuto.'}</p><div class="mc-work-table-wrap"><table class="mc-work-table ${S.settings.technical?'':'mc-work-table-simple'}"><thead><tr><th>Attività</th>${cols}</tr></thead><tbody>${lines}</tbody></table></div>`;
    }else table='<div class="notice">Non è stata ancora simulata un’alba di lavoro con dati disponibili. Fai avanzare il tempo per vedere le prime assegnazioni reali.</div>';
    let detail='';
    if(S.settings.technical){
      detail=recent.map(({r,last})=>{
        if(!last)return `<div class="mc-work-region"><h4>${esc(displayName(r.id))}</h4>Ultima alba non registrata per questo campo.</div>`;
        const weights=last.workPlan?.priorities||effectivePriorities(r.id);
        const rows=WorkMetricsEngine.keys.filter(k=>k!=='allevamento'||BreedingDiscovery.known()).map(k=>{const p=Number(weights[k]||0),eligible=last.workPlan?.eligible?.[k],pwork=Number((last.workPlan?.planned?.[k]??last.workByActivity?.[k])||0),done=Number(last.workByActivity?.[k]||0),mult=last.equipment?.multiplier?.[k];return `<tr><td>${esc(this.name(k))}<small>${p>0?'Priorità '+p:'Esclusa'}${eligible===false?' · non disponibile':''}</small></td><td>${fmt(pwork,2)}</td><td>${fmt(done,2)}</td><td>${Number.isFinite(Number(mult))?fmt(mult,3)+'×':'—'}</td></tr>`;}).join('');
        const gathering=last.gatheringCapacity||0;
        return `<div class="mc-work-region"><h4>${esc(displayName(r.id))}</h4><p class="mc-work-note">Manodopera teorica all’alba ${fmt(last.theoreticalWork,2)} · capacità assegnabile ${fmt(last.work,2)} · non impiegata ${fmt(last.unusedWork,2)} · lavoro perso per interruzioni ${fmt(last.predatorWorkLost,2)}.</p><div class="mc-work-table-wrap"><table class="mc-work-table"><thead><tr><th>Attività</th><th>Previsti</th><th>Svolti</th><th>Attrezzature</th></tr></thead><tbody>${rows}</tbody></table></div><p class="mc-work-note">Raccolta: capacità produttiva ${fmt(gathering,2)}; quota non utilizzata ${fmt(last.gatheringUnused,2)}; produzione ${Object.entries(last.harvestByType||{}).map(([k,n])=>`${esc(GOODS[k]||k)} ${fmt(n,2)}`).join(' · ')||'nessuna'}. Lavoratori non impiegati e capacità produttiva inutilizzata sono grandezze diverse. Inverno, abilità, attrezzature, risorse locali e direttive regionali possono modificare la resa.</p></div>`;
      }).join('');
    }
    const charts=S.settings.technical?`<h3 class="craft-heading">Confronto nel tempo</h3>${WorkMetricsEngine.charts()}`:'';
    openModal(modalShell('DIRETTIVE · LAVORO','Il lavoro del campo',head+table+charts+detail+'<div class="modal-actions"><button class="btn-main" data-close="1">Chiudi</button></div>'));
  }
};

const DemographySeasonEngine={
 snapshot(){const st=S;if(!st?.regions)return {total:40,regions:{r1:40},travellers:0,camps:40,expeditions:0,migrations:0,carriers:0};const census=populationCensus(st);if(census.total!==census.camps+census.expeditions+census.migrations+census.carriers)throw new Error('Invariante demografico violato');return {...census,regions:Object.fromEntries(Object.values(st.regions).map(r=>[r.id,populationInt(r.pop)]))};},
 emptyRegions(){const st=S;if(!st?.regions)return {r1:{start:40,end:40,births:0,deaths:0,arrivals:0,departures:0,transfersIn:0,transfersOut:0}};return Object.fromEntries(Object.values(st.regions).map(r=>[r.id,{start:populationInt(r.pop),end:populationInt(r.pop),births:0,deaths:0,arrivals:0,departures:0,transfersIn:0,transfersOut:0}]))},
 initial(){const snap=this.snapshot(),st=S;return {version:2,year:st?year():1,season:st?season():0,startDay:st?.day||1,startingPopulation:snap.total,endingPopulation:snap.total,startingTravellers:snap.travellers,endingTravellers:snap.travellers,startingCensus:{camps:snap.camps,expeditions:snap.expeditions,migrations:snap.migrations,carriers:snap.carriers},endingCensus:{camps:snap.camps,expeditions:snap.expeditions,migrations:snap.migrations,carriers:snap.carriers},births:0,unknownIncrease:0,unknownDecrease:0,deaths:{natural:0,hunger:0,exposure:0,wounds:0,predator:0,journey:0,transfer:0,'transfer-death':0,migration:0,'work-accident':0,unknown:0},woundDeathOrigins:{},arrivals:0,departures:0,transfers:0,events:[],lastEventIndex:0,regions:this.emptyRegions(),lastSnapshot:snap};},
 normalize(x,state=S){const base=this.initial(),v={...base,...(x||{}),deaths:{...base.deaths,...(x?.deaths||{})},woundDeathOrigins:{...(x?.woundDeathOrigins||{})},regions:{...base.regions,...(x?.regions||{})},events:Array.isArray(x?.events)?x.events:[]};v.unknownIncrease=Math.max(0,Number(x?.unknownIncrease)||0);v.unknownDecrease=Math.max(0,Number(x?.unknownDecrease)||0);v.startingTravellers=Math.max(0,Number(x?.startingTravellers)||0);v.endingTravellers=Math.max(0,Number(x?.endingTravellers??v.startingTravellers)||0);v.lastSnapshot=x?.lastSnapshot||this.snapshot();return v;},
 add(type,count=1,regionId=null,context={}){count=Math.max(0,Number(count)||0);if(!count)return;const x=S.demographySeason=this.normalize(S.demographySeason,S),r=regionId?(x.regions[regionId]||(x.regions[regionId]={start:populationInt(reg(regionId)?.pop),end:populationInt(reg(regionId)?.pop),births:0,deaths:0,arrivals:0,departures:0,transfersIn:0,transfersOut:0})):null;if(type==='birth'){x.births+=count;if(r)r.births+=count}else if(type==='arrival'){x.arrivals+=count;if(r)r.arrivals+=count}else if(type==='departure'){x.departures+=count;if(r)r.departures+=count}else if(type==='transfer'){x.transfers+=count;if(context.from&&x.regions[context.from])x.regions[context.from].transfersOut+=count;if(context.to&&x.regions[context.to])x.regions[context.to].transfersIn+=count}else{if(!Object.hasOwn(x.deaths,type)||type==='unknown'||type==='transfer')throw new Error(`Causa demografica non ammessa: ${type}`);if(type==='wounds'&&(!context.origin||context.origin==='unknown'))throw new Error('Decesso per ferite senza origine tracciabile');const cause=type;x.deaths[cause]+=count;if(r)r.deaths+=count;if(context.origin)x.woundDeathOrigins[context.origin]=(x.woundDeathOrigins[context.origin]||0)+count}x.events.push({day:S.day,type,count,regionId,context});},
 recordBirth(count,regionId){this.add('birth',count,regionId)},recordDeath(cause,count,regionId,context={}){this.add(cause==='transfer'?'transfer-death':cause,count,regionId,context)},recordArrival(count,regionId,context={}){this.add('arrival',count,regionId,context)},recordDeparture(count,regionId,context={}){this.add('departure',count,regionId,context)},recordTransfer(count,from,to,context={}){this.add('transfer',count,null,{...context,from,to})},recordWorkAccident(count,regionId,context={}){this.add('work-accident',count,regionId,context)},
 recordDay(){let x=S.demographySeason=this.normalize(S.demographySeason,S);const before=x.lastSnapshot||this.snapshot(),after=this.snapshot();
  // FIX33: le morti per ferite sono gia registrate atomicamente da HealthEngine.step.
  x=S.demographySeason=this.normalize(S.demographySeason,S);
  const globalDelta=after.total-before.total,newEvents=x.events.slice(Number(x.lastEventIndex)||0),explicitDelta=newEvents.reduce((n,e)=>n+(e.type==='birth'||e.type==='arrival'?e.count:e.type==='departure'||(e.type!=='transfer'&&Object.hasOwn(x.deaths,e.type))?-e.count:0),0),diff=globalDelta-explicitDelta;if(diff>0){x.unknownIncrease=(Number(x.unknownIncrease)||0)+diff;x.events.push({day:S.day,type:'unknown-increase',count:diff,regionId:null,context:{reconciled:true,scope:'global'}})}else if(diff<0){x.unknownDecrease=(Number(x.unknownDecrease)||0)+(-diff);x.events.push({day:S.day,type:'unknown-decrease',count:-diff,regionId:null,context:{reconciled:true,scope:'global'}})}x.lastEventIndex=x.events.length;
  if(diff!==0){
   x.endingPopulation=after.total;x.lastSnapshot=after;
   throw new Error(`Variazione demografica senza causa: ${diff} (alba ${S.day}; prima ${before.total}, dopo ${after.total}; eventi registrati ${explicitDelta}).`);
  }
  for(const [id,end] of Object.entries(after.regions)){const rr=x.regions[id]||(x.regions[id]={start:before.regions[id]||0,end,births:0,deaths:0,arrivals:0,departures:0,transfersIn:0,transfersOut:0});rr.end=end;const delta=end-(before.regions[id]||0);if(globalDelta===0&&delta>0)rr.transfersIn+=delta;if(globalDelta===0&&delta<0)rr.transfersOut+=-delta}
  x.endingPopulation=after.total;x.endingTravellers=after.travellers;x.endingCensus={camps:after.camps,expeditions:after.expeditions,migrations:after.migrations,carriers:after.carriers};x.lastSnapshot=after;},
 close(){const x=this.normalize(S.demographySeason,S),event=S.unifiedCatalog?.events?.find(e=>e.triggerSource==='demography.report.seasonal'),finalSnapshot=this.snapshot(),end=finalSnapshot.total;for(const [id,value] of Object.entries(finalSnapshot.regions)){const rr=x.regions[id]||(x.regions[id]={start:value,end:value,births:0,deaths:0,arrivals:0,departures:0,transfersIn:0,transfersOut:0});rr.end=value}x.endingTravellers=finalSnapshot.travellers;x.endingCensus={camps:finalSnapshot.camps,expeditions:finalSnapshot.expeditions,migrations:finalSnapshot.migrations,carriers:finalSnapshot.carriers};const deathTotal=Object.values(x.deaths).reduce((a,b)=>a+(Number(b)||0),0);const unclassified=(Number(x.unknownIncrease)||0)+(Number(x.unknownDecrease)||0);if(x.deaths.unknown||x.woundDeathOrigins.unknown)throw new Error('Rapporto demografico non certificabile: decessi con origine sconosciuta nei dati.');if(unclassified)throw new Error(`Rapporto demografico non certificabile: ${unclassified} variazioni prive di causa.`);const expectedWithoutAdjustments=x.startingPopulation+x.births+x.arrivals-deathTotal-x.departures;if(end!==expectedWithoutAdjustments)throw new Error(`Variazione demografica stagionale senza causa: ${end-expectedWithoutAdjustments}.`);const net=end-x.startingPopulation,seasonLabel=seasonNames[x.season]||'la stagione trascorsa',opening=x.births>0?(x.births===1?'Una nuova vita si è affacciata tra i fuochi della comunità.':`${Math.round(x.births)} nuove vite si sono affacciate tra i fuochi della comunità.`):(deathTotal>0?'La stagione ha cambiato il volto della comunità.':'La vita ha continuato il proprio corso attorno ai fuochi.'),parts=[];if(x.births)parts.push(x.births===1?`Una persona è nata durante ${seasonLabel.toLowerCase()}.`:`Durante ${seasonLabel.toLowerCase()} sono nate ${Math.round(x.births)} persone.`);if(deathTotal){const causes=[];for(const [k,label] of Object.entries({natural:'per il naturale trascorrere della vita',hunger:'per la fame',exposure:'per l’esposizione',wounds:'per ferite che non è stato possibile curare',predator:'durante incontri con predatori',journey:'durante viaggi e spedizioni','transfer-death':'durante trasferimenti',migration:'durante migrazioni','work-accident':'in incidenti durante il lavoro',unknown:'per cause non determinate'}))if(x.deaths[k])causes.push(`${Math.round(x.deaths[k])} ${label}`);parts.push(`${deathTotal===1?'Una persona non ha visto':'Non hanno visto'} l’inizio della nuova stagione: ${causes.join(', ')}.`)}if(Number(x.unknownIncrease)||Number(x.unknownDecrease)){const adjustments=[];if(Number(x.unknownIncrease))adjustments.push(`${Math.round(Number(x.unknownIncrease))} aumento${Number(x.unknownIncrease)===1?'':'i'} non classificato${Number(x.unknownIncrease)===1?'':'i'}`);if(Number(x.unknownDecrease))adjustments.push(`${Math.round(Number(x.unknownDecrease))} diminuzione${Number(x.unknownDecrease)===1?'':'i'} non classificata${Number(x.unknownDecrease)===1?'':'e'}`);parts.push(`La riconciliazione demografica segnala inoltre ${adjustments.join(' e ')}.`)}parts.push(`Ora il popolo conta ${end} persone${net===0?', quante all’inizio della stagione':net>0?`, ${net} in più rispetto al suo inizio`:`, ${Math.abs(net)} in meno rispetto al suo inizio`}.`);const detail=parts.join(' '),render=v=>String(v||'').replaceAll('{{stagione}}',seasonLabel.toLowerCase()).replaceAll('{{popolazione_iniziale}}',String(x.startingPopulation)).replaceAll('{{popolazione_finale}}',String(end)).replaceAll('{{apertura}}',opening).replaceAll('{{dettaglio}}',detail),expected=x.startingPopulation+x.births+x.arrivals+(Number(x.unknownIncrease)||0)-deathTotal-x.departures-(Number(x.unknownDecrease)||0),report={...x,endDay:S.day,endingPopulation:end,net,seasonName:seasonLabel,expectedPopulation:expected,unexplainedDifference:end-expected,title:event?.title||'La vita segue il suo corso',text:render(event?.text||'{{apertura}} {{dettaglio}}')};S.demographyReports.push(report);note('cronaca',report.title,report.text,null);report.feedId=S.feed[0]?.id||null;return report;},
 rolloverIfNeeded(){if(S.day>1&&daySeason()===90){
  // FIX34: la certificazione del rapporto non deve interrompere il motore del tempo.
  // Se il conto non torna, conserviamo l'intero registro per una diagnosi successiva,
  // senza alterare il censimento e senza inventare cause demografiche.
  try{this.close();}
  catch(error){
   const snapshot=this.snapshot(),current=this.normalize(S.demographySeason,S);
   if(!Array.isArray(S.demographyAuditIssues))S.demographyAuditIssues=[];
   const issue={day:S.day,year:current.year,season:current.season,
     message:String(error?.message||error),startingPopulation:current.startingPopulation,     observedPopulation:snapshot.total,births:current.births,
     deaths:{...current.deaths},arrivals:current.arrivals,departures:current.departures,
     unknownIncrease:current.unknownIncrease,unknownDecrease:current.unknownDecrease,
     events:current.events.map(e=>({...e,context:e.context?{...e.context}:{}})),
     startingCensus:current.startingCensus,endingCensus:{camps:snapshot.camps,expeditions:snapshot.expeditions,migrations:snapshot.migrations,carriers:snapshot.carriers},
     status:'non-certificato'};
   S.demographyAuditIssues.push(issue);
   // FIX35: anche un rapporto non certificato resta consultabile nella cronaca.
   // I conteggi provengono dal registro; le discrepanze non diventano nuove cause.
   const deathTotal=Object.values(current.deaths||{}).reduce((sum,n)=>sum+(Number(n)||0),0);
   const expected=current.startingPopulation+current.births+current.arrivals-deathTotal-current.departures;
   const event=S.unifiedCatalog?.events?.find(e=>e.triggerSource==='demography.report.seasonal');
   const title=event?.title||'La vita segue il suo corso';
   const seasonLabel=seasonNames[current.season]||'la stagione trascorsa';
   const parts=[`Alla fine di ${seasonLabel.toLowerCase()} il censimento conta ${snapshot.total} persone (inizio: ${current.startingPopulation}).`,
     `Il registro contiene ${current.births} nascite e ${deathTotal} decessi; arrivi esterni ${current.arrivals}, partenze esterne ${current.departures}.`,
     'ATTENZIONE: verifica demografica non superata. I totali registrati non sono certificati come completi e non è stata attribuita alcuna causa mancante.',
     `Anomalia tecnica: ${issue.message}`];
   const detail=parts.join(' ');
   const template=event?.text||'{{apertura}} {{dettaglio}}';
   const report={...current,endDay:S.day,endingPopulation:snapshot.total,net:snapshot.total-current.startingPopulation,
     seasonName:seasonLabel,expectedPopulation:expected,unexplainedDifference:snapshot.total-expected,
     status:'non-certificato',certified:false,auditIssue:issue.message,title,
     text:String(template).replaceAll('{{stagione}}',seasonLabel.toLowerCase())
       .replaceAll('{{popolazione_iniziale}}',String(current.startingPopulation))
       .replaceAll('{{popolazione_finale}}',String(snapshot.total))
       .replaceAll('{{apertura}}','Resoconto demografico provvisorio.')
       .replaceAll('{{dettaglio}}',detail)};
   if(!Array.isArray(S.demographyReports))S.demographyReports=[];
   S.demographyReports.push(report);
   note('cronaca',report.title,report.text,null);
   report.feedId=S.feed[0]?.id||null;
   note('avvisi','Verifica demografica non superata',
     `Il rapporto della stagione terminata alla ${S.day}ª alba è consultabile nella cronaca, ma non è certificato: ${issue.message}. Il registro originale è stato conservato.`,null);
  }
  const nextSeason=(season()+1)%4,nextYear=nextSeason===0?year()+1:year();
  S.demographySeason=this.initial();S.demographySeason.startDay=S.day+1;
  S.demographySeason.season=nextSeason;S.demographySeason.year=nextYear;
 }}
};

const MetricsEngine={
  limit:361,
  normalize(o){
    WorkMetricsEngine.normalize(o);
    if(!o.metrics||typeof o.metrics!=='object')o.metrics={history:[]};
    const rows=Array.isArray(o.metrics.history)?o.metrics.history:[];
    const keys=['day','population','women','men','food','protected','accessible','produced','consumed','required','decay','births','deaths','work','theoretical'];
    const cleaned=[];
    for(const raw of rows){
      if(!raw||!Number.isInteger(Number(raw.day))||Number(raw.day)<1||Number(raw.day)>Number(o.day))continue;
      const row={};for(const key of keys){const n=Number(raw[key]);row[key]=Number.isFinite(n)?Math.max(0,n):0;}
      row.day=Math.floor(row.day);
      if(cleaned.length&&row.day<=cleaned[cleaned.length-1].day)continue;
      cleaned.push(row);
    }
    o.metrics.history=cleaned.slice(-this.limit);
  },
  capture(){
    WorkMetricsEngine.capture();
    if(!S.metrics)this.normalize(S);
    const rows=S.metrics.history;
    if(rows.length&&rows[rows.length-1].day===S.day)return;
    const active=Object.values(S.regions).filter(r=>r.pop>0);
    const all=Object.values(S.regions);
    const today=active.map(r=>({r,last:r.civ?.last?.lastAlba===S.day?r.civ.last:null}));
    const sum=(fn)=>today.reduce((v,x)=>v+(Number(fn(x))||0),0);
    let women=0,men=0;
    for(const r of active){const c=CivEngine.ensure(r);women+=DemographySex.total(c,'f');men+=DemographySex.total(c,'m');}
    const protectedFood=active.reduce((v,r)=>v+StockEngine.held(r),0);
    const food=all.reduce((v,r)=>v+Math.max(0,Number(r.food)||0),0);
    rows.push({day:S.day,population:populationInt(populations()),women,men,food,
      protected:protectedFood,accessible:Math.max(0,active.reduce((v,r)=>v+(Number(r.food)||0),0)-protectedFood),
      produced:sum(x=>x.last?.stockFresh),consumed:sum(x=>x.last?.foodConsumed),
      required:sum(x=>x.last?.foodRequired),decay:sum(x=>x.last?.foodDecay),
      births:sum(x=>x.last?.youngBirths),deaths:sum(x=>(x.last?.naturalDeaths||0)+(x.last?.hungerDeaths||0)+(x.last?.exposureDeaths||0)),
      work:active.reduce((n,r)=>n+CivEngine.workers(CivEngine.ensure(r)),0),
      theoretical:active.reduce((n,r)=>n+CivEngine.theoreticalWorkers(CivEngine.ensure(r)),0)});
    if(rows.length>this.limit)rows.splice(0,rows.length-this.limit);
  },
  latest(){const a=S.metrics?.history||[];return a.length&&a[a.length-1].day===S.day?a[a.length-1]:null;},
  previous(){const a=S.metrics?.history||[];return a.length>1&&a[a.length-2].day===S.day-1?a[a.length-2]:null;},
  indicator(label,value,hint='',alert=false){return `<div class="mc-metric${alert?' mc-metric-alert':''}"><small>${esc(label)}</small><strong>${esc(String(value))}</strong>${hint?`<em>${esc(hint)}</em>`:''}</div>`;},
  chart(title,lines,days=90,unit='',regionalSource=null){
    const source=(regionalSource||S.metrics?.history||[]).filter(x=>x.day>=S.day-days+1);
    const colors=['#4b765d','#b07842','#9b5346'];
    const palette=lines.map((l,i)=>({...l,color:colors[i%colors.length]}));
    const caption=`${source.length?`Albe ${source[0].day}–${source[source.length-1].day}`:'Nessuna alba registrata'} · ${unit||'valori effettivi'}`;
    const start=`<div class="mc-chart-panel"><h3>${esc(title)}</h3><p>${esc(caption)}. Storico conservato: ultime ${this.limit-1} albe.</p>`;
    if(source.length<2)return start+'<div class="mc-chart-empty">Servono almeno due albe registrate per confrontare l’andamento. I salvataggi precedenti non contengono uno storico ricostruibile.</div></div>';
    const ww=560,hh=213,margin={left:49,right:13,top:17,bottom:29};
    const x0=margin.left,x1=ww-margin.right,y0=margin.top,y1=hh-margin.bottom;
    const data=palette.flatMap(l=>source.map(r=>Number(r[l.key])).filter(Number.isFinite));
    let low=Math.min(0,...data),high=Math.max(1,...data);
    if(high-low<1e-8)high=low+1;
    const toX=(d)=>x0+(d-source[0].day)/(source[source.length-1].day-source[0].day)*(x1-x0);
    const toY=(v)=>y1-(v-low)/(high-low)*(y1-y0);
    const n=v=>Number(v).toFixed(2);
    let svg=`<svg viewBox="0 0 ${ww} ${hh}" role="img" aria-label="${esc(title)}: andamento da alba ${source[0].day} a ${source[source.length-1].day}">`;
    for(let i=0;i<=4;i++){const v=low+(high-low)*i/4,y=toY(v);svg+=`<line x1="${x0}" y1="${n(y)}" x2="${x1}" y2="${n(y)}" stroke="#cbbca1" stroke-dasharray="3 4"/><text x="${x0-8}" y="${n(y+4)}" text-anchor="end" font-size="10" fill="#6a675a">${esc(fmt(v,high>150?0:1))}</text>`;}
    for(let i=0;i<=4;i++){const d=source[0].day+Math.round((source[source.length-1].day-source[0].day)*i/4),x=toX(d);svg+=`<text x="${n(x)}" y="${hh-7}" text-anchor="middle" font-size="10" fill="#6a675a">${d}</text>`;}
    for(const line of [...palette].reverse()){const d=source.map(r=>[toX(r.day),toY(Number(r[line.key])||0)]);svg+=`<polyline fill="none" stroke="${line.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${d.map(p=>p.map(n).join(',')).join(' ')}"/>`;const last=d[d.length-1];svg+=`<circle cx="${n(last[0])}" cy="${n(last[1])}" r="3.4" fill="${line.color}"><title>${esc(line.label)}: ${esc(fmt(Number(source[source.length-1][line.key])||0,2))}</title></circle>`;}
    svg+='</svg>';
    return start+svg+`<div class="mc-chart-legend">${palette.map(l=>`<span><i style="background:${l.color}"></i>${esc(l.label)}: ${fmt(Number(source[source.length-1][l.key])||0,2)}</span>`).join('')}</div></div>`;
  },
  charts(kind){
    if(!S.settings.technical)return '';
    if(kind==='population')return this.chart('Andamento della popolazione',[{key:'population',label:'Abitanti'}],90,'persone')+`<details class="mc-chart-details"><summary>Confronta l’intero anno (360 albe)</summary>${this.chart('Popolazione · ultime 360 albe',[{key:'population',label:'Abitanti'}],360,'persone')}</details>`;
    if(kind==='food')return this.chart('Cibo immagazzinato',[{key:'food',label:'Totale'},{key:'protected',label:'Quota protetta'},{key:'accessible',label:'Prelevabile'}],90,'unità di Cibo')+this.chart('Produzione e fabbisogno per alba',[{key:'produced',label:'Produzione nei campi'},{key:'required',label:'Fabbisogno'},{key:'consumed',label:'Consumate'}],90,'Cibo / alba')+`<details class="mc-chart-details"><summary>Confronta l’intero anno (360 albe)</summary>${this.chart('Scorte · ultime 360 albe',[{key:'food',label:'Totale'},{key:'protected',label:'Protetta'}],360,'unità di Cibo')}${this.chart('Produzione e fabbisogno · ultime 360 albe',[{key:'produced',label:'Produzione'},{key:'required',label:'Fabbisogno'}],360,'Cibo / alba')}</details>`;
    return '';
  }
};

function showInfo(kind){const count=populations();let intro='',title='',data='';if(kind==='population'){intro='LA COMUNITÀ';title='Una vita condivisa';data=`${S.settings.technical?`<p>Le generazioni crescono e invecchiano: 30 albe corrispondono a un mese di età e 360 a un anno. Il consumo, il lavoro, la fertilità e la mortalità dipendono dall’età; nascite e spostamenti distinguono anche donne e uomini.</p>`:'<p>Composizione, lavoro e andamento della comunità. Le scelte alimentari possono influenzare le generazioni future.</p>'}${(()=>{const latest=MetricsEngine.latest(),current=Object.values(S.regions).filter(r=>r.pop>0),women=current.reduce((n,r)=>n+DemographySex.total(CivEngine.ensure(r),'f'),0),men=current.reduce((n,r)=>n+DemographySex.total(CivEngine.ensure(r),'m'),0),work=current.reduce((n,r)=>n+CivEngine.workers(CivEngine.ensure(r)),0),theory=current.reduce((n,r)=>n+CivEngine.theoreticalWorkers(CivEngine.ensure(r)),0);return `<div class="mc-metrics">${MetricsEngine.indicator('Popolazione complessiva',populationInt(populations())+' persone','Compresi i gruppi in viaggio')}${MetricsEngine.indicator('Donne nei campi',women+'','Residenti')}${MetricsEngine.indicator('Uomini nei campi',men+'','Residenti')}${S.settings.technical?MetricsEngine.indicator('Lavoratori equivalenti',fmt(work,1),'Su '+fmt(theory,1)+' teorici'):MetricsEngine.indicator('Forze della comunità',theory<.0001?'Nessuno può lavorare':work/theory<.35?'Molto indebolite':work/theory<.75?'Affaticate':'Buone','Condizioni degli abitanti')}${MetricsEngine.indicator('Nati nell’ultima alba',latest&&latest.day>1?latest.births:'—','Solo nei campi')}${MetricsEngine.indicator('Morti naturali/fame/esposizione',latest&&latest.day>1?latest.deaths:'—','Naturali, fame ed esposizione')}</div>`;})()}${CommunitySignals.byCategory('population')}${MetricsEngine.charts('population')}${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const c=CivEngine.ensure(r),bands=DemographyV119.summary(c);return `<div class="region-block"><h3>${esc(displayName(r.id))} · ${populationInt(r.pop)} abitanti</h3><p class="option-desc">Composizione: ${DemographySex.total(c,'f')} donne · ${DemographySex.total(c,'m')} uomini.${S.settings.technical?` Età riproduttive: ${DemographySex.reproductive(c).women} donne e ${DemographySex.reproductive(c).men} uomini.`:''}</p><p class="option-desc">Distribuzione del cibo: ${esc(FoodDistributionEngine.label(FoodDistributionEngine.current()))}.${Number(S.social?.collectiveChoice?.effect?.floor)>0&&S.social?.collectiveChoice?.effect?.type==='garanzia_razione'?` Una prima parte viene assicurata a tutte le fasce (fino al ${fmt(100*S.social.collectiveChoice.effect.floor,0)}% del fabbisogno, nei limiti del cibo disponibile).`:S.social?.collectiveChoice?.effect?.type==='priorita_cacciatori'?' Nei giorni di scarsità i cacciatori assegnati ricevono la prima razione, poi si applica il Primo Patto.':''}</p>${(()=>{const w=HealthEngine.totals(c);if(!w.count)return '';const deficit=w.lieve*HealthEngine.config.need.lieve+w.seria*HealthEngine.config.need.seria+w.grave*HealthEngine.config.need.grave>r.medicinal+1e-9;return `<p class="option-desc"><strong>Feriti presenti:</strong> ${w.count} (${w.lieve} lievi, ${w.seria} serie, ${w.grave} gravi). ${deficit?'Le piante medicinali locali sono insufficienti per cure complete.':'La politica «Cure per tutti» è in vigore.'}</p>`;})()}${bands.some((b,i)=>b.persons>1e-6&&HungerEngine.ensure(c)[i]>=3)?`<p class="option-desc" style="color:#984b35"><strong>La fame sta debilitando la comunità:</strong> ${S.settings.technical?`gli abitanti riescono a utilizzare soltanto il ${fmt(CivEngine.theoreticalWorkers(c)>0?CivEngine.workers(c)/CivEngine.theoreticalWorkers(c)*100:100,0)}% della loro capacità lavorativa teorica. `:''}Le persone fanno più fatica a svolgere i lavori del campo e a procurarsi cibo. Per riprendersi serviranno provviste e tempo.</p>`:''}${!S.settings.technical?`<div class="region-data"><span>Giovani · 0–15 anni</span><strong>${bands.slice(0,3).reduce((n,b)=>n+populationInt(b.persons),0)} persone</strong></div><div class="region-data"><span>Adulti · 16–59 anni</span><strong>${bands.slice(3,5).reduce((n,b)=>n+populationInt(b.persons),0)} persone</strong></div><div class="region-data"><span>Anziani · 60+ anni</span><strong>${populationInt(bands[5].persons)} ${populationInt(bands[5].persons)===1?'persona':'persone'}</strong></div>`:bands.map((b,i)=>`<div class="region-data"><span>${esc(b.name)} anni</span><strong>${populationInt(b.persons)} persone${S.settings.technical?` · ${DemographySex.summary(c)[i].women} donne, ${DemographySex.summary(c)[i].men} uomini · lavoro teorico ${fmt(b.workers,2)} → effettivo ${fmt(b.workers*HungerEngine.capacityForBand(HungerEngine.ensure(c)[i],i),2)} · fabbisogno attuale ${fmt(b.food,2)}${c.last?.lastAlba===S.day&&c.last?.foodDistribution?.ratios?` · ultima razione ${fmt(c.last.foodDistribution.ratios[i]*100,1)}% (${fmt(c.last.foodDistribution.received[i],2)}/${fmt(c.last.foodDistribution.needs[i],2)} nell’alba appena conclusa)`:''} · denutrizione ${fmt(HungerEngine.ensure(c)[i],1)} albe equivalenti (${esc(HungerEngine.stage(HungerEngine.ensure(c)[i]))}) · rischio base se a digiuno ${fmt(HungerEngine.risk(HungerEngine.ensure(c)[i])*100,2)}% × vulnerabilità anagrafica (ridotto dalle razioni) · morti naturali attese/anno ${fmt((()=>{let d=0;const band=AGE_BANDS_V119[i];for(let age=band.from*12;age<Math.min(DemographyV119.months,band.to*12);age++)d+=(Number(c.ageMonths[age])||0)*DemographyV119.mortalityAnnual(age);return d})(),3)}`:''}</strong></div>`).join('')}${S.settings.technical?`<div class="notice">Lavoratori teorici ${fmt(CivEngine.theoreticalWorkers(c),2)} · capacità dopo la denutrizione ${fmt(CivEngine.workers(c),2)} (${fmt(CivEngine.theoreticalWorkers(c)>0?100*CivEngine.workers(c)/CivEngine.theoreticalWorkers(c):100,1)}%) ${c.predatorInterruptions?.some(e=>e.until>=S.day)?` · attività ridotte per pericolo animale (${c.predatorInterruptions.filter(e=>e.until>=S.day).map(e=>e.activity==='tutte'?'tutte le attività':e.activity==='esterno'?'Raccolta e Caccia':e.activity).join(', ')})`:''} · fabbisogno attuale ${fmt(CivEngine.ration(c),2)} Cibo/alba · mortalità naturale attesa ${fmt(DemographyV119.expectedAnnualNaturalDeaths(c),2)}/anno · nascite potenziali ${fmt(DemographyV119.expectedAnnualBirths(c),2)}/anno · 360 albe = 1 anno</div>${c.last?.lastAlba===S.day&&c.last?.foodDistribution?.ratios?`<div class="notice" style="margin-top:8px;border-left:3px solid ${c.last.foodFactor<.999?'#a34d37':'#7a8f74'}"><strong>Ultima alba · distribuzione effettiva</strong> — ${Number(c.last.foodDistribution.sharedFloor)>0?`Garanzia comune impostata al ${fmt(c.last.foodDistribution.sharedFloor*100,0)}% per ciascuna fascia (entro il cibo disponibile); il resto segue «${esc(FoodDistributionEngine.label(c.last.foodDistribution.rule))}». `:''}${c.last.foodDistribution.hunterPeople>0?`Precedenza a circa ${fmt(c.last.foodDistribution.hunterPeople,0)} cacciatori assegnati: ${fmt(c.last.foodDistribution.hunterReceived,2)} Cibo ricevuto prima delle altre quote; la distribuzione resta aggregata per età e sesso. `:''}Consumati ${fmt(c.last.foodConsumed||0,2)} su ${fmt(c.last.foodRequired||0,2)} Cibo richiesto prima del ciclo vitale. Morti per fame ${populationInt(c.last.hungerDeaths||0)}, morti naturali ${populationInt(c.last.naturalDeaths||0)}, morti per esposizione ${populationInt(c.last.exposureDeaths||0)} (persone effettive, conteggi interi). Le razioni elencate sopra si riferiscono alla popolazione all’inizio dell’ultima alba; il fabbisogno «attuale» usa i sopravvissuti, quindi può risultare inferiore. La mortalità per fame dipende dalla denutrizione accumulata, non soltanto dalla razione odierna; il lavoro e la fertilità calano già prima delle morti. La capacità di lavoro riportata si riferisce alla situazione attuale e il lavoro dell’ultima alba a quella di inizio alba. Durante il recupero i rischi e le limitazioni diminuiscono gradualmente.</div>`:''}`:''}</div>`;}).join('')}${!Object.values(S.regions).some(r=>r.pop>0)&&populations()===0?'<p class="option-desc" style="color:#984b35"><strong>La civiltà non ha più superstiti.</strong> Nessun abitante rimane nei campi o nei gruppi in viaggio.</p>':''}${S.migrations.length?`<div class="region-data"><span>Persone in trasferimento</span><strong>${S.migrations.reduce((a,m)=>a+m.people,0)} persone</strong></div>`:''}`;
 if(S.settings.technical){
   data+=`<details class="notice" style="margin-top:12px"><summary style="cursor:pointer"><strong>Modello demografico · mortalità e fertilità annue</strong></summary>
   <p><strong>Fame e demografia intera v1.21.4:</strong> ogni alba senza cibo aggiunge 1 giorno-equivalente; mezza razione ne aggiunge 0,5; la razione piena ne recupera 1,1; la moderazione lieve accumula privazioni molto lentamente. Il lavoro cala progressivamente già dopo 2 giorni equivalenti; dopo circa 21 giorni senza nutrimento ne resta intorno al 20% nella fascia adulta sana. La fertilità viene progressivamente frenata; la mortalità aggiuntiva cresce dopo una privazione persistente, con maggiore vulnerabilità per bambini e anziani. Non sono soglie biologiche universali: bilanciamento da playtest, assumendo acqua disponibile.</p>
   <p>Un anno comprende 360 albe. I tassi di mortalità sono rischi annui individuali in condizioni ordinarie, prima di fame ed esposizione. La fertilità rappresenta nascite annue per donna della fascia d’età: il motore conteggia le donne effettivamente presenti e verifica la presenza di uomini in età riproduttiva. I coefficienti sono ipotesi di simulazione, non dati certi di una singola popolazione preistorica.</p>
   <div class="region-block"><h3>Mortalità naturale</h3>${DEMOGRAPHY_NATURAL_MORTALITY.map(v=>`<div class="region-data"><span>${v.from}–${v.to===101?'100+':v.to-1} anni</span><strong>${fmt(v.rate*100,1)}%/anno</strong></div>`).join('')}</div>
   <div class="region-block"><h3>Fertilità per donna</h3>${DEMOGRAPHY_FERTILITY.map(v=>`<div class="region-data"><span>${v.from}–${v.to-1} anni</span><strong>${fmt(v.rate,3)} nascite/anno</strong></div>`).join('')}</div>
   </details>`;
 }
 }else if(kind==='materials'){
 intro='LE RISORSE DELLA COMUNITÀ';title='Scorte di materiali';
 const regions=Object.values(S.regions),items=regions.map(r=>{const total=Math.max(0,Number(r.material)||0),animal=Math.min(total,Math.max(0,Number(r.animalMaterial)||0));return {r,total,animal,ordinary:total-animal};});
 const sums=items.reduce((a,x)=>({total:a.total+x.total,animal:a.animal+x.animal,ordinary:a.ordinary+x.ordinary}),{total:0,animal:0,ordinary:0});
 data=`<p>I materiali sono conservati nei singoli territori. La quota animale è compresa nel totale, non si aggiunge ad esso.</p><div class="mc-metrics">${MetricsEngine.indicator('Materiali complessivi',fmt(sums.total,1),'Tutti i territori')}${MetricsEngine.indicator('Materiali animali',fmt(sums.animal,1),'Compresi nel totale')}${MetricsEngine.indicator('Materiali comuni',fmt(sums.ordinary,1),'Differenza fra totale e quota animale')}</div>${items.filter(x=>x.r.pop>0||x.total>0).map(x=>`<div class="region-block"><h3>${esc(displayName(x.r.id))}</h3><div class="region-data"><span>Materiali complessivi</span><strong>${fmt(x.total,2)}</strong></div><div class="region-data"><span>Materiali animali</span><strong>${fmt(x.animal,2)}</strong></div><div class="region-data"><span>Materiali comuni</span><strong>${fmt(x.ordinary,2)}</strong></div>${S.settings.technical?`<div class="notice">Le scorte vengono utilizzate dalle attività produttive del territorio. Non vengono condivise automaticamente fra campi.</div>`:''}</div>`).join('')||'<p>Non risultano scorte disponibili.</p>'}`;
 }else if(kind==='food'){
 intro='IL SOSTENTAMENTO';title='Le provviste della civiltà';
 const rows=Object.values(S.regions).filter(r=>r.pop>0).map(r=>{FoodCompositionEngine.ensure(r);return `<div class="region-data"><span>${esc(displayName(r.id))}</span><strong>${S.settings.technical?`${fmt(r.food,1)} unità · ${fmt(r.food/(CivEngine.ration(CivEngine.ensure(r))||1),1)} giorni`:localFoodStatus(r)+' · '+localFoodAutonomy(r).toLowerCase()+' autonomia'}</strong></div>`;}).join('');
 data=`${CommunitySignals.byCategory('food')}${SeasonalPlanning.panel()}<p>Le risorse sono immagazzinate nei singoli campi: una riserva lontana non può sfamare automaticamente un altro insediamento.</p><h3>Categorie alimentari disponibili</h3>${(()=>{const total=FoodCompositionEngine.empty(FoodCompositionEngine.categoryKeys);for(const r of Object.values(S.regions).filter(r=>r.pop>0)){FoodCompositionEngine.ensure(r);for(const k of FoodCompositionEngine.categoryKeys)total[k]+=r.foodByCategory[k];}return FoodCompositionEngine.table(total,FoodCompositionEngine.categoryLabels,'category');})()}<h3>Provenienza delle scorte</h3>${(()=>{const total=FoodCompositionEngine.empty(FoodCompositionEngine.sourceKeys);for(const r of Object.values(S.regions).filter(r=>r.pop>0)){FoodCompositionEngine.ensure(r);for(const k of FoodCompositionEngine.sourceKeys)total[k]+=r.foodBySource[k];}return FoodCompositionEngine.table(total,FoodCompositionEngine.sourceLabels,'source');})()}${(()=>{const m=MetricsEngine.latest(),previous=MetricsEngine.previous(),total=foodTotal(),protectedNow=Object.values(S.regions).filter(r=>r.pop>0).reduce((n,r)=>n+StockEngine.held(r),0),available=Math.max(0,Object.values(S.regions).filter(r=>r.pop>0).reduce((n,r)=>n+(Number(r.food)||0),0)-protectedNow),need=Object.values(S.regions).filter(r=>r.pop>0).reduce((n,r)=>n+CivEngine.ration(CivEngine.ensure(r)),0),delta=m&&previous?m.food-previous.food:null;return `<div class="mc-metrics">${MetricsEngine.indicator('Cibo complessivo',fmt(total,1),'unità')}${MetricsEngine.indicator('Scorte protette',fmt(protectedNow,1),'unità, incluse nel totale')}${MetricsEngine.indicator('Cibo prelevabile',fmt(available,1),'unità nei campi abitati')}${MetricsEngine.indicator('Produzione ultima alba',m&&m.day>1?'+'+fmt(m.produced,1):'—','Raccolta, caccia e altre fonti')}${MetricsEngine.indicator('Consumo ultima alba',m&&m.day>1?fmt(m.consumed,1):'—','unità effettivamente consumate')}${MetricsEngine.indicator('Variazione delle scorte',delta===null?'—':(delta>0?'+':'')+fmt(delta,1),'Dopo consumi e deterioramento',delta!==null&&delta<0)}${MetricsEngine.indicator('Fabbisogno attuale',fmt(need,1),'Cibo / alba')}${MetricsEngine.indicator('Deterioramento ultima alba',m&&m.day>1?fmt(m.decay,1):'—','unità perdute')}${MetricsEngine.indicator('Autonomia stimata',need>0?fmt(available/need,1)+' albe':'—','Cibo prelevabile nei campi, senza nuova produzione né deterioramento')}</div>`;})()}${MetricsEngine.charts('food')}${rows}
  ${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const last=r.civ?.last||{},need=CivEngine.ration(CivEngine.ensure(r)),policy=effectivePolicy(r.id),target=need*StockEngine.days(policy),protectedNow=StockEngine.held(r),availableNow=Math.max(0,r.food-protectedNow),hasShortage=last.stockRestricted&&last.lastAlba===S.day&&protectedNow>1e-6;
   return `<div class="region-block"><h3>${esc(displayName(r.id))} · ${esc(StockEngine.label(policy))}</h3><div class="region-data"><span>Scorte complessive</span><strong>${fmt(r.food,2)} Cibo</strong></div><div class="region-data"><span>Regola di conservazione</span><strong>${esc(StockEngine.ruleText(policy))}</strong></div><div class="region-data"><span>Obiettivo di riserva</span><strong>${fmt(target,2)} Cibo${target>r.food?' · scorte insufficienti per raggiungerlo':''}</strong></div><div class="region-data"><span>Quota protetta ora</span><strong>${fmt(protectedNow,2)} Cibo</strong></div><div class="region-data"><span>Quota prelevabile ora</span><strong>${fmt(availableNow,2)} Cibo</strong></div>${S.settings.technical?`<div class="region-data"><span>Fabbisogno previsto</span><strong>${fmt(need,2)} per alba</strong></div><div class="region-data"><span>Razione desiderata nell'ultima alba</span><strong>${fmt(last.rationTarget??last.foodRequired??0,2)} Cibo</strong></div><div class="region-data"><span>Effettivamente distribuito</span><strong>${fmt(last.foodConsumed||0,2)} Cibo</strong></div><div class="region-data"><span>Accantonato / prelevato ultima alba</span><strong>+${fmt(last.stockReserveAdded||0,2)} / −${fmt(last.stockReserveUsed||0,2)} Cibo</strong></div><div class="region-data"><span>Ripartizione adottata</span><strong>${esc(FoodDistributionEngine.label(last.foodDistribution?.rule||FoodDistributionEngine.current()))}</strong></div>`:''}${hasShortage?`<div class="notice" style="border-left:4px solid #a34d37"><strong>RAZIONI INSUFFICIENTI E SCORTE PROTETTE</strong><p>Le provviste ordinarie non bastano per la razione scelta. Le scorte protette restano custodite dalla tua politica: autorizza un prelievo oppure modifica le scelte alimentari. Il deficit fisiologico viene già calcolato sugli alimenti effettivamente ricevuti.</p><button class="btn-main" data-stock-open="${esc(r.id)}">Rendi prelevabile la riserva, senza cambiare politica</button></div>`:''}</div>`;}).join('')}
  <h3>Stato di conservazione</h3>${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const q=FoodLotEngine.summary(r);return `<div class="region-block"><h3>${esc(displayName(r.id))}</h3><div class="region-data"><span>Cibo fresco</span><strong>${fmt(q.fresh,2)} Cibo</strong></div>${q.preserved>0?`<div class="region-data"><span>Cibo conservato</span><strong>${fmt(q.preserved,2)} Cibo</strong></div>${Object.entries(q.byMethod).filter(([k,v])=>k!=='fresh'&&v>1e-8).map(([k,v])=>`<div class="region-data"><span>${FoodLotEngine.methods[k]?.label||k}</span><strong>${fmt(v,2)} Cibo</strong></div>`).join('')}`:''}</div>`;}).join('')}<h3>Processi termici avanzati</h3>${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const q=AdvancedThermalEngine.status(r),a=q.stocks,known=[['forni','Forni'],['carbone-vegetale','Carbone vegetale'],['ceramica','Ceramica'],['metallurgia-rame','Metallurgia del rame']].filter(([id])=>TechnologyEngine.known(id));if(!known.length&&!a.charcoal&&!a.ceramics&&!a.copper)return '';return `<div class="region-block"><h3>${esc(displayName(r.id))}</h3><div class="region-data"><span>Capacità conosciute</span><strong>${known.map(x=>x[1]).join(' · ')||'Nessuna'}</strong></div><div class="region-data"><span>Calore disponibile</span><strong>${fmt(q.heatAvailable,2)} unità</strong></div>${a.charcoal>0?`<div class="region-data"><span>Carbone vegetale</span><strong>${fmt(a.charcoal,2)}</strong></div>`:''}${a.ceramics>0?`<div class="region-data"><span>Produzioni ceramiche</span><strong>${fmt(a.ceramics,2)}</strong></div>`:''}${a.copper>0?`<div class="region-data"><span>Rame lavorato</span><strong>${fmt(a.copper,2)}</strong></div>`:''}${q.history?.last?`<div class="region-data"><span>Ultimo processo</span><strong>${esc(q.history.last.label)} · ${fmt(q.history.last.thermal.supplied,2)} calore</strong></div>`:''}</div>`;}).join('')}<h3>Combustibile ordinario</h3>${Object.values(S.regions).filter(r=>r.pop>0).map(r=>{const h=FuelEngine.ensure(r),f=h.last||{};return `<div class="region-block"><h3>${esc(displayName(r.id))}</h3><div class="region-data"><span>Legname disponibile</span><strong>${fmt(r.wood||0,2)}</strong></div><div class="region-data"><span>Richiesta ultima alba</span><strong>${fmt(f.requested||0,2)} legname</strong></div><div class="region-data"><span>Consumata ultima alba</span><strong>${fmt(f.consumed||0,2)} legname</strong></div><div class="region-data"><span>Deficit ultima alba</span><strong>${fmt(f.deficit||0,2)} legname</strong></div>${S.settings.technical?`<div class="region-data"><span>Cottura richiesta / coperta</span><strong>${fmt(f.cookingRequested||0,3)} / ${fmt(f.cookingConsumed||0,3)}</strong></div><div class="region-data"><span>Riscaldamento richiesto / coperto</span><strong>${fmt(f.heatingRequested||0,3)} / ${fmt(f.heatingConsumed||0,3)}</strong></div>`:''}${f.cookingDeficit>0?'<div class="notice" style="border-left:4px solid #a34d37">Il combustibile non basta per la cottura ordinaria: aumenta il rischio alimentare e non sarà possibile alimentare correttamente le future lavorazioni termiche.</div>':''}${f.heatingDeficit>0?'<div class="notice" style="border-left:4px solid #a34d37">Il combustibile non basta per il riscaldamento necessario: l’esposizione al freddo aumenta.</div>':''}</div>`;}).join('')}<div class="notice">${S.settings.technical?`Totale posseduto: ${fmt(foodTotal(),1)} unità.`:`Quadro generale: ${foodMood()}.`} Le riserve continuano a deteriorarsi secondo la capacità di stoccaggio. Ogni trasferimento deve essere organizzato. L'autonomia complessiva è una stima: un campo non può utilizzare da solo le scorte di un altro.</div><button class="btn-outline" data-open="politiche">Apri le politiche delle scorte e delle cure</button>`;
}else{intro='LO SPIRITO DEL POPOLO';title='Una comunità, molte emozioni';data=`${CommunitySignals.byCategory('morale')}<p>Il Morale esprime narrativamente la fiducia e le difficoltà della comunità. In questo momento la comunità appare <strong>${moraleText().toLowerCase()}</strong>.</p>${S.settings.technical?`<div class="region-data"><span>Valore tecnico del Morale</span><strong>${fmt(S.morale,1)} / 100</strong></div>`:''}${CommunitySignals.moraleFactorsHtml()}<div class="notice">Il Morale generale rappresenta una sintesi dei campi. Le controversie e le richieste dei futuri gruppi sociali compariranno qui soltanto quando saranno realmente simulate.</div>`;}openModal(modalShell(intro,title,data+'<button class="btn-main" data-close="1">Torna al mondo</button>'));}
function expeditionPhaseText(e){return e.phase==='outbound'?'In viaggio verso la destinazione':e.phase==='search'?'Ricerca sul posto':'In viaggio verso casa';}
function expeditionSupplyText(e){const need=e.survivors*DAILY_RATION*Math.max(1,remainingExpeditionDays(e));const r=need?e.food/need:2;return r>1.35?'Abbondanti':r>.85?'Adeguate':r>.45?'In diminuzione':r>.12?'Quasi esaurite':'Esaurite';}
function expeditionConditionText(e){if(e.survivors<=0)return 'Nessun contatto';if((e.hungerDays||0)>0)return 'Affamato';if(e.injured>1)return 'Più persone ferite';if(e.injured===1)return 'Una persona ferita';return 'In buone condizioni';}
function expeditionCard(e){const risk=S.settings.technical?DangerEngine.assess(RouteEngine.dailyRegion(e),{from:e.from,crew:e.survivors,depth:e.depth,travelDays:e.travelDays,duration:e.expectedDays,remainingDays:remainingExpeditionDays(e),food:e.food,injured:e.injured,skill:e.departureSkill,equipment:e.departureEquipment}):null;return `<div class="exp-card"><h3>${esc(displayName(e.region))}</h3><div class="exp-row"><span>Modalità</span><strong>${esc((EXP_MODES[e.mode]||EXP_MODES.ordinaria).label)}</strong></div><div class="exp-row"><span>Gruppo</span><strong>${e.survivors} esploratori</strong></div><div class="exp-row"><span>Fase</span><strong>${esc(expeditionPhaseText(e))}</strong></div><div class="exp-row"><span>Provviste</span><strong>${esc(expeditionSupplyText(e))}</strong></div><div class="exp-row"><span>Condizione</span><strong>${esc(expeditionConditionText(e))}</strong></div>${S.settings.technical?`<div class="exp-row"><span>Cibo raccolto dal territorio</span><strong>${fmt(e.foraged||0,2)} unità</strong></div>`:''}<div class="exp-row"><span>Fuori da</span><strong>${elapsedAlbe(S.day-e.started)}</strong></div>${risk?`<div class="region-data"><span>Territorio attualmente attraversato</span><strong>${esc(displayName(RouteEngine.dailyRegion(e)))}</strong></div>`+dangerTechnicalMarkup(risk)+riskPressureTechnicalMarkup(e):''}${expeditionJournal(e,4)}<div class="modal-actions"><button class="btn-outline" data-exp-log="${esc(e.id)}">Cronaca completa</button><button class="btn-outline" data-view-region="${esc(e.region)}">Mostra destinazione</button></div></div>`;}
function showExpeditionLog(id){
 const e=S.expeditions.find(x=>x.id===id);if(!e)return;
 const entries=normalizedExpLog(e);
 const body=`<div class="region-data"><span>Destinazione</span><strong>${esc(displayName(e.region))}</strong></div><div class="region-data"><span>Fase attuale</span><strong>${esc(expeditionPhaseText(e))}</strong></div><div class="modal-rule"></div>${entries.length?entries.map(x=>`<div class="exp-entry ${esc(x.type||'evento')}"><div class="exp-entry-time">${dayLabel(x.day)}<br>${esc(expPhaseName(x.phase))}</div><div class="exp-entry-text">${esc(x.text)}</div></div>`).join(''):'<p>Nessuna voce registrata.</p>'}<div class="modal-actions"><button class="btn-outline" data-view-region="${esc(e.region)}">Mostra destinazione</button><button class="btn-main" data-close="1">Chiudi</button></div>`;
 openModal(modalShell('CRONACA DELLA SPEDIZIONE',displayName(e.region),body));
}
function showExpeditionDetails(regionId){
 const groups=S.expeditions.filter(e=>e.region===regionId);
 if(!groups.length){showRegion(regionId);return;}
 if(S.pending?.kind==='expedition'){modalEvent();return;}
 openModal(modalShell('SPEDIZIONE IN CORSO',groups.length===1?displayName(regionId):`${groups.length} gruppi verso ${displayName(regionId)}`,groups.map(expeditionCard).join('')));
}
function showExpeditions(){
 if(S.pending?.kind==='expedition'){modalEvent();return;}
 const cards=CommunitySignals.byCategory('expeditions')+S.expeditions.map(expeditionCard).join('');
 openModal(modalShell('SPEDIZIONI IN CORSO',S.expeditions.length===1?'1 gruppo fuori dalla comunità':S.expeditions.length?`${S.expeditions.length} gruppi fuori dalla comunità`:'Nessun gruppo in viaggio',cards||'<p>Nessuna spedizione è attualmente in corso.</p><div class="modal-actions"><button class="btn-main" data-close="1">Chiudi</button></div>'));
}
let launchAsDeveloper=false;
function mainMenuShow(){pause();document.getElementById('mainMenu').hidden=false;}
function mainMenuHide(){document.getElementById('mainMenu').hidden=true;document.getElementById('devBanner').hidden=!S.devMode;}
function devRegion(){
 const chosen=reg(ui.selected);
 return chosen?.pop>0?chosen:Object.values(S.regions).find(x=>x.pop>0)||null;
}
function devControls(){
 if(!S.devMode)return;
 const r=devRegion(),c=r?CivEngine.ensure(r):null;
 if(!c)return;
 SkillsEngine.ensure(c);
 const technologyRows=Object.entries(TechnologyEngine.definitions).map(([id,def])=>{
  const t=TechnologyEngine.ensure(id);
  return `<div class="check-row"><span>${esc(def.name)}</span><button class="btn-outline" style="width:auto" data-dev-tech="${esc(id)}">${t.discovered?'Scoperta':'Sblocca'}</button></div>`;
 }).join('');
 const abilities=SkillsEngine.keys.map(k=>`<label>${esc(k)} <input class="modal-input" type="number" min="0" max="100" step="1" data-dev-skill="${esc(k)}" value="${Math.round(c.skills[k])}"></label>`).join('');
 const fieldRows=Object.entries(TerritorialCrops.ensure(r)).map(([id,f])=>`<p class="option-desc">${esc(BotanicalSpeciesCatalog[id]?.name||id)} · ${f.age}/${TerritorialCrops.species[id].growthDays} albe · condizione ${Math.round(f.condition*100)}% · semi ${fmt(f.seeds,2)}</p>`).join('')||'<p class="option-desc">Nessun campo presente.</p>';
 const speciesOptions=Object.keys(TerritorialCrops.species).map(id=>`<option value="${esc(id)}">${esc(BotanicalSpeciesCatalog[id].name)}</option>`).join('');
 const botanical=Object.keys(TerritorialCrops.species).map(id=>{
  const k=BotanicalKnowledge.ensure(c)[id]||{};
  return `<div class="check-row"><span>${esc(BotanicalSpeciesCatalog[id].name)}<small style="display:block">${['recognized','foodUse','reproduction','seasonality'].filter(x=>k[x]).length}/4 conoscenze · ${fmt(TerritorialCrops.availableSeeds(r,id),2)} semi freschi</small></span><button class="btn-outline" style="width:auto" data-dev-botany="${esc(id)}">Completa conoscenze</button></div>`;
 }).join('');
 openModal(modalShell('PARTITA DI COLLAUDO','Strumenti sviluppatore',
 `<p>Regione abitata: <b>${esc(displayName(r.id))}</b>. Le modifiche usano i registri reali della partita e vengono salvate.</p>
 <h3>Botanica · conoscenze</h3>${botanical}
 <h3>Risorse per il test</h3><label>Specie</label><select class="modal-select" id="devSpecies">${speciesOptions}</select>
 <label>Semi identificati freschi da aggiungere alle scorte reali</label><input class="modal-input" id="devSeedAmount" type="number" min="0.1" step="1" value="100"/><button class="btn-outline" id="devAddSeeds">Aggiungi semi (DEV)</button>
 <h3>Campi sperimentali</h3>${fieldRows}<label>Semi da seminare</label><input class="modal-input" type="number" id="devSowAmount" min="0.1" step="1" value="50"/>
 <button class="btn-main" id="devSow">Semina tramite motore reale</button>
 <p class="option-desc">La semina consuma semi reali, richiede conoscenza della riproduzione e autorizzazione o tecnologia. Per provare la mietitura puoi avanzare le albe normalmente.</p>
 <button class="btn-outline" id="devAuthorizeSowing">Autorizza esperimento Semina intenzionale</button>
 <div class="modal-rule"></div><h3>Abilità della comunità</h3>${abilities}<button class="btn-main" id="devSaveSkills">Applica abilità</button>
 <div class="modal-rule"></div><h3>Tecnologie</h3>${technologyRows}
 <p class="option-desc">Sblocco forzato per test: i prerequisiti non vengono inventati. Le tecnologie non implementate non acquistano effetti nuovi.</p><button class="btn-outline" id="devResetMenu">Torna al menu principale</button>`));
}
function devCommit(){save(true);renderAll();devControls();}


let devDraft=null,devSetupFromMenu=false;
function devDraftFromState(){
 const r=devRegion(),c=r?CivEngine.ensure(r):null;
 return {population:40,techs:Object.fromEntries(Object.keys(TechnologyEngine.definitions).map(k=>[k,!!TechnologyEngine.ensure(k)?.discovered])),skills:Object.fromEntries(SkillsEngine.keys.map(k=>[k,c?.skills?.[k]||0])),botany:Object.fromEntries(Object.keys(TerritorialCrops.species).map(k=>[k,false])),seeds:Object.fromEntries(Object.keys(TerritorialCrops.species).map(k=>[k,0])),authorize:false};
}
function showDeveloperSetup(fromMenu=false){
 pause();closeModal();devSetupFromMenu=fromMenu;
 devDraft=devDraftFromState();
 const screen=document.getElementById('devSetupScreen');screen.hidden=false;screen.querySelector('.mc-dev-actions').innerHTML='<button id="devSetupConfirmAgain">Conferma configurazione</button><button class="secondary" id="devSetupCancelAgain">Annulla</button>';
 document.getElementById('mainMenu').hidden=true;
 const tech=Object.entries(TechnologyEngine.definitions).map(([k,d])=>`<label class="mc-dev-check">${esc(d.name)}<input type="checkbox" data-dev-config-tech="${esc(k)}" ${devDraft.techs[k]?'checked':''}></label>`).join('');
 const skills=SkillsEngine.keys.map(k=>`<label class="mc-dev-check">${esc(k)}<input type="number" min="0" max="100" step="1" data-dev-config-skill="${esc(k)}" value="${Math.round(devDraft.skills[k])}"></label>`).join('');
 const plants=Object.keys(TerritorialCrops.species).map(k=>`<label class="mc-dev-check">Conoscenze complete: ${esc(BotanicalSpeciesCatalog[k]?.name||k)}<input type="checkbox" data-dev-config-plant="${esc(k)}"></label><label class="mc-dev-check">Semi freschi aggiuntivi (${esc(BotanicalSpeciesCatalog[k]?.name||k)})<input type="number" min="0" max="100000" step="1" data-dev-config-seeds="${esc(k)}" value="0"></label>`).join('');
 document.getElementById('devSetupContent').innerHTML=`<details class="mc-dev-section" open><summary>Popolazione iniziale</summary><div class="mc-dev-body"><p>Applicata alla creazione di una nuova partita, con coorti generate dal motore.</p><label class="mc-dev-check">Abitanti iniziali <input id="devInitialPopulation" type="number" min="1" max="2000" step="1" value="40"></label><small>La popolazione della partita corrente non viene cambiata da questa opzione.</small></div></details><details class="mc-dev-section"><summary>Tecnologie da sbloccare</summary><div class="mc-dev-body">${tech}</div></details><details class="mc-dev-section"><summary>Abilità della civiltà</summary><div class="mc-dev-body">${skills}</div></details><details class="mc-dev-section"><summary>Botanica e sementi</summary><div class="mc-dev-body">${plants}<label class="mc-dev-check">Autorizza esperimento Semina intenzionale <input type="checkbox" id="devConfigAuthorize"></label></div></details>`;
}
function collectDeveloperSetup(){
 const population=Number(document.getElementById('devInitialPopulation').value);
 if(!Number.isInteger(population)||population<1||population>2000){alert('Popolazione iniziale: scegli un numero intero fra 1 e 2000.');return false;}
 devDraft.population=population;
 document.querySelectorAll('[data-dev-config-tech]').forEach(el=>devDraft.techs[el.dataset.devConfigTech]=el.checked);
 document.querySelectorAll('[data-dev-config-skill]').forEach(el=>devDraft.skills[el.dataset.devConfigSkill]=clamp(Number(el.value)||0,0,100));
 document.querySelectorAll('[data-dev-config-plant]').forEach(el=>devDraft.botany[el.dataset.devConfigPlant]=el.checked);
 document.querySelectorAll('[data-dev-config-seeds]').forEach(el=>devDraft.seeds[el.dataset.devConfigSeeds]=Math.max(0,Math.min(100000,Number(el.value)||0)));
 devDraft.authorize=document.getElementById('devConfigAuthorize').checked;
 return true;
}
function applyDeveloperSetup(initializing=false){
 const r=devRegion(),c=r?CivEngine.ensure(r):null;if(!c){announce('Nessuna regione abitata.');return false;}
 S.devMode=true;SkillsEngine.ensure(c);
 for(const [id,active] of Object.entries(devDraft.techs)){if(active&&!TechnologyEngine.ensure(id)?.discovered)TechnologyEngine.discover(id);}
 for(const [k,n] of Object.entries(devDraft.skills))c.skills[k]=clamp(n,0,100);
 for(const [id,active] of Object.entries(devDraft.botany)){if(active)for(const k of ['recognized','foodUse','reproduction','seasonality'])BotanicalKnowledge.learn(c,id,k);}
 for(const [id,n] of Object.entries(devDraft.seeds)){if(n>0)FoodLotEngine.add(r,'developer','seedsGrains',n,'fresh',id);}
 FoodLotEngine.sync(r);
 if(devDraft.authorize){const tech=TechnologyEngine.ensure('semina-intenzionale');if(tech)tech.experimentAvailable=true;}
 document.getElementById('devBanner').hidden=false;
 if(!initializing){renderAll();save(true);}return true;
}
function closeDeveloperSetup(){document.getElementById('devSetupScreen').hidden=true;devDraft=null;}
function developerNextStep(){if(!collectDeveloperSetup())return;document.querySelectorAll('#devSetupContent input').forEach(x=>x.disabled=true);const buttons=document.querySelector('#devSetupScreen .mc-dev-actions');buttons.innerHTML='<button id="devStartNew">Crea nuova partita</button><button class="secondary" id="devApplyCurrent">Continua partita attuale</button><button class="secondary" id="devEditSetup">Modifica configurazione</button>';}
document.getElementById('devSetupConfirm').addEventListener('click',developerNextStep);
document.getElementById('devSetupBack').addEventListener('click',()=>{closeDeveloperSetup();if(devSetupFromMenu)mainMenuShow();else showSettings()});
document.getElementById('devSetupCancel').addEventListener('click',()=>{closeDeveloperSetup();if(devSetupFromMenu)mainMenuShow();else showSettings()});
document.getElementById('devSetupScreen').addEventListener('click',e=>{
 const id=e.target?.id;
 if(id==='devEditSetup'){document.querySelectorAll('#devSetupContent input').forEach(x=>x.disabled=false);document.querySelector('#devSetupScreen .mc-dev-actions').innerHTML='<button id="devSetupConfirmAgain">Conferma configurazione</button><button class="secondary" id="devSetupCancelAgain">Annulla</button>';return;}
 if(id==='devSetupConfirmAgain'){developerNextStep();return;}
 if(id==='devSetupCancelAgain'){closeDeveloperSetup();if(devSetupFromMenu)mainMenuShow();else showSettings();return;}
 if(id==='devApplyCurrent'){if(!canSave()){announce('Completa prima la decisione pendente.');return;}if(!applyDeveloperSetup())return;closeDeveloperSetup();mainMenuHide();return;}
 if(id==='devStartNew'){if(!canSave()){announce('Completa prima la decisione pendente.');return;}launchAsDeveloper=true;document.getElementById('devSetupScreen').hidden=true;showNewWorldDialog();return;}
});

function bindMainMenu(){
 const el=document.getElementById('mainMenu');
 document.getElementById('menuContinue').onclick=()=>{mainMenuHide();if(S.pending)modalEvent();else if(S.expeditionReports?.length)showExpeditionReport();else if(S.day===1&&!S.origin?.seen){} };
 document.getElementById('menuNew').onclick=()=>{launchAsDeveloper=false;showNewWorldDialog();};
 document.getElementById('menuLoad').onclick=()=>{if(!canSave()){announce('Completa prima la decisione pendente.');return;}document.getElementById('importFile').click();};
 document.getElementById('menuDeveloper').onclick=()=>showDeveloperSetup(true);
 document.getElementById('menuSettings').onclick=()=>{mainMenuHide();showSettings();};
 document.getElementById('menuEvents').onclick=()=>{mainMenuHide();showEventToolsMenu();};
 document.getElementById('devBanner').onclick=devControls;
 document.getElementById('brand').addEventListener('contextmenu',e=>{e.preventDefault();mainMenuShow();});
 el.hidden=false;
}
function showNewWorldDialog(){
 if(!canSave()){announce('Completa la decisione prima di ricominciare.');return;}
 pause();closeModal();document.getElementById('devSetupScreen').hidden=true;
 document.getElementById('mainMenu').hidden=true;
 document.getElementById('worldSeed').value=WorldGen.defaultSeed();
 document.getElementById('newGameScreen').hidden=false;
}
function closeNewGameScreen(){document.getElementById('newGameScreen').hidden=true;mainMenuShow();}
document.getElementById('newGameBack').addEventListener('click',closeNewGameScreen);
document.getElementById('newGameCancel').addEventListener('click',closeNewGameScreen);
// Diagnostica eventi: sola lettura, nessun avanzamento del tempo o applicazione di azioni.
const EventActivationInspectorFix4={
 show(){
  const originalState=S;S=JSON.parse(JSON.stringify(originalState));
  try{
  const state=EventLab.state(),items=state.pack.drafts;
  const actualPending=S.pending?.kind==='registry-lab'?S.pending:null;
  const frozen=actualPending&&items.find(e=>e.id===actualPending.eventId);
  const entries=items.map(e=>{
   const facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()};
   const evaluation=EventLabRules.preview(e,facts),schedule=EventSchedule59.assess(e,state.ledger[e.id],S.day,S.world?.seed||'');
   const d={conditions:evaluation.checks,eligible:evaluation.eligible&&schedule.eligible,schedule};
   const validVariants=(e.textVariants||[]).map(v=>({variant:v,conditions:v.conditions.map(c=>{
    const x=UnifiedConditionBridge511.observe(c,y=>UnifiedConditionBridge511.readGame(y));
    return {op:c.op,pass:x.pass===true,actual:x.actual??null,target:x.target??null};
   })}));
   const sorted=validVariants.filter(v=>v.conditions.every(c=>c.pass)).sort((a,b)=>b.variant.priority-a.variant.priority||a.variant.id.localeCompare(b.variant.id,'it'));
   const selected=sorted[0]?.variant||null;
   const pending=actualPending?.eventId===e.id?actualPending:null;
   const sac=SacredSpeciesSelector.find({...S,social:{...S.social,experiences:S.social?.experiences||{species:{}}}});
   const visibleChoices=e.choices.map(ch=>({id:ch.id,label:ch.label,checks:(ch.when||[]).map(c=>{
    const x=UnifiedConditionBridge511.observe(c,y=>UnifiedConditionBridge511.readGame(y));
    return {op:c.op,pass:x.pass===true,actual:x.actual??null,target:x.target??null};
   })}));
   const can=ch=>ch.checks.every(x=>x.pass);
   const renderedChecks=(d?.conditions||[]).map(c=>'<li>'+esc(c.op)+' · '+(c.pass?'✓ soddisfatta':'✕ non soddisfatta')+' · attuale '+esc(JSON.stringify(c.actual))+' / richiesto '+esc(JSON.stringify(c.target))+'</li>').join('');
   const variants=validVariants.map(v=>'<li>'+esc(v.variant.id)+' · priorità '+v.variant.priority+' · '+(v.conditions.every(c=>c.pass)?'✓ valida':'✕ non valida')+(selected?.id===v.variant.id?' · <b>vincente ora</b>':'')+'<ul>'+v.conditions.map(c=>'<li>'+esc(c.op)+': '+(c.pass?'OK':'NO')+' · '+esc(JSON.stringify(c.actual))+' / '+esc(JSON.stringify(c.target))+'</li>').join('')+'</ul></li>').join('');
   const choices=visibleChoices.map(ch=>'<li>'+esc(ch.label)+' · '+(can(ch)?'✓ disponibile ora':'✕ non disponibile ora')+(ch.checks.length?'<ul>'+ch.checks.map(c=>'<li>'+esc(c.op)+' · '+(c.pass?'OK':'NO')+'</li>').join('')+'</ul>':'')+'</li>').join('');
   const sacred=e.id==='primo-patto'?'<p><b>Specie venerata candidata:</b> '+(sac?esc(sac.species)+' · regione '+esc(sac.regionId):'nessuna specie/regione idonea nello stato attuale')+'</p><p>La quinta scelta richiede la condizione <code>civ.specie_venerata_disponibile</code>. I valori congelati nel pending prevalgono su quelli correnti.</p>':'';
   return '<details class="report-disclosure"'+(pending?' open':'')+'><summary>'+esc(e.title)+' · '+esc(e.id)+' · '+(d?.eligible?'✓ attivabile secondo condizioni e calendario':'non attivabile ora')+'</summary><div class="report-disclosure-body">'+
    '<p><b>Calendario:</b> '+esc(d?.schedule?.reason||'nessuna indicazione')+' · probabilità '+e.activation.chance+'% · '+(state.enabled?'catalogo attivo':'catalogo sospeso')+'</p>'+
    '<p><b>Condizioni:</b></p><ul>'+renderedChecks+'</ul>'+
    '<p><b>Varianti narrative:</b> '+(selected?'ora vincerebbe '+esc(selected.id):'testo principale (nessuna variante valida)')+'</p>'+(variants?'<ul>'+variants+'</ul>':'<p>Nessuna variante definita.</p>')+
    (pending?'<p><b>PENDING CONGELATO:</b> variante '+esc(pending.variantId||'testo principale')+' · specie '+esc(pending.sacredSpecies||'non presente')+' · regione '+esc(pending.sacredRegionId||'non presente')+' · occorrenza '+esc(pending.occurrenceKey||'')+'</p>':'')+
    sacred+'<p><b>Scelte e condizioni:</b></p><ul>'+choices+'</ul>'+
    '<p class="option-desc">La diagnosi fotografa lo stato attuale. Non effettua una scelta, non sorteggia l’attivazione e non modifica il pending.</p></div></details>';
  }).join('');
  const body='<p class="notice">Controllo di sola lettura. Le condizioni mostrate sono valutate sullo stato corrente: probabilità, priorità fra eventi, blocchi e segnali possono influire sull’attivazione effettiva. Per le decisioni già aperte fa fede il pending congelato.</p>'+
   '<p><b>Alba '+S.day+'</b> · '+esc(EventLab.status())+' · '+(S.pending?'decisione pendente':'nessuna decisione pendente')+'</p>'+
   '<div class="modal-actions"><button class="btn-outline" id="exportEventDiagnostic">Esporta diagnosi JSON</button><button class="btn-outline" id="manageEventLab">Anteprima tecnica preesistente</button><button class="btn-main" id="backFromEventDiagnostics">Torna al menu eventi</button></div>'+(entries||'<p>Nessun evento caricato: importa il catalogo esportato dall’Atlante.</p>');
  openModal(modalShell('STRUMENTI · SOLA LETTURA','Diagnostica eventi',body));
  }finally{S=originalState;}
 }
};
function showEventToolsMenu(){
 pause();
 openModal(modalShell('MENU PRINCIPALE · EVENTI','Catalogo e diagnostica eventi',
 `<p>Consulta il catalogo unificato e controlla l’attivazione degli eventi. Gli strumenti di diagnostica non avanzano le albe.</p>
 <button class="btn-main" id="manageUnifiedCatalog44" style="width:100%;margin:9px 0">Catalogo degli eventi</button>
 <button class="btn-outline" id="showEventDiagnostics" style="width:100%;margin:9px 0">Diagnostica eventi</button>
 <button class="btn-outline" id="backEventToolsMenu" style="width:100%;margin:9px 0">Torna al menu principale</button>`));
}
