const WorkCustom={
 modes:['tutti','maschi','femmine','nessuno'],
 descriptions:{tutti:'Tutti possono partecipare',maschi:'Riservata ai maschi',femmine:'Riservata alle femmine',nessuno:'Attività vietata'},
 initial(){return {access:{},history:[]};},
 normalize(raw){const o=raw&&typeof raw==='object'?raw:this.initial();if(!o.access||typeof o.access!=='object')o.access={};
  for(const k of Object.keys(o.access))if(!WORK_NAMES.includes(k)||!this.modes.includes(o.access[k])||o.access[k]==='tutti')delete o.access[k];
  if(!Array.isArray(o.history))o.history=[];o.history=o.history.slice(-80);return o;},
 rule(kind){return this.normalize(S.workCustom).access[kind]||'tutti';},
 allows(kind,sex){const rule=this.rule(kind);return rule==='tutti'||(rule==='maschi'&&sex==='m')||(rule==='femmine'&&sex==='f');},
 change(kind,rule,fromEvent=false){if(!WORK_NAMES.includes(kind)||!this.modes.includes(rule)||!S.unlocked?.[kind]||(S.pending&&!fromEvent))return false;
  S.workCustom=this.normalize(S.workCustom);const previous=this.rule(kind);if(previous===rule)return false;
  if(rule==='tutti')delete S.workCustom.access[kind];else S.workCustom.access[kind]=rule;
  const name=ACTIVITIES[kind]?.[0]||kind;
  const line=`Per ${name.toLowerCase()}, la comunità stabilisce: ${this.descriptions[rule].toLowerCase()}.`;
  S.workCustom.history.push({day:S.day,kind,rule,previous});S.workCustom.history=S.workCustom.history.slice(-80);
  SocialEngine.remember('consuetudini-lavoro',line);
  note('cronaca','Una consuetudine sul lavoro',line);return true;
 },
 panel(){const names=WORK_NAMES.filter(k=>S.unlocked?.[k]);const opt=names.map(k=>{
  const current=this.rule(k);return `<label class="mc-labor-row"><span><strong>${esc(ACTIVITIES[k]?.[0]||k)}</strong><small>${current==='nessuno'?'Nessun abitante sarà assegnato.':current==='tutti'?'Nessuna limitazione per sesso.':'Regola applicata alle coorti presenti, ad ogni alba.'}</small></span><select class="modal-select" data-work-access="${esc(k)}" aria-label="Consuetudine ${esc(k)}">${this.modes.map(mode=>`<option value="${mode}" ${current===mode?'selected':''}>${esc(this.descriptions[mode])}</option>`).join('')}</select></label>`;}).join('');
  return `<p>Le consuetudini stabiliscono <strong>chi può</strong> svolgere un’attività, non quante persone sono obbligate a farlo. Le direttive restano distinte. Nessuna attività sconosciuta viene sbloccata.</p>
  <div class="notice">Se vieti una professione, i suoi lavoratori tornano disponibili per gli altri incarichi permessi. Nessuna persona, conoscenza o provvista viene eliminata. Un'attività vietata non viene riattivata automaticamente durante le carestie.</div>${opt}
  <p class="option-desc">I gruppi cambiano con età, sesso, popolazione, salute, fame e direttive regionali. Le limitazioni sono consuetudini sociali, non differenze innate di abilità fra uomini e donne.</p>
  ${S.settings.technical?`<h3 class="craft-heading">Ultima alba · assegnazioni per coorte</h3>${this.technicalPanel()}`:''}
  <div class="modal-actions"><button class="btn-main" data-close="1">Torna al mondo</button></div>`;
 },
 technicalPanel(){return Object.values(S.regions).filter(r=>r.pop>0).map(r=>{
  const groups=r.civ?.last?.workPlan?.cohorts||[];
  if(!groups.length)return `<p class="option-desc">${esc(displayName(r.id))}: nessuna assegnazione registrata.</p>`;
  return `<div class="mc-work-region"><h4>${esc(displayName(r.id))}</h4><div class="mc-work-table-wrap"><table class="mc-work-table"><thead><tr><th>Coorte</th><th>Persone</th><th>Capacità</th><th>Incarichi assegnati</th></tr></thead><tbody>${groups.map(g=>`<tr><td>${esc(g.band)} · ${g.sex==='m'?'Maschi':'Femmine'}</td><td>${g.people}</td><td>${fmt(g.capacity,2)}</td><td>${Object.entries(g.jobs||{}).filter(([,n])=>n>1e-8).map(([k,n])=>`${esc(ACTIVITIES[k]?.[0]||k)}: ${fmt(n,2)}`).join(' · ')||'Nessuno'}</td></tr>`).join('')}</tbody></table></div></div>`;
 }).join('');},
 show(){openModal(modalShell('SOCIETÀ · CONSUETUDINI','Chi può svolgere i lavori',this.panel()));}
};
const WorkCohorts={
 groups(c,work){const sexes=DemographySex.ensure(c),debt=HungerEngine.ensure(c),groups=[];
  for(let i=0;i<AGE_BANDS_V119.length;i++){const b=AGE_BANDS_V119[i],start=b.from*12,end=Math.min(DemographyV119.months,b.to*12);
   for(const sex of ['m','f']){let people=0;for(let a=start;a<end;a++)people+=sexes[sex][a];
    if(people>0)groups.push({band:b.name,ageBand:i,sex,people,baseCapacity:people*b.work*(NutritionCohorts.active()?NutritionCohorts.capacity(c,sex,i):HungerEngine.capacityForBand(debt[i],i)),capacity:0,jobs:{}});
   }
  }
  const base=groups.reduce((a,g)=>a+g.baseCapacity,0),factor=base>0?Math.max(0,work)/base:0;
  for(const g of groups)g.capacity=g.baseCapacity*factor;
  return groups;
 },
 assign(groups,active,priorities,previous=null){const totals=Object.fromEntries(WORK_NAMES.map(k=>[k,0]));
  for(const g of groups){const weights=WORK_NAMES.map(k=>({k,w:active[k]&&WorkCustom.allows(k,g.sex)?EconomicVBA.weight(priorities[k]):0}));
   const sum=weights.reduce((a,x)=>a+x.w,0);const reserved=Math.max(0,Number(g.jobs?.avvicinamentoDiretto)||0);g.jobs=reserved>0?{avvicinamentoDiretto:reserved}:{};
   if(sum>0)for(const {k,w} of weights)if(w>0){const q=g.capacity*w/sum;g.jobs[k]=q;totals[k]+=q;}
  }return totals;
 },
 rebalanceHerd(groups,active,p,limit){const total=groups.reduce((v,g)=>v+(g.jobs.allevamento||0),0);if(total<=limit+1e-9)return;
  const factor=clamp(limit/total,0,1);
  for(const g of groups){const old=g.jobs.allevamento||0;if(!old)continue;
   const excess=old*(1-factor);g.jobs.allevamento=old*factor;
   const allowed=WORK_NAMES.filter(k=>k!=='allevamento'&&active[k]&&WorkCustom.allows(k,g.sex));
   const weight=allowed.reduce((sum,k)=>sum+EconomicVBA.weight(p[k]),0);
   if(weight>0)for(const k of allowed)g.jobs[k]=(g.jobs[k]||0)+excess*EconomicVBA.weight(p[k])/weight;
  }
 },
 totals(groups){return Object.fromEntries(WORK_NAMES.map(k=>[k,groups.reduce((sum,g)=>sum+(g.jobs[k]||0),0)]));},
 snapshot(groups){return groups.map(g=>({band:g.band,sex:g.sex,people:g.people,capacity:g.capacity+Math.max(0,Number(g.jobs?.avvicinamentoDiretto)||0),jobs:{...g.jobs}}));}
};

