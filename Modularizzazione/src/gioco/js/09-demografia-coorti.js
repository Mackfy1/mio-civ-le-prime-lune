const DemographyDiscrete={
  seed(...parts){
    const str=parts.map(x=>String(x??'')).join('|');
    let h=2166136261>>>0;
    for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
    return h||0x9e3779b9;
  },
  random(...parts){let v=this.seed(...parts);return ()=>{
    v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/4294967296;
  };},
  binomial(n,p,rng){n=Math.max(0,Math.floor(n));p=clamp(Number(p)||0,0,1);
    if(n===0||p<=0)return 0;if(p>=1)return n;
     // Il risultato resta intero. Oltre le piccole coorti evitiamo
     // O(popolazione) sorteggi: la simulazione deve scalare fino a città grandi.
     if(n>256){const mean=n*p,variance=n*p*(1-p);
       if(variance<2){if(p<=.5)return Math.min(n,this.poisson(mean,rng));
         return Math.max(0,n-this.poisson(n*(1-p),rng));}
       let z=0;for(let i=0;i<12;i++)z+=rng();
       return Math.max(0,Math.min(n,Math.round(mean+Math.sqrt(variance)*(z-6))));
     }
     let hits=0;for(let i=0;i<n;i++)if(rng()<p)hits++;return hits;
  },
  poisson(mean,rng){mean=Math.max(0,Number(mean)||0);
    if(mean<=0)return 0;
    if(mean<20){const bound=Math.exp(-mean);let n=0,product=1;
      do{n++;product*=Math.max(1e-12,rng());}while(product>bound);
      return n-1;
    }
    // Approssimazione normale per insediamenti molto grandi.
    let z=0;for(let i=0;i<12;i++)z+=rng();
    return Math.max(0,Math.round(mean+Math.sqrt(mean)*(z-6)));
  },
  // Estrae n persone, senza creare duplicati e senza selezioni frazionarie.
  // Campionamento sistematico sul registro delle coorti.
  choose(cohorts,n,rng){const a=cohorts.map(v=>Math.max(0,Number(v)||0));
    const total=a.reduce((v,x)=>v+x,0);n=Math.max(0,Math.floor(n));
    // Nella conversione dei salvataggi le coorti erano frazionarie:
    // 0,6 adulti + 0,4 giovani può corrispondere a UNA persona intera.
    const result=Array(a.length).fill(0);if(!n||total<=0)return result;
    const interval=total/n,offset=rng()*interval;let sum=0,counted=0;
     for(let i=0;i<a.length;i++){
       sum+=a[i];
       if(i===a.length-1){result[i]=n-counted;break;}
       const end=Math.max(counted,Math.min(n,Math.ceil((sum-1e-10-offset)/interval)));
       result[i]=end-counted;counted=end;
     }
     return result;
  },
  asPeople(c,total,tag='conversion'){
    const old=Array.isArray(c.ageMonths)?c.ageMonths:Array(101*12).fill(0);
    const n=Math.max(0,Math.floor(Number(total)||0));
    const youngOld=old.slice(0,16*12).reduce((a,b)=>a+Math.max(0,Number(b)||0),0);
    const adultOld=old.slice(16*12).reduce((a,b)=>a+Math.max(0,Number(b)||0),0);
    const denom=youngOld+adultOld;
    const young=n>0&&denom>0?Math.min(n,Math.round(n*youngOld/denom)):0;
    const adult=n-young;
    const draw=this.random(tag,'coorti');
    c.ageMonths=[...this.choose(old.slice(0,16*12),young,draw),
      ...this.choose(old.slice(16*12),adult,draw)];
    c.discretePeople=true;
  }
};
/* v1.22 — uomini e donne reali nelle coorti mensili.
 * I coefficienti di lavoro/cibo restano per età e non discriminano per sesso.
 * Il sesso è conservato anche nei manifesti di viaggio e nei salvataggi.
 */
