const RouteEngine={
 marine(id){return ['Mare','Oceano'].includes(EXCEL_REGION_MODEL.regions[id]?.terreno);},
 vertices(id){
  const d=def(id),scale=ROUTE_V072.visualWidthFactor;
  if(!d?.polygon)return [];
  return d.polygon.trim().split(/\s+/).map(pair=>{
   const [x,y]=pair.split(',').map(Number);
   return {x:x/scale,y};
  }).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
 },
 area(poly){if(poly.length<3)return 0;let twice=0;for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];twice+=a.x*b.y-b.x*a.y;
 }return Math.abs(twice)/2;},
 kmPerMapUnit(){
  const ids=REGION_DEFS.map(d=>d.id),km2=ids.reduce((n,id)=>n+(EXCEL_REGION_MODEL.regions[id]?.areaKm2||0),0);
  const pixels=ids.reduce((n,id)=>n+this.area(this.vertices(id)),0);
  return pixels>0&&km2>0?Math.sqrt(km2/pixels):1;
 },
 center(id){const d=def(id);return d?{x:d.cx/ROUTE_V072.visualWidthFactor,y:d.cy}:null;},
 edgeDistanceKm(a,b,scale){
  const ca=this.center(a),cb=this.center(b);
  return ca&&cb?Math.max(1,Math.hypot(ca.x-cb.x,ca.y-cb.y)*scale):Infinity;
 },
 speed(id,ability,equipment,seasonName){
  const m=EXCEL_REGION_MODEL.regions[id],terrain=EXCEL_CIV_MODEL.terrain[m?.terreno]||{};
  if(!m||this.marine(id))return 0;
  const accessibility=clamp(terrain.accessibilita??.65,.12,1.3);
  const seasonFactor=seasonTravelFactor({...def(id),id},seasonName);
  const skillFactor=clamp(.65+Math.max(0,Number(ability)||0)/100,.65,1.65);
  return Math.max(1.5,ROUTE_V072.baseKmDay*accessibility*seasonFactor*skillFactor*(.85+.15*clamp(equipment,0,1)));
 },
 // Dijkstra per TEMPO stimato, non per numero di passaggi o indice numerico.
 plan(from,to,ability=40,equipment=1,seasonName=seasons[season()],allowUnknown=false){
  if(!def(from)||!def(to)||this.marine(from)||this.marine(to))return null;
  const scale=this.kmPerMapUnit(),allowed=id=>allowUnknown||id===from||id===to||Number(reg(id)?.known)>0||Number(reg(id)?.pop)>0;
  const distance={[from]:0},prev={},pending=new Set([from]),done=new Set();
  while(pending.size){
   const node=[...pending].sort((a,b)=>distance[a]-distance[b])[0];pending.delete(node);
   if(node===to)break;if(done.has(node))continue;done.add(node);
   for(const next of EXCEL_REGION_MODEL.regions[node]?.collegamenti||[]){
    if(!EXCEL_REGION_MODEL.regions[next]||this.marine(next)||!allowed(next))continue;
    const km=this.edgeDistanceKm(node,next,scale);
    const travel=km/2/this.speed(node,ability,equipment,seasonName)+km/2/this.speed(next,ability,equipment,seasonName);
    if(distance[next]===undefined||distance[node]+travel<distance[next]-1e-9){
     distance[next]=distance[node]+travel;prev[next]=node;pending.add(next);
    }
   }
  }
  if(distance[to]===undefined)return null;
  const path=[to];while(path[0]!==from){const parent=prev[path[0]];if(!parent)return null;path.unshift(parent);}
  const sections=[];let distanceKm=0;
  if(path.length===1){
   // Ricognizione interna: dal campo al territorio della stessa regione.
   distanceKm=Math.sqrt(Math.max(1,EXCEL_REGION_MODEL.regions[from].areaKm2))*.5;
   sections.push({region:from,days:distanceKm/this.speed(from,ability,equipment,seasonName)});
  }else for(let i=0;i<path.length-1;i++){
   const a=path[i],b=path[i+1],km=this.edgeDistanceKm(a,b,scale);
   distanceKm+=km;
   sections.push({region:a,days:km/2/this.speed(a,ability,equipment,seasonName)});
   sections.push({region:b,days:km/2/this.speed(b,ability,equipment,seasonName)});
  }
  const rawDays=sections.reduce((a,x)=>a+x.days,0);
  const days=Math.max(1,Math.ceil(rawDays));
  const sample=day=>{
   const time=(day+.5)*rawDays/days;let elapsed=0;
   for(const part of sections){elapsed+=part.days;if(time<=elapsed+1e-9)return part.region;}
   return sections.at(-1)?.region||to;
  };
  const outbound=Array.from({length:days},(_,i)=>sample(i));
  // Il ritorno attraversa le stesse zone in ordine inverso.
  const incoming=[...outbound].reverse();
  return {version:1,path,km:distanceKm,days,rawDays,outbound,return:incoming,seasonPlanned:seasonName};
 },
 dailyRegion(expedition,phase=expedition.phase){
  if(phase==='search')return expedition.region;
  const array=expedition.route?.[phase];
  if(!Array.isArray(array)||!array.length)return expedition.region; // salvataggi v0.71
  const index=Math.max(0,Math.min(array.length-1,Math.floor(expedition.phaseProgress||0)));
  return array[index];
 }
};