function rPopHasFields(region){return Number(region?.pop)>0&&Object.keys(region.fieldCrops||{}).length>0;}
const TerritorialCropLabor={
 // La quantita' seminata e' l'unita' aggregata di estensione del campo.
 // Massimo lavoro necessario ogni alba, senza dipendere dalla direttiva richiesta.
 carePerSeed:.02,
 demand(region,seasonName){
  if(!['Primavera','Estate','Autunno'].includes(seasonName))return 0;
  let care=0,harvest=0;
  for(const [id,c] of Object.entries(region.fieldCrops||{})){
   const k=TerritorialCrops.species[id];if(!k)continue;
   const seeds=Math.max(0,Number(c.seeds)||0);
   const age=Math.max(0,Number(c.age)||0);
   if((age>=k.growthDays||(age+1>=k.growthDays&&['Primavera','Estate'].includes(seasonName)))&&seasonName===k.harvestSeason){
    // Capacita' riservata alla mietitura: puo' non essere tutta necessaria
    // se le condizioni ambientali hanno ridotto la resa.
    harvest+=c.harvestRemaining===undefined?seeds*k.baseYield:Math.max(0,Number(c.harvestRemaining)||0);
   }else if(age<k.growthDays)care+=seeds*this.carePerSeed;
  }
  return Math.max(0,care+harvest);
 },
 rebalanceGroups(groups,active,priorities,limit){
  const assigned=groups.reduce((n,g)=>n+Math.max(0,Number(g.jobs?.coltivazione)||0),0);
  if(assigned<=limit+1e-9)return;
  const factor=clamp(limit/assigned,0,1);
  for(const g of groups){
   const old=Math.max(0,Number(g.jobs?.coltivazione)||0),excess=old*(1-factor);
   if(!excess)continue;
   g.jobs.coltivazione=old*factor;
   const allowed=WORK_NAMES.filter(k=>k!=='coltivazione'&&active[k]&&priorities[k]>0&&WorkCustom.allows(k,g.sex));
   const total=allowed.reduce((n,k)=>n+EconomicVBA.weight(priorities[k]),0);
   if(total>0)for(const k of allowed)g.jobs[k]=(g.jobs[k]||0)+excess*EconomicVBA.weight(priorities[k])/total;
   // Senza lavori alternativi compatibili l'eccedenza resta inutilizzata.
  }
 }
};
