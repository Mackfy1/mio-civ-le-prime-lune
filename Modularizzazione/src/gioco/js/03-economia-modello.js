const EXCEL_CIV_MODEL={
  yearDays:360, birthRate:.06,deathRate:.045,initialYoungRatio:.30,
  youngWork:.15,adultWork:.90,youngFood:.65,adultFood:1,baseFood:.2,
  adultAge:15,hungerDays:10,hungerExponent:3,exposureMortality:.0001,
  climateDanger:{Freddo:.2,Temperato:.25,Tropicale:.35,Arido:.55,Artico:.8},
  seasonDanger:{Primavera:.5,Estate:.25,Autunno:.7,Inverno:1},
  foodDecay:.02,forageDecay:.005,uncoveredDecayFactor:3,
  terrain:{Prateria:{materiali:.55,accessibilita:.65,pesca:0,esplorabilita:1},Pianura:{materiali:.5,accessibilita:.7,pesca:0,esplorabilita:1},Collina:{materiali:.8,accessibilita:.75,pesca:0,esplorabilita:.85},Montagna:{materiali:1,accessibilita:.65,pesca:0,esplorabilita:.6},Deserto:{materiali:.75,accessibilita:.85,pesca:0,esplorabilita:.7},Tundra:{materiali:.6,accessibilita:.4,pesca:0,esplorabilita:.55},Palude:{materiali:.35,accessibilita:.25,pesca:.8,esplorabilita:.5},Costa:{materiali:.7,accessibilita:.8,pesca:1.25,esplorabilita:.9}},
  initialSkills:{analisi:0,animali:25,caccia:40,pesca:0,piante:25,raccolta:45,coltivazione:0,combattimento:20,manualita:38,diplomazia:0,esplorazione:40,materiali:35},
  tool:{wear:.001,materials:1,wood:1,bonus:.10},
  infrastructure:{ripari:{priority:4,costMaterial:2,costWood:2,workLot:2,capacityLot:4},
  abitazioni:{priority:1,costMaterial:10,costWood:10,workLot:10,capacityLot:1},
  consolidate:{priority:3,costMaterial:18,costWood:14,workLot:16,capacityLot:1},
  specializzate:{priority:4,costMaterial:28,costWood:20,workLot:24,capacityLot:1},stoccaggio:{priority:2,costMaterial:10,costWood:10,workLot:10,capacityLot:50},contenimento:{priority:3,costMaterial:10,costWood:10,workLot:10,capacityLot:1}},
  grano:{yield:1,growthDays:180,activeSeasons:['Primavera','Estate'],harvestSeason:'Autunno',fertility:70,water:60,tolerance:.65,work:1,difficulty:.4}
};
const WORK_NAMES=['raccolta','coltivazione','caccia','pesca','allevamento','artigianato','estrazione'];
/* Mio Civ v0.33 — Porting verificabile di modEconomia.bas (file Excel 20261010-205332).
 * CalcolaQuoteLavoroDaPriorita e RisolviRaccoltaDinamica.
 * La riallocazione automatica verso il cibo è stata eliminata in v1.36.
 * Porting del lavoro da modEconomia; agricoltura da modAgricoltura v18.2.
 */
const WORK_V033={baseGatherEfficiency:.5,
  seasonGather:{Primavera:1,Estate:1,Autunno:1.1,Inverno:.5}};
const EconomicVBA={
  priority(p){p=Number(p);return Number.isFinite(p)&&p>0?Math.min(99,Math.floor(p+.5)):0},
  weight(p){p=this.priority(p);return p>0?1/p:0},
  // CalcolaQuoteLavoroDaPriorita: esclusa sempre l'esplorazione automatica v20.6.
  shares(priorities,active){const w={},sum=WORK_NAMES.reduce((a,k)=>(w[k]=active[k]?this.weight(priorities[k]):0,a+w[k]),0);
    return Object.fromEntries(WORK_NAMES.map(k=>[k,sum?w[k]/sum:0]));},
  // v1.18 — Le priorità impostate dal giocatore vengono PRIMA dei fabbisogni.
  // La fame non può dirottare di nascosto una quota destinata al legname.
  // Pesi: priorità 1 => 1, 2 => 1/2, 3 => 1/3, 4 => 1/4; 0 esclusa.
  // Le quote non realizzabili (risorsa esaurita) vengono redistribuite a
  // TUTTE le altre risorse abilitate, secondo i medesimi pesi.
  harvest(capacity,priority,available){
    const keys=['commestibile','foraggio','legname','medicinali'];
    const weights=Object.fromEntries(keys.map(k=>[k,this.weight(priority[k])]));
    const avail=Object.fromEntries(keys.map(k=>[k,Math.max(0,Number(available[k])||0)]));
    const production=Object.fromEntries(keys.map(k=>[k,0]));
    const totalCapacity=Math.max(0,Number(capacity)||0);
    let remainder=totalCapacity;
    for(let pass=0;pass<keys.length+1&&remainder>1e-9;pass++){
      const eligible=keys.filter(k=>weights[k]>0&&avail[k]-production[k]>1e-9);
      const totalWeight=eligible.reduce((s,k)=>s+weights[k],0);
      if(totalWeight<=0)break;
      let allocated=0;
      for(const k of eligible){
        const capacityForKey=Math.min(avail[k]-production[k],remainder*weights[k]/totalWeight);
        production[k]+=capacityForKey;
        allocated+=capacityForKey;
      }
      if(allocated<=1e-9)break;
      remainder=Math.max(0,remainder-allocated);
    }
    const spent=totalCapacity-remainder;
    const allocation=Object.fromEntries(keys.map(k=>[k,totalCapacity>0?production[k]/totalCapacity:0]));
    return {production,capacity:totalCapacity,spent,unused:remainder,allocation};
  }
};