function expeditionPlan(region,from,crew,objective,depth,supplyKey){
 const d=def(region),source=CivEngine.ensure(reg(from)),terrain=EXCEL_CIV_MODEL.terrain[EXCEL_REGION_MODEL.regions[region]?.terreno||d.type]||{};
 const depthData=EXP_DEPTH[depth]||EXP_DEPTH.ordinaria,supply=supplyKey==='nessuna'?{label:'Nessuna',desc:'Il gruppo parte senza cibo e deve cercare risorse lungo il percorso.',factor:0}:(EXP_SUPPLIES[supplyKey]||EXP_SUPPLIES.moderate);
 EquipmentEngine.ensure(source);
 const exploration=Math.max(1,source.skills?.esplorazione||0),toolStock=Math.max(0,Number(source.tools?.esplorazione)||0),equipped=Math.min(Math.max(0,crew),toolStock),equipmentCoverage=crew>0?clamp(equipped/crew,0,1):0;
 // Capacità naturale separata dagli strumenti: senza attrezzatura il gruppo può viaggiare, ma non riceve una copertura fittizia.
 const naturalCapability=.82,equipmentEffect=naturalCapability+(1-naturalCapability)*equipmentCoverage;
 const terrainFactor=clamp(terrain.esplorabilita??.7,.3,1),seasonFactor=seasonTravelFactor(d);
 const route=RouteEngine.plan(from,region,exploration,equipmentCoverage);
 const travelDays=route?.days??0;
 const searchBase={rapida:4,ordinaria:8,approfondita:14}[depth]||8;
 const objectiveFactor=(EXP_OBJECTIVES[objective]||EXP_OBJECTIVES.generale).label==='Ricognizione generale'?1.08:1;
 const searchDays=Math.max(2,Math.ceil(searchBase*objectiveFactor/(clamp(.72+exploration/130,.72,1.5)*Math.sqrt(Math.max(1,crew)/3)*terrainFactor*seasonFactor*equipmentEffect)));
 const totalDays=route?travelDays*2+searchDays:searchDays,food=route?Math.max(0,Math.ceil(crew*totalDays*DAILY_RATION*supply.factor)):0;
 const estimatedNeed=crew*totalDays*DAILY_RATION; // indipendente dalle provviste selezionate
 const priority=Math.max(0,Number(source.equipmentConfig?.esplorazione?.priority)||0);
 return {route,depth,travelDays,searchDays,totalDays,food,estimatedNeed,terrainFactor,seasonFactor,equipment:equipmentCoverage,equipmentCoverage,equipmentEffect,naturalCapability,toolStock,equipped,equipmentPriority:priority,exploration,depthData,supply,danger:route?DangerEngine.assess(region,{from,crew,depth,duration:totalDays,remainingDays:totalDays,travelDays,food,equipment:equipmentCoverage,skill:exploration}):null};
}
function expeditionEquipmentNarrative(plan,crew){
 const equipped=Math.floor(plan.equipped||0),stock=Math.max(0,plan.toolStock||0),coverage=clamp(plan.equipmentCoverage||0,0,1);
 if(coverage>=.999)return `Il gruppo dispone di attrezzatura da esplorazione per tutti i ${crew} partecipanti.`;
 if(equipped<=0)return 'Il gruppo partirà senza attrezzature specifiche da esplorazione: farà affidamento soltanto sull’esperienza e sulle capacità naturali di viaggio.';
 if(coverage>=.66)return `Quasi tutto il gruppo è equipaggiato: ${equipped} esploratori su ${crew} dispongono di attrezzatura specifica.`;
 if(coverage>=.34)return `Solo una parte del gruppo è equipaggiata: ${equipped} esploratori su ${crew} dispongono di attrezzatura specifica.`;
 return `L’attrezzatura è molto scarsa: soltanto ${equipped} esploratore${equipped===1?'':'i'} su ${crew} dispone di strumenti specifici.`;
}
function expeditionPlanSummary(plan,objective,depth,crew,supplyKey){
 const obj=EXP_OBJECTIVES[objective]||EXP_OBJECTIVES.generale,dep=EXP_DEPTH[depth]||EXP_DEPTH.ordinaria,sup=supplyKey==='nessuna'?{label:'Nessuna',desc:'Il gruppo dovrà procurarsi il cibo esplorando; rischio di fame elevato.'}:(EXP_SUPPLIES[supplyKey]||EXP_SUPPLIES.moderate);
 if(!plan.route){
  const technical=S.settings?.technical?`<div class="exp-technical-calc" style="margin-top:7px"><strong>Dati tecnici:</strong> origine e destinazione non risultano collegate da una rotta terrestre percorribile con le conoscenze attuali.</div>`:'';
  return `<div><strong>Scelte:</strong> ${crew} esploratori · ${esc(obj.label)} · profondità ${esc(dep.label.toLowerCase())} · provviste ${esc(sup.label.toLowerCase())}.</div><div class="crisis" style="margin-top:9px"><strong>La spedizione non può partire:</strong> non esiste un percorso terrestre accessibile verso la regione.</div>${technical}`;
 }
 const terrainText=plan.terrainFactor>=.85?'favorevole':plan.terrainFactor>=.6?'ordinario':'difficile';
 const seasonText=plan.seasonFactor>=.95?'favorevole':plan.seasonFactor>=.7?'impegnativa':'ostile';
 const equipmentText=expeditionEquipmentNarrative(plan,crew);
 const technical=S.settings?.technical?`<div class="exp-technical-calc" style="margin-top:7px"><strong>Calcolo tecnico:</strong> terreno ${terrainText}, stagione ${seasonText}, abilità Esplorazione ${Math.round(plan.exploration)}, attrezzature disponibili ${plan.toolStock.toFixed(2)}, esploratori equipaggiati ${plan.equipped.toFixed(2)}/${crew}, copertura ${(plan.equipmentCoverage*100).toFixed(1)}%, capacità naturale ${(plan.naturalCapability*100).toFixed(0)}%, efficacia complessiva ${(plan.equipmentEffect*100).toFixed(1)}%, priorità produttiva attuale ${plan.equipmentPriority}, dimensione del gruppo e profondità scelta. Rotta ${plan.route.path.map(id=>displayName(id)).join(' → ')} · ${fmt(plan.route.km,1)} km.</div>`:'';
 const danger=S.settings?.technical&&plan.danger?`<div class="exp-technical-calc" style="margin-top:7px"><strong>Pericolosità tecnica:</strong> indice ${fmt(plan.danger.index,1)}/100 · pressione iniziale ${fmt(RiskPressureEngine.calculate(plan.danger,'search'),2)} al giorno · ${Object.entries(plan.danger.components).map(([k,v])=>`${k} ${fmt(v,1)}`).join(' · ')}.</div>`:'';
 return `<div><strong>Scelte:</strong> ${crew} esploratori · ${esc(obj.label)} · profondità ${esc(dep.label.toLowerCase())} · provviste ${esc(sup.label.toLowerCase())}.</div><div style="margin-top:7px"><strong>Durata stimata: ${plan.totalDays} giorni</strong> · ${plan.travelDays} per l’andata, ${plan.searchDays} di ricerca, ${plan.travelDays} per il ritorno.</div><div style="margin-top:7px"><strong>Attrezzatura:</strong> ${esc(equipmentText)}</div>${technical}${danger}<div style="margin-top:7px">${esc(obj.desc)}</div><div style="margin-top:7px">Provviste affidate: <strong>${esc(sup.label)} · ${fmt(plan.food,1)} Cibo</strong>. ${esc(sup.desc)}</div>`;
}
function showExplore(){
 const id=ui.selected;if(!canExplore(id)){announce('Per ora non è possibile esplorare questa regione.');return;}
 const from=exploredFrom(id),start=reg(from);
 const max=expeditionMax(from);
 if(max<EXP_MIN){announce('Il campo non può distaccare un gruppo di esploratori senza compromettere la comunità.');return;}
 const r=reg(id);
 const sizeOptions=Array.from({length:max-EXP_MIN+1},(_,i)=>i+EXP_MIN).map(n=>`<option value="${n}" ${n===Math.min(3,max)?'selected':''}>${n} ${n===1?'persona':'persone'}</option>`).join('');
 const h=modalShell('AZIONE · SPEDIZIONE',`${r.known===0?'Avvistare':r.known===1?'Esplorare':r.known===3?'Aggiornare':'Studiare'} ${displayName(id)}`,`<p>Un gruppo partirà da <strong>${esc(displayName(from))}</strong>. Più persone richiedono più provviste, ma possono ridurre il rischio di perdere l’intera spedizione.</p><label for="crewExp">Quanti esploratori inviare?</label><select id="crewExp" class="modal-select">${sizeOptions}</select><label for="objectiveExp">Obiettivo</label><select id="objectiveExp" class="modal-select">${Object.entries(EXP_OBJECTIVES).map(([k,v])=>`<option value="${k}" ${k==='generale'?'selected':''}>${v.label}</option>`).join('')}</select><label for="depthExp">Profondità</label><select id="depthExp" class="modal-select">${Object.entries(EXP_DEPTH).map(([k,v])=>`<option value="${k}" ${k==='ordinaria'?'selected':''}>${v.label}</option>`).join('')}</select><label for="supplyExp">Provviste affidate al gruppo</label><select id="supplyExp" class="modal-select"><option value="nessuna">Nessuna (ricerca di cibo sul posto)</option><option value="scarse">Scarse</option><option value="moderate" selected>Moderate</option><option value="abbondanti">Abbondanti</option><option value="copiose">Molto abbondanti</option></select><div class="notice" id="expPreview"></div><p class="option-desc">${esc(expeditionWarning(id))} Il gruppo lascia temporaneamente il campo e torna a lavorare soltanto dopo il rientro. Durante la spedizione possono verificarsi incontri e incidenti, anche mortali.${S.settings?.technical?' Il calcolo diagnostico è disponibile nel riquadro tecnico.':''}</p><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="startExpedition">Prepara la spedizione</button></div>`);
 openModal(h);updateExpeditionPreview();
}
function updateExpeditionPreview(){
 const box=$('expPreview');if(!box)return;
 const crew=Number($('crewExp')?.value)||3,objective=$('objectiveExp')?.value||'generale',depth=$('depthExp')?.value||'ordinaria',supplyKey=$('supplyExp')?.value||'moderate',id=ui.selected,from=exploredFrom(id),src=reg(from);
 const plan=expeditionPlan(id,from,crew,objective,depth,supplyKey);
 if(!plan.route){box.innerHTML=expeditionPlanSummary(plan,objective,depth,crew,supplyKey);const b=$('startExpedition');if(b)b.disabled=true;return;}
 // La partenza deve basarsi sulle scorte PRELEVABILI, non sul totale di cui una parte è custodita.
 const free=StockEngine.free(src),protectedNow=StockEngine.held(src),needed=Math.max(0,plan.food-free),eps=1e-7;
 const ready=needed<=eps;
 const enoughTotal=src.food+eps>=plan.food;
 const canRelease=!ready&&enoughTotal&&protectedNow+eps>=needed;
 const ability=ready?'Le scorte prelevabili del campo coprono tutte le provviste che hai scelto di affidare. Questo non garantisce che il gruppo trovi abbastanza cibo durante la spedizione.':
   canRelease?'Le scorte prelevabili non coprono le provviste affidate: puoi autorizzare un prelievo dalla riserva del campo.':
   'Le scorte del campo non coprono le provviste che hai scelto di affidare: riduci il carico oppure procurati altro cibo. Puoi anche scegliere di partire senza provviste, accettando il rischio.';
 const technical=S.settings?.technical?`<div class="exp-technical-calc">Provviste da caricare ${fmt(plan.food,2)} · disponibili ${fmt(free,2)} · protette ${fmt(protectedNow,2)}${needed>eps?` · carico mancante ${fmt(needed,2)}`:''}.</div>`:'';
 const reservePanel=canRelease?`<div class="notice" style="margin-top:10px"><strong>Le scorte protette possono aiutare gli esploratori.</strong><p>Puoi rendere prelevabile soltanto il cibo necessario a preparare questa spedizione. La riserva diminuirà, ma la politica scelta resterà invariata. Il cibo sarà caricato solo quando confermerai la partenza. Se annulli, le provviste già liberate rimarranno disponibili nel campo.</p><button type="button" class="btn-outline" id="releaseExpeditionFood">Libera le provviste necessarie dalla riserva</button></div>`:'';
 const deficitFood=Math.max(0,plan.estimatedNeed-plan.food);
 box.innerHTML=`${expeditionPlanSummary(plan,objective,depth,crew,supplyKey)}<div style="margin-top:7px"><strong>Fabbisogno alimentare stimato:</strong> ${fmt(plan.estimatedNeed,1)} Cibo.</div><div style="margin-top:7px"><strong>Provviste affidate alla partenza:</strong> ${fmt(plan.food,1)} Cibo · ${expeditionCostText(plan.food)}. Saranno sottratte al campo alla partenza.</div><div style="margin-top:7px"><strong>${deficitFood>0?'Cibo da reperire durante il viaggio':'Fabbisogno coperto dalle provviste'}:</strong> ${deficitFood>0?`${fmt(deficitFood,1)} Cibo (stima minima, senza ritardi o perdite)`: 'nessun deficit iniziale stimato'}. La raccolta sul percorso non è garantita.</div><div style="margin-top:7px">${ability}</div>${technical}${reservePanel}`;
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
 journeyProvisionNotice({region:from,detail:`la comunità autorizza l’apertura di ${fmt(released,1)} unità della riserva per preparare una spedizione verso ${displayName(region)}`});
 save();renderAll();updateExpeditionPreview();
 announce('Hai reso prelevabili soltanto le provviste mancanti. Puoi ora confermare la spedizione.');
}