const DemographySex={
  sexes:['m','f'],
  valid(c){return c?.sexMonths&&this.sexes.every(k=>Array.isArray(c.sexMonths[k])&&c.sexMonths[k].length===DemographyV119.months&&c.sexMonths[k].every(v=>Number.isInteger(v)&&v>=0));},
  total(c,sex=null){if(!this.valid(c))return 0;const a=sex?[c.sexMonths[sex]]:this.sexes.map(k=>c.sexMonths[k]);return a.reduce((n,arr)=>n+arr.reduce((s,v)=>s+v,0),0);},
  ensure(c){
    if(!this.valid(c)){
      const rng=DemographyDiscrete.random('sesso-coorti',S?.world?.seed||'legacy',S?.day||0,c.ageShiftedDay||0,DemographyV119.sum(c.ageMonths));
      const values=(c.ageMonths||[]).map(v=>Math.max(0,Math.floor(Number(v)||0)));
      const total=values.reduce((a,v)=>a+v,0);
      // I salvataggi precedenti non devono essere convertiti in
      // popolazioni iniziali con un rapporto tra i sessi estremo.
      const drawn=DemographyDiscrete.binomial(total,.512,rng);
      const males=total===40&&c.ageShiftedDay===1?20:
        total>=20?Math.max(Math.floor(total*.4),Math.min(Math.ceil(total*.6),drawn)):drawn;
      const m=DemographyDiscrete.choose(values,males,rng);
      const f=values.map((v,i)=>v-m[i]);
      c.sexMonths={m,f};
    }
    this.sync(c);return c.sexMonths;
  },
  sync(c){if(!this.valid(c))return;
    c.ageMonths=c.sexMonths.m.map((v,i)=>v+c.sexMonths.f[i]);
    DemographyV119.updateLegacy(c);
  },
  reproductive(c){const sexes=this.ensure(c),sum=(key,from,to)=>sexes[key].slice(from*12,to*12).reduce((a,b)=>a+b,0);
    return {women:sum('f',16,50),men:sum('m',16,60)};
  },
  summary(c){const sexes=this.ensure(c);return AGE_BANDS_V119.map(b=>{
    const range=(key)=>sexes[key].slice(b.from*12,Math.min(DemographyV119.months,b.to*12)).reduce((a,v)=>a+v,0);
    return {name:b.name,men:range('m'),women:range('f')};
  });},
  // Nuovi arrivi non documentati: età adulte distribuite, sesso assegnato a persone intere.
  addAdults(c,n){if(n<=0)return;const sexes=this.ensure(c),rng=DemographyDiscrete.random('aggiunti',S?.world?.seed||0,S?.day||0,n,this.total(c));
    const arr=Array(DemographyV119.months).fill(0);DemographyV119.distribute(arr,16,50,n);
    arr.forEach((v,i)=>{if(!v)return;const m=DemographyDiscrete.binomial(v,.512,rng);sexes.m[i]+=m;sexes.f[i]+=v-m;});this.sync(c);
  }
};
const DemographyV119={
  months:101*12,
  sum(values){return (values||[]).reduce((n,x)=>n+Math.max(0,Number(x)||0),0);},
  ageYears(month){return Math.max(0,Number(month)||0)/12;},
  mortalityAnnual(month){const age=this.ageYears(month);return (DEMOGRAPHY_NATURAL_MORTALITY.find(b=>age>=b.from&&age<b.to)||DEMOGRAPHY_NATURAL_MORTALITY.at(-1)).rate;},
  fertilityAnnual(month){const age=this.ageYears(month);return (DEMOGRAPHY_FERTILITY.find(b=>age>=b.from&&age<b.to)||{rate:0}).rate;},
  expectedAnnualBirths(c){const {men}=DemographySex.reproductive(c);if(men<=0)return 0;
    return c.sexMonths.f.reduce((n,count,i)=>n+count*this.fertilityAnnual(i),0);},
  expectedAnnualNaturalDeaths(c){return (c.ageMonths||[]).reduce((n,count,i)=>n+Math.max(0,Number(count)||0)*this.mortalityAnnual(i),0);},
  vulnerability(month){const age=this.ageYears(month);return age<1?1.7:age<6?1.45:age<12?1.15:age<16?1.05:age<40?1:age<50?1.1:age<60?1.3:1.6;},
  total(c){return this.sum(c.ageMonths);},
  summary(c){const arr=c.ageMonths||[];return AGE_BANDS_V119.map(b=>{
    let persons=0;for(let i=b.from*12;i<Math.min(this.months,b.to*12);i++)persons+=Math.max(0,Number(arr[i])||0);
    return {name:b.name,persons,workers:persons*b.work,food:persons*b.food*EXCEL_CIV_MODEL.baseFood};
  });},
  updateLegacy(c){const bands=this.summary(c);c.young=bands.slice(0,3).reduce((n,b)=>n+b.persons,0);c.adults=bands.slice(3).reduce((n,b)=>n+b.persons,0);return c;},
  distribute(arr,from,to,amount){
    amount=Math.max(0,Math.floor(Number(amount)||0));if(!amount)return;
    // Distribuzione regolare di persone INTERE fra i mesi della fascia.
    const len=Math.max(1,(to-from)*12),base=Math.floor(amount/len),extra=amount%len;
    for(let i=from*12;i<to*12;i++)arr[i]+=base;
    for(let j=0;j<extra;j++)arr[from*12+Math.floor((j+.5)*len/extra)]+=1;
  },
  fromLegacy(c,pop){
    const arr=Array(this.months).fill(0),n=Math.max(0,Number(pop)||0);
    const y=Number.isFinite(Number(c?.young))?Math.max(0,Number(c.young)):n*.30;
    const a=Number.isFinite(Number(c?.adults))?Math.max(0,Number(c.adults)):Math.max(0,n-y);
    const sum=y+a,scale=sum>0?n/sum:0,yy=y*scale,aa=a*scale;
    // Nuova piramide iniziale: 40% sotto i 16 anni, 60% adulti.
    // I vecchi salvataggi conservano comunque il rapporto giovani/adulti
    // effettivo; cambia SOLO la distribuzione interna alle età sconosciute.
    const fractional=(from,to,amount)=>{
      const each=amount/Math.max(1,(to-from)*12);
      for(let i=from*12;i<to*12;i++)arr[i]+=each;
    };
    for(const [from,to,weight] of DEMOGRAPHY_INITIAL_RATIOS.young)
      fractional(from,to,yy*weight/40);
    for(const [from,to,weight] of DEMOGRAPHY_INITIAL_RATIOS.adult)
      fractional(from,to,aa*weight/60);
    return arr;
  },
  reconcile(c,pop){
    const target=Math.max(0,Math.floor(Number(pop)||0));
    // Vecchie partite: conversione delle coorti frazionarie una sola volta.
    if(!c.discretePeople){
      DemographyDiscrete.asPeople(c,target,'partita:'+String(c.ageShiftedDay??0));
    }
    // Preserva sesso già noto; assegna il sesso solo ai salvataggi legacy.
    DemographySex.ensure(c);
    const current=DemographySex.total(c),delta=target-current;
    if(delta>0)DemographySex.addAdults(c,delta);
    else if(delta<0)this.extract(c,-delta,'adult');
    DemographySex.sync(c);return c;
  },
  extract(c,amount,mode='adult'){
    const sexes=DemographySex.ensure(c),desired=Math.min(DemographySex.total(c),Math.max(0,Math.floor(Number(amount)||0)));
    const arr=c.ageMonths,removed=[];let pending=desired;
    const segments=mode==='all'?[[0,this.months]]:[[16*12,60*12],[60*12,this.months],[12*12,16*12],[6*12,12*12],[0,6*12]];
    const rng=DemographyDiscrete.random('uscita',S?.day||0,S?.iteration||0,desired,mode,arr.reduce((n,x)=>n+x,0));
    for(const [start,end] of segments){
      if(pending<=0)break;
      const available=arr.slice(start,end).reduce((n,x)=>n+x,0);
      if(available<=0)continue;
      const take=Math.min(pending,available),selected=DemographyDiscrete.choose(arr.slice(start,end),take,rng);
      for(let j=0;j<selected.length;j++){
        const age=start+j,qty=selected[j];if(!qty)continue;
        const male=sexes.m[age],female=sexes.f[age],total=male+female;
        // Campione aggregato: nessun ciclo per persona, mai più individui dei presenti.
        const takeMale=qty>=total?male:Math.max(qty-female,Math.min(male,DemographyDiscrete.binomial(qty,total?male/total:0,rng)));
        const takeFemale=qty-takeMale;
        if(takeMale){sexes.m[age]-=takeMale;removed.push([age,takeMale,'m',Number(c.nutritionMonths?.m?.[age])||0]);}
        if(takeFemale){sexes.f[age]-=takeFemale;removed.push([age,takeFemale,'f',Number(c.nutritionMonths?.f?.[age])||0]);}
      }
      pending-=take;
      DemographySex.sync(c);
    }
    DemographySex.sync(c);return removed;
  },
  add(c,amount,manifest=null,departed=null,travelDays=0){
    const n=Math.max(0,Math.floor(Number(amount)||0));if(!n)return;
    const sexes=DemographySex.ensure(c);
    if(Array.isArray(manifest)&&manifest.length){
      const source=[];
      for(const entry of manifest){
        if(!Array.isArray(entry))continue;
        const i=Math.min(this.months-1,Math.max(0,Math.floor(Number(entry[0])||0)));
        const count=Math.max(0,Math.floor(Number(entry[1])||0));
        if(!count)continue;
        const key=entry[2]==='m'||entry[2]==='f'?entry[2]:null;const debt=Number.isFinite(Number(entry[3]))?clamp(Number(entry[3]),0,80):null;
        if(key)source.push({i,count,key,debt});
        else{const rng=DemographyDiscrete.random('vecchio-manifest',S?.day||0,i,count);
          const male=DemographyDiscrete.binomial(count,.512,rng);
          if(male)source.push({i,count:male,key:'m',debt:null});
          if(count-male)source.push({i,count:count-male,key:'f',debt:null});
        }
      }
      const total=source.reduce((a,v)=>a+v.count,0),count=Math.min(n,total);
      const rng=DemographyDiscrete.random('rientro',S?.day||0,S?.iteration||0,count,travelDays);
      const picked=DemographyDiscrete.choose(source.map(v=>v.count),count,rng);
      const shift=Math.max(0,Math.floor(Math.max(0,travelDays)/30));
      source.forEach((v,j)=>{if(!picked[j])return;
       const age=Math.min(this.months-1,v.i+shift),previous=sexes[v.key][age];
       // Nutritional memories are aggregate and travel with the cohort.
       if(v.debt!==null&&(NutritionCohorts.active()||c.nutritionMonths)){
        const nutrition=NutritionCohorts.ensure(c),old=nutrition[v.key][age]||0;
        nutrition[v.key][age]=(old*previous+v.debt*picked[j])/(previous+picked[j]);
       }
       sexes[v.key][age]+=picked[j];
      });
      DemographySex.sync(c);
      if(n>count)DemographySex.addAdults(c,n-count);
    }else DemographySex.addAdults(c,n);
    DemographySex.sync(c);
  },
  advance(c,day){
    if(c.ageShiftedDay===day)return;
    c.ageShiftedDay=day;
    if(day>0&&day%30===0){const sexes=DemographySex.ensure(c);
      for(const k of ['m','f']){
        const arr=sexes[k],last=this.months-1;
        arr[last]+=arr[last-1];for(let i=last-1;i>=1;i--)arr[i]=arr[i-1];arr[0]=0;
      }
    }
    DemographySex.sync(c);
  },
  applyVitalCycle(c,{births,hungerRate,exposureRate,hungerRatesByBand=null,hungerRatesBySexMonth=null,exposureRatesBySexMonth=null,regionId=''}){
    const r={births:0,natural:0,hunger:0,exposure:0},sexes=DemographySex.ensure(c);
    const rng=DemographyDiscrete.random('ciclo',S?.world?.seed||0,S?.day||0,regionId);
    for(const sex of ['m','f']){
      const arr=sexes[sex];
      for(let i=0;i<arr.length;i++){
        const start=arr[i];if(!start)continue;
        const naturalRisk=1-Math.pow(1-this.mortalityAnnual(i),1/EXCEL_CIV_MODEL.yearDays);
        const natural=DemographyDiscrete.binomial(start,naturalRisk,rng),afterNatural=start-natural;
        const vulnerability=this.vulnerability(i);
        const ageSpecificRisk=hungerRatesBySexMonth?.[sex]?.[i]??(Array.isArray(hungerRatesByBand)?hungerRatesByBand[FoodDistributionEngine.bandAtMonth(i)]:hungerRate);
        const hunger=DemographyDiscrete.binomial(afterNatural,clamp((Number(ageSpecificRisk)||0)*vulnerability,0,1),rng);
        const afterHunger=afterNatural-hunger;
        const exposure=DemographyDiscrete.binomial(afterHunger,clamp((exposureRatesBySexMonth?.[sex]?.[i]??exposureRate)*vulnerability,0,1),rng);
        arr[i]=afterHunger-exposure;
        r.natural+=natural;r.hunger+=hunger;r.exposure+=exposure;
      }
    }
    r.births=DemographyDiscrete.poisson(births,rng);
    const boys=DemographyDiscrete.binomial(r.births,.512,rng);
    sexes.m[0]+=boys;sexes.f[0]+=r.births-boys;
    DemographySex.sync(c);return r;
  }
};

/* v1.21.3 — La fame ha effetti PRIMA della morte: debilitazione del
 * lavoro fisico e della fertilità, più una mortalità crescente nelle
 * privazioni prolungate. Giorni equivalenti per fascia (non per individuo).
 * Le curve sono parametri di bilanciamento, non soglie mediche certe.
 * Si presume acqua disponibile: non si simula la disidratazione.
 */
