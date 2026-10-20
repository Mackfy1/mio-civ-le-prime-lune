const ExperienceEngine={
 initial(start){return {startedDay:Math.max(1,Number(start)||1),recordedDays:0,lastDay:null,
  species:{},harvest:{},craft:{},extraction:{},work:{},regions:{},deaths:{natural:0,hunger:0,exposure:0},
  scarcityDays:0,seasonChanges:0,expeditions:{completed:0,returned:0,lost:0,injured:0,newSpecies:0},
  migrations:{completed:0,people:0,lost:0},predatorIncidents:{encounters:0,injured:0,dead:0,expeditionEncounters:0,species:{},regions:{},last:null},significant:[],latestContext:null};},
 ensure(){if(!S.social||typeof S.social!=='object')S.social=SocialEngine.initial();
  let x=S.social.experiences;if(!x||typeof x!=='object'){x=this.initial(S.day+1);S.social.experiences=x;}
  for(const k of ['species','harvest','craft','extraction','work','regions'])if(!x[k]||typeof x[k]!=='object')x[k]={};
  if(!x.deaths||typeof x.deaths!=='object')x.deaths={natural:0,hunger:0,exposure:0};
  if(!x.expeditions||typeof x.expeditions!=='object')x.expeditions={completed:0,returned:0,lost:0,injured:0,newSpecies:0};
  if(!x.migrations||typeof x.migrations!=='object')x.migrations={completed:0,people:0,lost:0};
  if(!x.predatorIncidents||typeof x.predatorIncidents!=='object')x.predatorIncidents={encounters:0,injured:0,dead:0,expeditionEncounters:0,species:{},regions:{},last:null};
  if(!x.predatorIncidents.species)x.predatorIncidents.species={};if(!x.predatorIncidents.regions)x.predatorIncidents.regions={};if(!x.predatorIncidents.locations)x.predatorIncidents.locations={};
  if(!Array.isArray(x.significant))x.significant=[];
  return x;
 },
 addValue(obj,key,v){v=Number(v)||0;if(!Number.isFinite(v)||v<=0)return;obj[key]=(Number(obj[key])||0)+v;},
 log(kind,text,regionId=null){const x=this.ensure();x.significant.push({day:S.day,kind,text,regionId});if(x.significant.length>36)x.significant.shift();},
 captureDay(){const x=this.ensure();if(x.lastDay===S.day)return;
  let recorded=false,scarcity=false,activity={};
  for(const r of Object.values(S.regions)){
   const last=r.civ?.last||{};
   if(last.lastAlba!==S.day)continue;
   recorded=true;
   const region=x.regions[r.id]||(x.regions[r.id]={days:0,lastDay:0,popDays:0});
   region.days++;region.lastDay=S.day;region.popDays+=Math.max(0,Number(r.pop)||0);
   for(const [sp,raw] of Object.entries(last.huntBySpecies||{})){
    const val=Math.max(0,Number(raw)||0);if(val<=0)continue;
    const entry=x.species[sp]||(x.species[sp]={hunted:0,activeDays:0,firstDay:S.day,lastDay:S.day,regions:{}});
    entry.hunted+=val;entry.activeDays++;entry.lastDay=S.day;
    const sub=entry.regions[r.id]||(entry.regions[r.id]={hunted:0,days:0});sub.hunted+=val;sub.days++;
   }
   for(const [type,v] of Object.entries(last.harvestByType||{}))this.addValue(x.harvest,type,v);
   for(const [type,v] of Object.entries(last.equipment?.equipmentProduction||{}))this.addValue(x.craft,type,v);
   // Registriamo la produzione effettiva, non depositi di metallo non ancora estraibili.
   for(const [type,v] of Object.entries(last.extractionByType||{}))this.addValue(x.extraction,type,v);
   for(const [type,v] of Object.entries(last.workByActivity||{}))this.addValue(x.work,type,v);
   this.addValue(x.deaths,'natural',last.naturalDeaths);
   this.addValue(x.deaths,'hunger',last.hungerDeaths);
   this.addValue(x.deaths,'exposure',last.exposureDeaths);
   // Le rinunce VOLONTARIE non sono giorni in cui il cibo non bastava alla razione scelta.
   if(last.rationShortfall)scarcity=true;
  }
  if(recorded){if(x.recordedDays===0)x.startedDay=S.day;x.recordedDays++;x.lastDay=S.day;if(scarcity)x.scarcityDays++;
   if(daySeason()===1&&S.day>1)x.seasonChanges++;
  }
 },
 recordExpedition(report,regionId){if(!report)return;const x=this.ensure();
  x.expeditions.completed++;
  x.expeditions.returned+=Math.max(0,Number(report.survivors)||0);
  x.expeditions.lost+=Math.max(0,(Number(report.crew)||0)-(Number(report.survivors)||0));
  x.expeditions.injured+=Math.max(0,Number(report.injured)||0);
  x.expeditions.newSpecies+=(report.newFauna||[]).length;
  if(report.predatorEncounters>0){x.predatorIncidents.expeditionEncounters=(Number(x.predatorIncidents.expeditionEncounters)||0)+report.predatorEncounters;for(const name of report.predatorSpecies||[]){const sp=x.predatorIncidents.species[name]||(x.predatorIncidents.species[name]={encounters:0,injured:0,dead:0});sp.encounters++;}}
  this.log('spedizione',report.survivors>0?`Una spedizione è rientrata da ${displayName(regionId)} con ${report.survivors} partecipanti.`:`Una spedizione verso ${displayName(regionId)} non ha fatto ritorno.`,regionId);
 },
 recordMigration(regionId,people,loss){const x=this.ensure();x.migrations.completed++;
  x.migrations.people+=Math.max(0,Number(people)||0);
  x.migrations.lost+=Math.max(0,Number(loss)||0);
  this.log('migrazione',`Una comunità si è trasferita verso ${displayName(regionId)}.`,regionId);
 },
 knownSpecies(name){return Object.values(S.regions).some(r=>['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[name]||''));},
 rankedSpecies(){const x=this.ensure();return Object.entries(x.species).filter(([name,v])=>this.knownSpecies(name)&&Number(v.hunted)>0)
  .map(([name,v])=>({name,...v,score:Number(v.hunted)*(1+.15*Math.log1p(Number(v.activeDays)||0))}))
  .sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'it'));},
 religiousCandidate(){const x=this.ensure(),ranked=this.rankedSpecies(),top=ranked[0];
  // Le osservazioni ripetute valgono più di una preda occasionale; se mancano,
  // il mutamento stagionale già vissuto è una base formativa verificabile.
  if(top&&top.hunted>=.05&&top.activeDays>=2){
   const places=Object.entries(top.regions||{}).sort((a,b)=>b[1].hunted-a[1].hunted);
   const regionId=places[0]?.[0]||SocialEngine.inhabited()?.id||'r1';
   return {kind:'fauna',species:top.name,regionId,observed:'caccia documentata nel tempo',
    evidence:{source:'memoria-caccia',startedDay:x.startedDay,recordedDays:x.recordedDays,
     hunted:top.hunted,activeDays:top.activeDays,regionalHunted:places[0]?.[1]?.hunted||0,rankScore:top.score}};
  }
  return null;
 },
 huntingSubject(name){const a=SocialEngine.animalInProse(name);if(a.startsWith('il '))return `al ${a.slice(3)}`;if(a.startsWith('lo '))return `allo ${a.slice(3)}`;if(a.startsWith('la '))return `alla ${a.slice(3)}`;if(a.startsWith('l’'))return `all’${a.slice(2)}`;return `a ${a}`;},
 presentation(){const x=this.ensure(),n=x.recordedDays,top=this.rankedSpecies()[0];
  if(!n)return {summary:[`La memoria delle attività prenderà forma con le prossime albe. Di ciò che è avvenuto prima non rimangono ancora registrazioni sufficienti.`],technical:[]};
  const summary=[],gathered=Object.entries(x.harvest).sort((a,b)=>b[1]-a[1]);
  const work=Object.entries(x.work).sort((a,b)=>b[1]-a[1]);
  const foodNames={commestibile:'frutti, radici e altri alimenti selvatici',foraggio:'erbe e foraggio',legname:'legna da ardere e da lavorare',medicinali:'piante dalle proprietà medicinali'};
  if(top&&top.activeDays>=2){
   const subject=SocialEngine.animalInProse(top.name),often=top.activeDays>=Math.max(8,n*.22);
   summary.push(often?`Le tracce di ${subject} sono diventate familiari a chi parte per la caccia. Alba dopo alba, questa preda è tornata fra quelle cercate dai cacciatori: il suo ruolo nel sostentamento del campo non è stato occasionale.`:`Nelle spedizioni di caccia compare più volte ${subject}. È una delle prede che hanno contribuito maggiormente al sostentamento durante il periodo ricordato.`);
  }else if(top)summary.push(`La comunità ha incontrato ${SocialEngine.animalInProse(top.name)} durante la caccia, ma gli incontri sono ancora troppo pochi per parlare di un'abitudine consolidata.`);
  if(gathered[0]?.[1]>0){const k=gathered[0][0],label=foodNames[k]||k;summary.push(`Chi percorre i dintorni del campo è tornato soprattutto con ${label}. È da questa risorsa, più che dalle altre raccolte, che è giunto il contributo maggiore.`);}
  if(work[0]?.[1]>0){const name=ACTIVITIES[work[0][0]]?.[0]?.toLowerCase()||work[0][0];summary.push(`Fra gli incarichi quotidiani, è ${name} ad avere occupato più a lungo le mani della comunità. Il lavoro non è stato distribuito allo stesso modo fra le diverse attività.`);}
  if(x.scarcityDays>0)summary.push(`Non tutte le albe hanno offerto cibo a sufficienza. In alcuni giorni almeno un campo ha dovuto fare i conti con provviste inferiori al necessario.`);
  if(x.expeditions.completed>0){
   const hardship=x.expeditions.lost>0?` Non tutti coloro che sono partiti hanno fatto ritorno.`:x.expeditions.injured>0?` Alcuni viaggiatori sono rientrati feriti.`:'';
   summary.push(`Più volte piccoli gruppi hanno lasciato il campo per conoscere terre oltre quelle frequentate ogni giorno. Anche questi viaggi sono entrati nella memoria del popolo.${hardship}`);
  }
  if(x.predatorIncidents?.encounters>0)summary.push(`Nei territori abitati la comunità si è trovata davanti ad animali pericolosi. Alcuni incontri sono stati superati senza ferite, altri hanno lasciato segni dolorosi: ${x.predatorIncidents.injured} feriti e ${x.predatorIncidents.dead} morti registrati.`);
  if(x.migrations.completed>0)summary.push(`Una parte della comunità ha raggiunto nuove terre. I trasferimenti hanno mutato i luoghi in cui il popolo vive e lavora.`);
  const dead=(Number(x.deaths.natural)||0)+(Number(x.deaths.hunger)||0)+(Number(x.deaths.exposure)||0);
  if(dead>0)summary.push(`Non tutte le vite sono giunte fino a queste albe. Le perdite hanno segnato il cammino della comunità.`);
  if(x.seasonChanges>0)summary.push(`Il paesaggio ha già cambiato volto con il passare delle stagioni, mentre le attività del campo cercavano di adattarsi ai suoi ritmi.`);
  if(!summary.length)summary.push('Le prime albe sono trascorse fra lavoro e osservazione. Nessuna esperienza ha ancora lasciato un’impronta più forte delle altre.');
  return {summary:summary.slice(0,7),technical:[]};
 }
};