function startExpedition(){
 const region=ui.selected,from=exploredFrom(region),r=reg(from),objective=$('objectiveExp')?.value||'generale',depth=$('depthExp')?.value||'ordinaria',crew=Number($('crewExp')?.value),max=expeditionMax(from),supplyKey=$('supplyExp')?.value||'moderate';
 const plan=expeditionPlan(region,from,crew,objective,depth,supplyKey),mode='ordinaria';
 if(!canExplore(region)){announce('Non puoi avviare questa spedizione.');return;}
 if(!Number.isInteger(crew)||crew<EXP_MIN||crew>max){announce('Il gruppo supera il limite di esploratori disponibili.');return;}
 if(!plan.route){announce('Non esiste un percorso terrestre accessibile per questa spedizione.');return;}
 if(StockEngine.free(r)<plan.food){announce('Le provviste ordinarie non bastano. Se la riserva può coprire la differenza, autorizza il prelievo qui nella preparazione della spedizione.');updateExpeditionPreview();return;}
 r.food-=plan.food;const ageManifest=CivEngine.takePeople(r,crew,'adult');const homeCiv=CivEngine.ensure(r),carriedEquipment=Math.min(Math.max(0,Number(plan.equipped)||0),Math.max(0,Number(homeCiv.tools?.esplorazione)||0));homeCiv.tools.esplorazione=Math.max(0,homeCiv.tools.esplorazione-carriedEquipment);const id=`e${S.day}-${++S.iteration}`;
 const expedition={id,region,from,ageManifest,mode,objective,depth,supply:supplyKey,knowledgeBefore:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,{...ensureKnowledge(reg(region))[k]}])),narrativesBefore:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,knowledgeNarrative(def(region),reg(region),k,ensureKnowledge(reg(region))[k].level)])),faunaBefore:{...(reg(region).faunaKnowledge||{})},crew,survivors:crew,food:plan.food,initialFood:plan.food,travelDays:plan.travelDays,route:plan.route,expectedDays:plan.totalDays,phase:'outbound',phaseProgress:0,searchProgress:0,searchTarget:plan.searchDays,trainingGain:0,trainingDays:0,delay:0,injured:0,departureSkill:plan.exploration,departureEquipment:plan.equipmentCoverage,departureToolStock:plan.toolStock,departureEquipped:plan.equipped,carriedEquipment,returnedEquipment:0,lostEquipment:0,departureEquipmentPriority:plan.equipmentPriority,riskPressure:0,riskDays:0,riskLastDaily:0,riskLastIndex:0,riskPeakDaily:0,riskMaxIndex:0,riskByPhase:{outbound:0,search:0,return:0},discoveries:[],log:[],eventObservations:[],eventDecisionCount:0,eventDeaths:0,hungerRisk:0,riskBonus:0,knowledgeBonus:0,samples:0,triggered:[],foragingBoost:0,foragingDays:0,foragingSession:null,foragingSessions:[],started:S.day};
 expLog(expedition,'partenza',`${crew} esploratori sono partiti da ${displayName(from)} per ${String((EXP_OBJECTIVES[objective]||EXP_OBJECTIVES.generale).label).toLowerCase()}, con profondità ${String((EXP_DEPTH[depth]||EXP_DEPTH.ordinaria).label).toLowerCase()} e provviste ${supplyKey==='nessuna'?'assenti':(EXP_SUPPLIES[supplyKey]||EXP_SUPPLIES.moderate).label.toLowerCase()} (${fmt(plan.food,1)} Cibo). ${expeditionEquipmentNarrative(plan,crew)} Durata stimata: ${elapsedAlbe(plan.totalDays)}.`,S.day,'outbound');S.expeditions.push(expedition);
 note('cronaca','Spedizione partita',`${crew} esploratori partono verso ${displayName(region)}. Obiettivo: ${(EXP_OBJECTIVES[objective]||EXP_OBJECTIVES.generale).label.toLowerCase()}; profondità ${(EXP_DEPTH[depth]||EXP_DEPTH.ordinaria).label.toLowerCase()}; durata stimata ${elapsedAlbe(plan.totalDays)}.`,region);
 closeModal();save();renderAll();announce('La spedizione è partita. Gli esploratori porteranno notizie solo al ritorno.');
}

