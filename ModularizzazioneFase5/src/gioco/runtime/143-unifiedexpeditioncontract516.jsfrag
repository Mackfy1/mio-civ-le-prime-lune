const UnifiedExpeditionContract516={
 metrics:['knowledge','reports','returns','casualties','injured','advances','recent','active'],chapters:['territorio','percorsi','acqua','flora','materiali','pericoli'],
 targets:[['main','Campo principale'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],
 valid(c){return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===6&&['op','target','metric','chapter','compare','value'].every(k=>Object.hasOwn(c,k))&&c.op==='expedition.evidence'&&(c.target==='main'||/^r(?:[1-9]|10)$/.test(c.target))&&this.metrics.includes(c.metric)&&(c.metric==='knowledge'?this.chapters.includes(c.chapter):c.chapter==='all')&&['gte','lte'].includes(c.compare)&&Number.isInteger(c.value)&&c.value>=(c.metric==='knowledge'?1:0)&&c.value<=(c.metric==='knowledge'?3:10000);},
 defaultCondition(){return {op:'expedition.evidence',target:'r2',metric:'knowledge',chapter:'percorsi',compare:'gte',value:2};},
 region(s,t){return t==='main'?Object.values(s.regions||{}).filter(r=>Number.isInteger(r.pop)&&r.pop>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)))[0]:s.regions?.[t];},
 read(s,c){if(!this.valid(c)||!Number.isInteger(s?.day)||s.day<1)return null;const r=this.region(s,c.target);if(!r)return null;
 if(c.metric==='knowledge'){const t=r.knowledge?.territorio?.level,v=r.knowledge?.[c.chapter]?.level;return Number.isInteger(t)&&t>=1&&t<=3&&Number.isInteger(v)&&v>=1&&v<=3?v:null;}
 if(c.metric==='active'){const n=(Array.isArray(s.expeditions)?s.expeditions:[]).filter(e=>e?.region===r.id&&typeof e.id==='string'&&Number.isInteger(e.started)&&e.started>=1&&e.started<=s.day).length;return n||null;}
 const rows=(Array.isArray(s.expeditionArchive)?s.expeditionArchive:[]).filter(x=>x?.region===r.id&&Number.isInteger(x.day)&&x.day>=1&&x.day<=s.day&&Number.isInteger(x.data?.crew)&&x.data.crew>0&&Number.isInteger(x.data?.survivors)&&x.data.survivors>=0&&x.data.survivors<=x.data.crew);if(!rows.length)return null;
 if(c.metric==='reports')return rows.length;if(c.metric==='returns')return rows.filter(x=>x.data.survivors>0).length;if(c.metric==='casualties')return rows.reduce((n,x)=>n+x.data.crew-x.data.survivors,0);
 if(c.metric==='injured')return rows.reduce((n,x)=>n+(Number.isInteger(x.data.injured)&&x.data.injured>=0?Math.min(x.data.injured,x.data.survivors):0),0);
 if(c.metric==='advances')return rows.reduce((n,x)=>n+(x.data.survivors>0&&Array.isArray(x.data.knowledgeChanges)?x.data.knowledgeChanges.filter(y=>this.chapters.includes(y?.key)&&Number.isInteger(y.from)&&Number.isInteger(y.to)&&y.from>=0&&y.to<=3&&y.to>y.from).length:0),0);
 if(c.metric==='recent')return s.day-Math.max(...rows.map(x=>x.day));return null;},
 observe(s,c){const actual=this.read(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Atlante v5.17 — condizioni storiche di insediamento, trasferimento e viaggio:
 * lettura del salvataggio, mai di world.model, dati geologici o meccaniche nascoste. */