function narrativeAmount(value,reference=1){
 const ratio=reference>0?value/reference:value;
 if(value<=0.01)return 'nessuna quantità significativa';
 if(ratio<.25)return 'una quantità minima';
 if(ratio<.65)return 'una piccola quantità';
 if(ratio<1.4)return 'una quantità moderata';
 if(ratio<2.6)return 'una quantità abbondante';
 return 'una quantità molto abbondante';
}
function resolveExpedition(e){
 const destination=reg(e.region),source=reg(e.from);if(!destination||!source)return;
 const crew=Math.max(0,Math.floor(e.survivors??e.crew));
 const carried=Math.max(0,Number(e.departureEquipped??e.carriedEquipment)||0),remainingGear=Math.min(carried,Math.max(0,Number(e.carriedEquipment??carried)||0)),survivalShare=clamp(crew/Math.max(1,Number(e.crew)||1),0,1),returned=remainingGear*survivalShare,lost=Math.max(0,carried-returned);
 e.returnedEquipment=returned;e.lostEquipment=lost;
 const abandonedReturn=crew>0&&source.pop<=0&&source.abandonedTo;
 if(crew>0&&!abandonedReturn){
  const c=CivEngine.receivePeople(source,crew,e.ageManifest,Math.max(0,S.day-(e.started||S.day)));
  for(let k=0;k<Math.min(crew,Math.max(0,Number(e.injured)||0));k++)HealthEngine.add(source,'seria','spedizione');
  EquipmentEngine.ensure(c);c.tools.esplorazione=Math.max(0,Number(c.tools.esplorazione)||0)+returned;
  const gain=Math.max(0,Number(e.trainingGain)||0)*clamp(crew/Math.max(1,Number(e.crew)||1),0,1);
  if(gain>0){
   const previous=clamp(Number(c.skills.esplorazione)||0,0,100);
   c.skills.esplorazione=clamp(previous+gain,0,100);
   const applied=c.skills.esplorazione-previous;
   c.lastExpeditionLearning={day:S.day,gain:applied,researchDays:Number(e.trainingDays)||0,expeditionId:e.id};
   // La vista tecnica include il guadagno avvenuto al rientro.
   const d=c.lastSkills?.deltas?.esplorazione;
   if(d){d.after=c.skills.esplorazione;d.change+=applied;d.positive+=applied;}
  }
 }
 if(crew<e.crew)S.morale=clamp(S.morale-(e.crew-crew)*1.8,0,100);
 const mode=EXP_MODES[e.mode]||EXP_MODES.ordinaria;
 let learned=crew>0&&(e.searchProgress>=Math.max(1,e.searchTarget*.55)||e.discoveries.length>0);
 const d=def(e.region),faunaBeforeLevel=faunaDocumentedLevel(destination);
 const knowledgeChanges=learned?advanceKnowledgeFromExpedition(e,destination,d).filter(x=>x.key!=='fauna'):[];
  if((e.objective==='generale'||e.objective==='fauna')&&crew>0&&!abandonedReturn&&Number(e.searchProgress)>0){
  if(!destination.faunaKnowledge)destination.faunaKnowledge={};
  const present=faunaPresente(d,destination),area=Math.max(1,EXCEL_REGION_MODEL.regions[e.region]?.areaKm2||1000);
  const special=e.objective==='fauna',depthBonus=e.depth==='approfondita'?1.35:e.depth==='rapida'?.75:1;
  const days=Math.max(1,Number(e.searchProgress)||1);
  const skill=clamp(((source.civ?.skills?.animali||25)+(source.civ?.skills?.caccia||40)+(source.civ?.skills?.esplorazione||40))/300,.15,1);
  const explored=(EXCEL_CIV_MODEL.terrain[EXCEL_REGION_MODEL.regions[e.region]?.terreno||d.type]?.esplorabilita??.7);
  // La ricognizione copre soltanto una porzione delle terre; le opportunità
  // crescono con persone, albe effettive, abilità e densità animale reale.
  const surveyArea=Math.max(.05,crew*days*(special?.62:.17)*depthBonus*(.65+.35*skill)*clamp(explored,.28,1.15));
  const opportunities=present.map(name=>{
   const pop=Math.max(0,Number(destination.faunaState?.populations?.[name]?.value)||0),density=pop/area;
   const visibility=clamp(FaunaEngine.accessibility(name,pop,e.region),.12,1);
   const prior=civilizationSpeciesRecognition(name);
   const trackChance=1-Math.exp(-density*surveyArea*(special?1.35:1)*(.6+.4*visibility));
   const sightChance=1-Math.exp(-density*surveyArea*(special?.47:.22)*visibility*(prior>=2?1.2:1));
   const salt=[...name].reduce((a,ch)=>(a*37+ch.charCodeAt(0))%100003,23);
   const seed=(e.started||1)*71.37+(S.day||1)*13.81+Number(e.region.slice(1))*131.31+(e.crew||1)*17.11+salt;
   const sight=rand(seed+17.17)<sightChance,trace=!sight&&rand(seed+43.43)<trackChance;
   return {name,pop,sight,trace,weight:Math.max(trackChance,sightChance)};
  }).filter(x=>x.sight||x.trace).sort((a,b)=>Number(b.sight)-Number(a.sight)||b.weight-a.weight);
  let recorded=0,maxContacts=special?(e.depth==='approfondita'?8:6):4;
  for(const x of opportunities){
   if(recorded>=maxContacts)break;
   const previous=destination.faunaKnowledge[x.name]||'ignoto';
   if(x.sight){
    const priorReports=FaunaKnowledgeV138.reports(destination,x.name).some(v=>v.kind==='avvistamento');
    FaunaKnowledgeV138.record(destination,e.region,x.name,'avvistamento','spedizione');
    if(['avvistamento','conosciuta'].includes(previous)&&priorReports)destination.faunaKnowledge[x.name]='conosciuta';
   }else{
    FaunaKnowledgeV138.record(destination,e.region,x.name,'tracce','spedizione');
   }
   recorded++;
  }
  if(recorded){learned=true;e.discoveries.push(recorded===1?'segni o avvistamenti di fauna realmente incontrata':'diverse tracce o osservazioni di fauna nei luoghi attraversati');}
  const faunaAfterLevel=faunaDocumentedLevel(destination);
  if(faunaAfterLevel>faunaBeforeLevel)knowledgeChanges.push({key:'fauna',from:faunaBeforeLevel,to:faunaAfterLevel,text:knowledgeNarrative(d,destination,'fauna',faunaAfterLevel),narrativeChanged:true});
  const stillUnknown=faunaKnowledgeIncomplete(d,destination);destination.knowledgeNovelty=destination.knowledgeNovelty||{};destination.knowledgeNovelty.fauna=stillUnknown;if(!stillUnknown)destination.knowledge.fauna.reliability=Math.max(destination.knowledge.fauna.reliability,.90);destination.known=derivedKnownLevel(destination);
 }
 // La denominazione è un'informazione comunicata al ritorno, autonoma dal grado di conoscenza.
 const nameIntroduced=crew>0&&!abandonedReturn&&!destination.nameKnown&&ensureKnowledge(destination).territorio.level>=1;
 if(nameIntroduced){destination.discoveredName=safeDiscoveredName(e.region);destination.nameKnown=true;}
 // La memoria di un gruppo annientato è perduta; non trasferire né campioni né osservazioni.
 if(crew>0&&!abandonedReturn){commitExpeditionEventObservations(e);source.material=(source.material||0)+(e.samples||0);}
 const discoveries=e.discoveries.length?` Il gruppo riferisce di ${e.discoveries.join(', ')}.`:'';
 const hardships=e.injured?` ${e.injured} persona${e.injured>1?'e sono rientrate ferite':' è rientrata ferita'}.`:'';
 const sustain=` Durante la missione il gruppo ha integrato le provviste con ${narrativeAmount(e.foraged||0,e.crew*DAILY_RATION*3)} di cibo raccolto realmente sul territorio.`;const equipmentOutcome=carried<=0?'':lost<=.001?` Le attrezzature portate con la spedizione sono state tutte riportate al campo.`:returned<=.001?` Le attrezzature portate con la spedizione sono andate perdute.`:` Una parte delle attrezzature è tornata al campo, mentre ${narrativeAmount(lost,carried)} è andata perduta durante il viaggio.`;
 const faunaAfter={...(destination.faunaKnowledge||{})},newFauna=Object.keys(faunaAfter).filter(name=>['avvistamento','conosciuta','studiata'].includes(faunaAfter[name])&&!['avvistamento','conosciuta','studiata'].includes((e.faunaBefore||{})[name]||'ignoto')),newTracks=Object.keys(faunaAfter).filter(name=>faunaAfter[name]==='tracce'&&(e.faunaBefore||{})[name]!=='tracce');if(crew>0&&!abandonedReturn){for(const sp of newFauna)FaunaKnowledgeV138.record(destination,e.region,sp,'avvistamento','spedizione');for(const sp of newTracks)FaunaKnowledgeV138.record(destination,e.region,sp,'tracce','spedizione');}
  const reportData={nameIntroduced,communicatedName:crew>0?officialRegionName(e.region):null,landscapeForageText:crew>0?forageLandscapeText(d,destination):null,vegetationSnapshot:crew>0?observedVegetationProfile(destination):null,floraWithoutForage:crew>0?floraNarrative(d,destination,ensureKnowledge(destination).flora.level,true):null,startedDay:e.started,mode:e.mode,objective:e.objective||'generale',seasonIndex:season(),seasonName:seasonNames[season()],depth:e.depth||'ordinaria',knowledgeBefore:e.knowledgeBefore||{},narrativesBefore:e.narrativesBefore||{},faunaBefore:e.faunaBefore||{},faunaAfter,newFauna,newTracks,knowledgeChanges,knowledgeSnapshot:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,{...ensureKnowledge(destination)[k],...(k==='fauna'?{level:faunaDocumentedLevel(destination)}:{})}])),knowledgeNarratives:Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,knowledgeNarrative(d,destination,k,ensureKnowledge(destination)[k].level)])),supply:e.supply||'moderate',initialFood:Number(e.initialFood??0),crew:e.crew,survivors:crew,injured:e.injured||0,eventDeaths:e.eventDeaths||0,eventCount:(e.triggered||[]).length,predatorEncounters:e.predatorEncounters||0,predatorSpecies:e.predatorSpecies||[],duration:S.day-e.started,expected:e.expectedDays||expeditionDays(e.mode),discoveries:[...e.discoveries],log:normalizedExpLog(e),learned,foraged:e.foraged||0,foragingSessions:(e.foragingSessions||[]).map(x=>({...x})),trainingDays:e.trainingDays||0,trainingGain:crew>0?(e.trainingGain||0)*clamp(crew/Math.max(1,e.crew),0,1):0,riskPressure:Number(e.riskPressure)||0,riskDays:Number(e.riskDays)||0,riskByPhase:{...(e.riskByPhase||{})},riskPeakDaily:Number(e.riskPeakDaily)||0,equipmentSnapshot:{stock:Number(e.departureToolStock)||0,equipped:Number(e.departureEquipped)||0,carried:Number(e.departureEquipped??e.carriedEquipment)||0,abandoned:Math.max(0,carried-remainingGear),returned:Number(e.returnedEquipment)||0,lost:Number(e.lostEquipment)||0,coverage:Number(e.departureEquipment)||0,priority:Number(e.departureEquipmentPriority)||0},route:e.route?{path:[...e.route.path],distanceKm:e.route.km,travelDays:e.route.days}:null};if(crew===0){reportData.discoveries=[];reportData.log=[];reportData.newFauna=[];reportData.newTracks=[];reportData.knowledgeChanges=[];reportData.knowledgeNarratives={};reportData.knowledgeSnapshot={};reportData.faunaAfter={};}if(!S.expeditionArchive)S.expeditionArchive=[];S.expeditionArchive.push({region:e.region,day:S.day,data:JSON.parse(JSON.stringify(reportData))});if(S.expeditionArchive.length>120)S.expeditionArchive.shift();
 if(crew>0){
  if((reportData.newTracks||[]).length){const sp=reportData.newTracks[0]?.species||reportData.newTracks[0]||null;expeditionInformationEvent('expedition.discovery.fauna-traces',{region:e.region,species:typeof sp==='string'?sp:null,detail:'tracce e segni di passaggio'});}
  if((reportData.knowledgeChanges||[]).some(k=>(k.key||k.id||k)==='materiali'))expeditionInformationEvent('expedition.discovery.surface-materials',{region:e.region,detail:'affioramenti e materiali naturali potenzialmente utili'});
}
ExperienceEngine.recordExpedition(reportData,e.region);
 if(crew===0){expeditionReport('La spedizione non è tornata',`Nessuno dei ${e.crew} esploratori inviati verso ${displayName(e.region)} ha fatto ritorno. Le conoscenze raccolte sono perdute.`,e.region,'danger');S.expeditionReports.at(-1).data=reportData;const feed=S.feed.find(f=>f.id===S.expeditionReports.at(-1).feedId);if(feed){feed.expeditionData=reportData;feed.expeditionRegion=e.region;}}
 else {expeditionReport('Rapporto della spedizione',`${crew} esploratori rientrano da ${displayName(e.region)} dopo ${elapsedAlbe(S.day-e.started)}.${hardships}${discoveries}${sustain}${equipmentOutcome}${learned?' Le osservazioni hanno accresciuto la conoscenza della regione.':' Le informazioni non bastano per modificare la conoscenza generale.'}`,e.region,crew<e.crew?'danger':'info');S.expeditionReports.at(-1).data=reportData;const feed=S.feed.find(f=>f.id===S.expeditionReports.at(-1).feedId);if(feed){feed.expeditionData=reportData;feed.expeditionRegion=e.region;}}
 if(abandonedReturn)queueAbandonedReturn({type:'expedition',from:e.from,target:source.abandonedTo,people:crew,ageManifest:e.ageManifest,started:e.started,tools:{esplorazione:returned},eventObservations:[...(e.eventObservations||[])],expeditionId:e.id});
}

function expPhaseName(phase){return phase==='outbound'?'andata':phase==='search'?'ricerca':phase==='return'?'ritorno':'spedizione';}
function expLog(e,type,text,day=S.day,phase=e.phase){
 if(!Array.isArray(e.log))e.log=[];
 const last=e.log[e.log.length-1];
 if(last&&typeof last==='object'&&last.text===text&&last.day===day)return;
 e.log.push({day,type,phase,text});
}
function normalizedExpLog(e){return (e.log||[]).map((x,i)=>typeof x==='string'?{day:(e.started||S.day)+i,type:'evento',phase:'spedizione',text:x}:x);}
function expeditionJournal(e,limit=5){
 const entries=normalizedExpLog(e).slice(-limit);
 if(!entries.length)return '<div class="exp-journal"><h4>CRONACA DELLA SPEDIZIONE</h4><p class="option-desc">Nessun aggiornamento registrato.</p></div>';
 return `<div class="exp-journal"><h4>ULTIME NOTIZIE</h4>${entries.map(x=>`<div class="exp-entry ${esc(x.type||'evento')}"><div class="exp-entry-time">${dayLabel(x.day)}<br>${esc(expPhaseName(x.phase))}</div><div class="exp-entry-text">${esc(x.text)}</div></div>`).join('')}</div>`;
}
function expRand(e,salt){return rand((e.started||1)*97+Number(e.region.slice(1))*43+(e.phaseProgress||0)*17+salt);}
function requestReturn(e,msg){if(e.foragingSession)finishExpeditionForaging(e);if(e.phase!=='return'){e.phase='return';e.phaseProgress=0;}e.delay=0;expLog(e,'fase',msg);}
function remainingExpeditionDays(e){const m={...(EXP_MODES[e.mode]||EXP_MODES.ordinaria),travelDays:e.travelDays||((EXP_MODES[e.mode]||EXP_MODES.ordinaria).travelDays)};if(e.phase==='outbound')return (m.travelDays-e.phaseProgress)+e.searchTarget+e.delay+m.travelDays;if(e.phase==='search')return Math.max(0,e.searchTarget-e.searchProgress)+e.delay+m.travelDays;return Math.max(0,m.travelDays-e.phaseProgress)+e.delay;}
function seasonalForageFactor(){return [1,1,1.1,.5][season()]||1;}
/* v1.07 — Foraggiamento ecologico delle spedizioni.
 * La base è la stessa capacità di raccolta del motore economico; un gruppo
 * in viaggio dedica poco tempo al cibo, mentre una sosta dedicata impiega
 * gran parte della giornata. Fattori di tempo e probabilità SPERIMENTALI.
 * Le unità sono sempre unità di Cibo (non kg), con razione = 0,20/persona.
 */
const EXP_FORAGING={travellingWork:.18,focusedWork:.85,foodDensityReference:120,successBase:.35,successHabitat:.45,successSkill:.20,focusedBonus:.10};
function expeditionForageDay(e,r,dedicated=false){
 const id=r?.id,regional=EXCEL_REGION_MODEL.regions[id];
 if(!regional||e.survivors<=0)return 0;
 const eco=RegionEngine.ensure(r,id),sourceFood=eco?.resources?.commestibile;
 if(!sourceFood||sourceFood.stock<=0||sourceFood.max<=0)return 0;
 const gatherSkill=clamp(Number(reg(e.from)?.civ?.skills?.raccolta??EXCEL_CIV_MODEL.initialSkills.raccolta)||0,0,100);
 const terrain=EXCEL_CIV_MODEL.terrain[regional.terreno]||{};
 const density=Math.max(0,Number(EXCEL_REGION_MODEL.terrain[regional.terreno]?.commestibile)||0);
 const abundance=Math.sqrt(clamp(density/EXP_FORAGING.foodDensityReference,0,1));
 const availability=clamp(sourceFood.stock/sourceFood.max,0,1);
 const accessibility=clamp(Number(terrain.accessibilita)||0,.2,1);
 const habitat=abundance*Math.sqrt(availability)*accessibility;
 const seasonal=Math.max(0,Number(WORK_V033.seasonGather[seasons[season()]])||0);
 const workFraction=dedicated?EXP_FORAGING.focusedWork:EXP_FORAGING.travellingWork;
 const capacity=e.survivors*WORK_V033.baseGatherEfficiency*(.5+gatherSkill/100)*seasonal*workFraction*habitat;
 // La ricerca può fallire. Il tiro è deterministico per spedizione+alba.
 const chance=clamp(EXP_FORAGING.successBase+EXP_FORAGING.successHabitat*habitat+
   EXP_FORAGING.successSkill*(gatherSkill/100)+(dedicated?EXP_FORAGING.focusedBonus:0),.1,.98);
 if(expeditionEventRand(e,dedicated?367:359)>=chance)return 0;
 // Nessun prelievo che ecceda le risorse ambientali: questa chiamata
 // aggiorna lo stesso stock usato dalla comunità e dalla fauna.
 return RegionEngine.consume(r,'commestibile',Math.max(0,capacity));
}
function finishExpeditionForaging(e){
 const session=e.foragingSession;if(!session)return;
 const found=Math.max(0,Number(session.found)||0),consumed=Math.max(0,Number(session.consumed)||0);
 const diff=found-consumed;
 let text;
 if(found<=1e-7)text='La ricerca di cibo non ha dato risultati: durante la sosta sono state consumate soltanto provviste.';
 else if(diff>=.015)text='La ricerca di cibo ha coperto i consumi durante la sosta e ha lasciato qualche provvista aggiuntiva.';
 else if(diff<=-.015)text='Il gruppo ha trovato cibo, ma non abbastanza da compensare le provviste consumate durante la sosta.';
 else text='Il cibo raccolto ha compensato all’incirca le provviste consumate durante la sosta.';
 expLog(e,'evento',text);
 if(!Array.isArray(e.foragingSessions))e.foragingSessions=[];
 e.foragingSessions.push({...session,finished:S.day,balance:diff});
 e.foragingSession=null;e.foragingDays=0;
}

/* Il diario della spedizione contiene le notizie lontane dal campo. Gli eventi
 * non sono mostrati nella cronaca della civiltà finché qualcuno non rientra. */
function expeditionEventRand(e,salt=0){return rand((e.started||1)*97+S.day*109+Number(String(e.region).replace(/\D/g,''))*47+(e.crew||1)*13+salt);}
const ExpeditionNarrativeDetail={
 choose(e,event,ctx){
  const terrain=String(ctx.m?.terreno||'').toLowerCase(),water=String(ctx.m?.acqueInterne||ctx.m?.acqua||'').toLowerCase();
  const sets={
   sentiero:terrain.includes('mont')||terrain.includes('coll')?['un canalone interrompe il percorso','un crepaccio costringe il gruppo a fermarsi','un pendio di roccia friabile rende incerto il passaggio']:terrain.includes('forest')||terrain.includes('bosco')?['un intreccio di tronchi e radici chiude il cammino','la vegetazione diventa troppo fitta per avanzare direttamente']:['una depressione fangosa ostacola il passaggio','il terreno diventa cedevole sotto i passi','un tratto disseminato di massi spezza il cammino'],
   acqua:water.includes('fium')?['un guado è più profondo del previsto','la corrente rende incerto l’attraversamento','una riva scoscesa impedisce di proseguire direttamente']:water.includes('lago')?['la riva diventa fangosa e difficile da seguire','un canneto fitto chiude il passaggio lungo l’acqua']:water.includes('estuar')||water.includes('umid')?['canali secondari e lingue di fango interrompono il cammino','l’acqua nascosta dalla vegetazione rende incerto ogni passo']:['un letto d’acqua profondamente inciso taglia il percorso','il fondo instabile presso l’acqua rallenta il gruppo'],
   orientamento:['le tracce del cammino si dividono e diventano indistinte','i riferimenti lontani scompaiono dietro il terreno','più passaggi sembrano condurre nella stessa direzione','le tracce lasciate dal gruppo non sono più leggibili'],
   fauna:[ctx.species?`la presenza di ${ctx.species.toLowerCase()} blocca il passaggio`:'un animale selvatico compare lungo il cammino','movimenti nella vegetazione costringono il gruppo a fermarsi'],
   isolamento:['i punti di riferimento conosciuti sono ormai lontani','la distanza dal campo pesa sulle decisioni del gruppo','le tracce del ritorno diventano sempre meno sicure','la stanchezza e le scorte ridotte rendono il cammino più incerto']
  };
  const list=sets[event]||['una difficoltà locale interrompe il cammino'];return list[Math.floor(expeditionEventRand(e,71)*list.length)%list.length];
 }
};
function expeditionInformationEvent(source,context={}){
 const event=S.unifiedCatalog?.events?.find(e=>e.triggerSource===source&&e.delivery==='chronicle');if(!event)return false;
 const text=String(event.text||'').replaceAll('{{regione}}',context.region?displayName(context.region):'una regione lontana').replaceAll('{{dettaglio}}',context.detail||'una difficoltà del viaggio').replaceAll('{{specie}}',context.species?` riconducibili a ${context.species.toLowerCase()}`:'');
 note('cronaca',event.title,text,context.region||null);return true;
}
function expeditionEventContext(e,id){
 const r=reg(id),m=EXCEL_REGION_MODEL.regions[id];if(!r||!m)return null;
 const risk=DangerEngine.assess(id,{from:e.from,crew:e.survivors,depth:e.depth,travelDays:e.travelDays,duration:e.expectedDays,remainingDays:remainingExpeditionDays(e),food:e.food,injured:e.injured,skill:e.departureSkill,equipment:e.departureEquipment});
 const animals=Object.entries(r.faunaState?.populations||{}).filter(([name,p])=>p.value>0&&EXCEL_FAUNA_MODEL.species[name]);
 const aggressive=animals.filter(([name,p])=>EXCEL_FAUNA_MODEL.species[name].aggressivita>=20 && p.value/Math.max(1,m.areaKm2)>=.008);
 const unknown=animals.filter(([name])=>!['tracce','avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[name]||'ignoto'));
 return {id,r,m,risk,aggressive,unknown,level:Math.max(0,FishingEngine.waterLevel(m)),remaining:remainingExpeditionDays(e),terrain:EXCEL_CIV_MODEL.terrain[m.terreno]||{},phase:e.phase};
}
function expeditionEventPresentation(p){
 const native=EXP_EVENTS[p.eventId];if(!native)return null;
 const map={sentiero:'spedizione-ostacolo-sentiero',acqua:'spedizione-difficolta-acqua',orientamento:'spedizione-perdita-orientamento',fauna:'spedizione-incontro-fauna',isolamento:'spedizione-isolamento'};
 const declared=S.unifiedCatalog?.events?.find(e=>e.mode==='registry'&&e.delivery==='decision'&&e.id===map[p.eventId]&&e.triggerSource==='expedition.incident.'+p.eventId);
 // Compatibilità salvataggi: nessun testo nativo ricompare se il progetto editoriale manca.
 if(!declared)return {title:'Decisione di sicurezza della spedizione',text:'La definizione editoriale di questo incidente non è disponibile. Il gruppo può procedere con la soluzione prudente prevista dal motore.',choices:[['Adottare la soluzione prudente','Il motore applicherà una sola volta la conseguenza conservativa prevista per questo pericolo.']]};
 const species=p.context?.species,known=species&&civilizationSpeciesRecognition(species)>=2,animal=known?`Il gruppo riconosce ${species.toLowerCase()}. `:'';
 const render=v=>String(v||'').replaceAll('{{dettaglio}}',p.context?.narrativeDetail||'Una difficoltà locale interrompe il cammino').replaceAll('{{specie}}',species||'un animale').replaceAll('{{regione}}',p.context?.region?displayName(p.context.region):'la regione');
 const choices=declared.choices.map(c=>[render(c.label),render(c.description)]);
 if(p.context?.phase==='return'&&['sentiero','acqua','orientamento'].includes(p.eventId)&&choices[2])choices[2]=['Procedere con maggiore cautela','Si impiegano altre albe per affrontare il viaggio di ritorno.'];
 return {title:render(declared.title),text:(p.eventId==='fauna'?animal:'')+render(declared.text||''),choices};
}
function expeditionRecordObservation(e,region,key,progress,species=null){
 if(!Array.isArray(e.eventObservations))e.eventObservations=[];
 e.eventObservations.push({region,key,progress:Math.max(0,Number(progress)||0),species:species||null,day:S.day});
}
function expeditionLoss(e,reason,lethality=0,injury=0,salt=1){
 if(e.survivors<=0)return;
 const protection=clamp(.30*(e.departureSkill||0)/100+.22*(e.departureEquipment||0)+.07*Math.max(0,e.survivors-2),0,.54);
 const hazard=clamp((Number(e.riskLastIndex)||0)/100,.05,1);
 const injuryChance=clamp(injury*(.65+.35*hazard)*(1-protection),0,.85);
 const deathChance=clamp(lethality*(.5+.5*hazard)*(1-protection),0,.35);
 const roll=expeditionEventRand(e,200+salt);
 if(roll<deathChance){e.survivors=Math.max(0,e.survivors-1);e.eventDeaths=(e.eventDeaths||0)+1;DemographySeasonEngine.recordDeath('journey',1,e.from,{expeditionId:e.id,region:e.region,reason});e.injured=Math.min(e.injured||0,e.survivors);expLog(e,'perdita',`Uno degli esploratori ha perso la vita: ${reason}.`);return;}
 if(roll<deathChance+injuryChance){e.injured=Math.min(e.survivors,(e.injured||0)+1);e.delay=Math.max(0,e.delay||0)+1;expLog(e,'ferita',`Un esploratore è rimasto ferito: ${reason}. Il gruppo deve rallentare.`);return;}
 expLog(e,'evento',`Il gruppo ha superato il pericolo senza perdite: ${reason}.`);
}
function applyExpeditionEventChoice(e,p,index){
 const event=p.eventId,region=p.context?.region||e.region,species=p.context?.species||null;
 e.triggered=e.triggered||[];if(!e.triggered.includes(event))e.triggered.push(event);
 if(event==='sentiero'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'percorsi',3);expLog(e,'evento','Gli esploratori hanno cercato una via meno impegnativa, perdendo tempo ma imparando a leggere il territorio.');}
  else if(index===1){expeditionLoss(e,'attraversamento difficoltoso',.065,.28,11);expeditionRecordObservation(e,region,'pericoli',2);}
  else {if(e.phase==='return'){e.delay+=2;expLog(e,'evento','La spedizione rallenta per affrontare l’ultimo tratto con cautela.');}else requestReturn(e,'La missione è stata interrotta per evitare un passaggio troppo rischioso.');}
 }else if(event==='acqua'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'acqua',4);expLog(e,'evento','Il gruppo dedica altre albe alla ricerca di condizioni più favorevoli.');}
  else if(index===1){expeditionLoss(e,'difficoltà nel territorio povero d’acqua',.025,.18,23);}
  else {if(e.phase==='return'){e.delay+=2;expLog(e,'evento','Durante il ritorno il gruppo procede più lentamente.');}else requestReturn(e,'La scarsità di acque interne spinge il gruppo a interrompere la ricerca.');}
 }else if(event==='orientamento'){
  if(index===0){e.delay+=2;expeditionRecordObservation(e,region,'percorsi',5);expLog(e,'evento','Gli esploratori si fermano a interpretare i riferimenti del terreno.');}
  else if(index===1){if(expeditionEventRand(e,243)<.55){e.delay+=2;expLog(e,'evento','Il gruppo deve correggere una deviazione, perdendo albe preziose.');}else expeditionLoss(e,'percorso incerto',.025,.16,31);}
  else {if(e.phase==='return'){e.delay+=3;expLog(e,'evento','Il ritorno viene affrontato con prudenza.');}else requestReturn(e,'Il gruppo rinuncia a proseguire la ricerca per evitare di perdersi.');}
 }else if(event==='fauna'){
  e.predatorEncounters=(e.predatorEncounters||0)+1;
  if(species){if(!Array.isArray(e.predatorSpecies))e.predatorSpecies=[];if(!e.predatorSpecies.includes(species))e.predatorSpecies.push(species);}
  if(index===0){e.delay+=1;expLog(e,'evento','Gli esploratori si allontanano senza provocare gli animali.');}
  else if(index===1){expeditionRecordObservation(e,region,'fauna',5,species);expeditionLoss(e,'osservazione ravvicinata di animali',.018,.17,47);}
  else {expeditionLoss(e,'contatto con animali potenzialmente aggressivi',.13,.38,57);expeditionRecordObservation(e,region,'pericoli',3);}
 }else if(event==='isolamento'){
  if(index===0){e.delay+=2;e.foragingDays=(e.foragingDays||0)+2;e.foragingSession={started:S.day,days:0,found:0,consumed:0,region,planned:2};expLog(e,'evento','Il gruppo decide di fermarsi per due albe a cercare alimenti nel territorio. Il risultato dipenderà dalle risorse disponibili.');}
  else if(index===1){e.delay=Math.max(0,e.delay-1);expeditionLoss(e,'sforzo durante il viaggio con poche scorte',.05,.22,61);}
  else {const drop=Math.min(e.carriedEquipment||0,Math.max(0,(e.carriedEquipment||0)*.35));e.carriedEquipment=Math.max(0,(e.carriedEquipment||0)-drop);if(e.phase!=='return')requestReturn(e,'La spedizione interrompe la ricerca e si concentra sul rientro.');expLog(e,'evento',drop>0?'Per alleggerire il carico sono state abbandonate alcune attrezzature.':'La spedizione rinuncia ad ulteriori rischi per tornare al campo.');}
 }
 // Solo la risoluzione nativa applica il ritardo editoriale; non alterare la produzione di conoscenza.
 const extraDelay=S.unifiedCatalog?.events?.find(x=>x.id==='sped-'+event)?.expeditionExtraDelay??0;
 if(extraDelay>0)e.delay+=extraDelay;
 // Le scelte non trasferiscono anticipatamente esperienza o conoscenze al campo.
}
function commitExpeditionEventObservations(e){
 for(const obs of (e.eventObservations||[])){
  const r=reg(obs.region),d=def(obs.region);if(!r||!d)continue;
  const k=ensureKnowledge(r),item=k[obs.key];if(!item)continue;
  item.progress=Math.max(0,item.progress+(obs.progress||0));
  item.level=clamp(Math.max(item.level,item.progress>=62?3:item.progress>=30?2:item.progress>=12?1:0),0,3);
  item.lastObserved=S.day;item.reliability=Math.max(item.reliability,.7);r.lastObserved=S.day;
  if(obs.species&&r.faunaState?.populations?.[obs.species]?.value>0){
   r.faunaKnowledge=r.faunaKnowledge||{};
   FaunaKnowledgeV138.record(r,obs.region,obs.species,'tracce','spedizione');
  }
  refreshDynamicKnowledgeState(d,r);r.known=derivedKnownLevel(r);
 }
}
function resolveAutomaticExpeditionEvent(e,event,ctx){
 if(event==='condizioni'){e.delay+=1;const detail='condizioni stagionali e locali rendono il cammino più lento';expLog(e,'evento',NativeSlots.apply('condizioni-avverse/intro','Le condizioni stagionali e climatiche rallentano la spedizione.'));expeditionInformationEvent('expedition.notice.adverse-conditions',{region:ctx.id,detail});expeditionRecordObservation(e,ctx.id,'pericoli',S.unifiedCatalog?.events?.find(x=>x.id==='condizioni-avverse')?.nativeThreshold??3);}
 if(event==='tracce'){
  const sorted=ctx.unknown.slice().sort((a,b)=>b[1].value-a[1].value);
  const name=sorted[0]?.[0];if(name){expeditionRecordObservation(e,ctx.id,'fauna',S.unifiedCatalog?.events?.find(x=>x.id==='tracce-nel-territorio')?.nativeThreshold??4,name);expLog(e,'osservazione',NativeSlots.apply('tracce-nel-territorio/intro','Gli esploratori rilevano impronte di animali non ancora identificati.'));}
 }
 if(event==='materiali'){expeditionRecordObservation(e,ctx.id,'materiali',S.unifiedCatalog?.events?.find(x=>x.id==='materiali-superficiali-osservati')?.nativeThreshold??4);expLog(e,'osservazione',NativeSlots.apply('materiali-superficiali-osservati/intro','La ricognizione permette di riconoscere alcune caratteristiche dei materiali superficiali della regione.'));}
}
function triggerExpeditionEvent(e,id){
 if(S.pending||e.survivors<=0)return false;
 if(!Array.isArray(e.triggered))e.triggered=[];
 const ctx=expeditionEventContext(e,id);if(!ctx)return false;
 const known=e.triggered,pressure=Math.max(0,e.riskPressure||0);
 // Opportunità conoscitive non devono dipendere dalla pericolosità.
 if(e.phase==='search'&&!known.includes('tracce')&&ctx.unknown.length&&expeditionEventRand(e,3)<(e.objective==='fauna'?.20:.085)){
  known.push('tracce');resolveAutomaticExpeditionEvent(e,'tracce',ctx);e.riskPressure*=EXP_EVENT_RULES.postEventResidual;return true;
 }
 if(e.phase==='search'&&!known.includes('materiali')&&(ctx.terrain.materiali||0)>.25&&expeditionEventRand(e,7)<(e.objective==='materiali'?.15:.045)){
  known.push('materiali');resolveAutomaticExpeditionEvent(e,'materiali',ctx);e.riskPressure*=EXP_EVENT_RULES.postEventResidual;return true;
 }
 if(pressure<EXP_EVENT_RULES.minPressure)return false;
 if(expeditionEventRand(e,11)>=clamp(.06+(pressure-12)*.006,.06,.58))return false;
 const comp=ctx.risk?.components||{},opts=[];
 function candidate(key,allowed,weight){if(allowed&&!known.includes(key)&&weight>0)opts.push({key,weight});}
 candidate('sentiero',(ctx.terrain.esplorabilita??1)<.95,Math.max(0,(comp.terreno||0))*.90);
 candidate('condizioni',(ctx.risk?.seasonMultiplier||1)>=1.2||comp.stagione>=40,Math.max(0,(comp.stagione||0))*.80);
 candidate('acqua',ctx.level<=1,Math.max(0,(comp.acqua||0))*.65);
 candidate('orientamento',ctx.r.knowledge?.percorsi?.level<2&&(ctx.terrain.esplorabilita??1)<.92,Math.max(0,(comp.orientamento||0))*.75);
 candidate('fauna',ctx.aggressive.length>0,Math.max(0,(comp.fauna||0))*1.3);
 const foodNeed=e.survivors*DAILY_RATION*Math.max(1,ctx.remaining);
 candidate('isolamento',foodNeed>0&&e.food/foodNeed<.75&&ctx.risk?.components?.isolamento>=20,Math.max(0,(comp.isolamento||0))*.9);
 const eligible=opts.filter(x=>EXP_EVENTS[x.key]?.kind==='auto'||(e.eventDecisionCount||0)<EXP_EVENT_RULES.maxDecisionEvents);
 if(!eligible.length)return false;
 let r=expeditionEventRand(e,13)*eligible.reduce((n,x)=>n+x.weight,0),selected=eligible.at(-1)?.key;
 for(const o of eligible){r-=o.weight;if(r<=0){selected=o.key;break;}}
 const event=EXP_EVENTS[selected];if(!event)return false;
 e.riskPressure*=EXP_EVENT_RULES.postEventResidual;
 if(event.kind==='auto'){known.push(selected);resolveAutomaticExpeditionEvent(e,selected,ctx);return true;}
 const species=selected==='fauna'?ctx.aggressive.slice().sort((a,b)=>b[1].value*EXCEL_FAUNA_MODEL.species[b[0]].aggressivita-a[1].value*EXCEL_FAUNA_MODEL.species[a[0]].aggressivita)[0]?.[0]:null;
 const pending={kind:'expedition',eventId:selected,expeditionId:e.id,context:{region:id,species,phase:e.phase,riskPressure:pressure,survivors:e.survivors,food:e.food,remainingDays:ctx.remaining},day:S.day};
 pending.context.narrativeDetail=ExpeditionNarrativeDetail.choose(e,selected,{...ctx,species});
 // Senza scelta nell'Atlante il rischio rimane simulato, ma non viene aperta una finestra nativa.
 const catalogueIds={sentiero:'spedizione-ostacolo-sentiero',acqua:'spedizione-difficolta-acqua',orientamento:'spedizione-perdita-orientamento',fauna:'spedizione-incontro-fauna',isolamento:'spedizione-isolamento'};
 const hasEditorialDecision=S.unifiedCatalog?.events?.some(x=>x.mode==='registry'&&x.delivery==='decision'&&x.id===catalogueIds[selected]&&x.triggerSource==='expedition.incident.'+selected&&Array.isArray(x.choices)&&x.choices.length===3);
 if(!hasEditorialDecision){
  // Prima opzione del motore: via prudente. Evita il blocco di partita e il fallback narrativo.
  known.push(selected);applyExpeditionEventChoice(e,pending,0);
  expLog(e,'evento','Incidente gestito automaticamente con la scelta prudente: evento editoriale assente.');
  return true;
 }
 e.eventDecisionCount=(e.eventDecisionCount||0)+1;known.push(selected);S.pending=pending;expLog(e,'evento','La spedizione incontra una difficoltà e attende una decisione.');
 return true;
}
function processExpeditionDay(e){
 const m=EXP_MODES[e.mode]||EXP_MODES.ordinaria,destination=reg(e.region);if(!destination)return true;
 const currentRegion=reg(RouteEngine.dailyRegion(e))||destination;
 // La fase di viaggio deve rispettare il calcolo reale del piano, non i
 // vecchi giorni fissi della modalità dimostrativa (4 anziché, ad es., 7).
 const travelDays=Math.max(1,Number(e.travelDays)||m.travelDays);
 const consumption=e.survivors*DAILY_RATION;e.food=Math.max(0,e.food-consumption);
 // Le soste deliberate impiegano due albe nella ricerca effettiva di cibo.
 // Ogni alba costa provviste e mantiene la normale esposizione al rischio.
 const dedicated=Boolean(e.foragingSession&&e.foragingDays>0&&e.delay>0);
 const forage=expeditionForageDay(e,currentRegion,dedicated);
 e.food+=forage;e.foraged=(e.foraged||0)+forage;
 if(dedicated){
  e.foragingSession.days++;e.foragingSession.found+=forage;
  e.foragingSession.consumed+=consumption;
  e.foragingDays--;
  if(e.foragingDays<=0)finishExpeditionForaging(e);
 }
 if(e.food<=0&&e.survivors>0){e.hungerDays=(e.hungerDays||0)+1;if(expRand(e,70)<clamp(.08+e.hungerRisk+e.hungerDays*.04,0,.8)){e.survivors=Math.max(0,e.survivors-1);e.eventDeaths=(e.eventDeaths||0)+1;DemographySeasonEngine.recordDeath('journey',1,e.from,{expeditionId:e.id,region:e.region,reason:'fame'});expLog(e,'perdita','La fame ha causato una perdita durante la spedizione.');}}
 RiskPressureEngine.accrue(e);
 if(e.survivors<=0)return true;
 const delayedToday=e.delay>0;
 if(delayedToday)e.delay--;
 triggerExpeditionEvent(e,currentRegion.id);
 if(S.pending)return false;
 if(!delayedToday&&e.phase==='outbound'){e.phaseProgress++;if(e.phaseProgress>=travelDays){e.phase='search';e.phaseProgress=0;expLog(e,'fase','Il gruppo ha raggiunto la regione e ha iniziato l’esplorazione.');}}
 else if(!delayedToday&&e.phase==='search'){
  if(e.survivors>0)accrueExpeditionLearning(e);
  e.searchProgress++;if(e.searchProgress>=e.searchTarget){e.phase='return';e.phaseProgress=0;expLog(e,'fase','La ricerca è terminata e il gruppo ha iniziato il ritorno.');}}
 else if(!delayedToday&&e.phase==='return'){e.phaseProgress++;if(e.phaseProgress>=travelDays||e.survivors<=0)return true;}
 if(e.survivors<=0)return true;
 return false;
}
function showRename(){const id=ui.selected;if(reg(id).known===0)return;openModal(modalShell('LA MEMORIA DEI LUOGHI','Dare un nome al territorio',`<p>Le comunità iniziano a riconoscere i luoghi attraverso i propri racconti. Come chiamerai questa regione?</p><label for="newRegionName">Nome assegnato dalla civiltà</label><input id="newRegionName" class="modal-input" maxlength="35" value="${esc(officialRegionName(id))}"><div class="modal-actions"><button class="btn-outline" data-close="1">Annulla</button><button class="btn-main" id="confirmRename">Assegna nome</button></div>`));}
// v1.36: colonizzazione, migrazione, abbandono e portatori utilizzano
// lo stesso pianificatore geografico delle spedizioni, senza durata fissa.
// La durata viene fissata alla partenza e conservata nel salvataggio.
