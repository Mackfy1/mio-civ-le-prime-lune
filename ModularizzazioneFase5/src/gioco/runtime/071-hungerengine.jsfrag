const HungerEngine={
  initial(){return Array(AGE_BANDS_V119.length).fill(0);},
  ensure(c){
    if(!Array.isArray(c.hungerDebt)||c.hungerDebt.length!==AGE_BANDS_V119.length)
      c.hungerDebt=this.initial();
    c.hungerDebt=c.hungerDebt.map(v=>clamp(Number(v)||0,0,80));
    return c.hungerDebt;
  },
  risk(debt){
    // Il rischio si aggiunge alla mortalità naturale; la vulnerabilità
    // per età è già applicata nel ciclo demografico. Nessuna mortalità
    // automatica ai 21 giorni, ma pericolo via via crescente.
    const overdue=Math.max(0,(Number(debt)||0)-6);
    // Oltre le 4–6 settimane il pericolo accelera: il modello precedente
    // plafonava al 9%/alba anche dopo due mesi senza alcun alimento.
    // Non è una data di morte certa: il rischio cresce, non scatta a soglia.
    return clamp(.09*Math.pow(overdue/23,2),0,.32);
  },
  capacity(debt){
    // La capacità fisica crolla molto prima della mortalità: dopo circa
    // tre settimane senza cibo resta ~20% del potenziale di lavoro.
    const d=Math.max(0,Number(debt)||0);
    if(d<=2)return 1;
    if(d<=7)return 1-(d-2)*.035;
    if(d<=14)return .825-(d-7)*.04;
    if(d<=21)return .545-(d-14)*.05;
    if(d<=30)return .195-(d-21)*.013;
    return .078;
  },
  capacityForBand(debt,band){
    // Ragazzi e anziani accusano prima le conseguenze della privazione.
    const sensitivity=[1.25,1.15,1.10,1,1.12,1.25][band]||1;
    return clamp(this.capacity((Number(debt)||0)*sensitivity),.04,1);
  },
  workerCapacity(c){
    const debt=this.ensure(c),bands=DemographyV119.summary(c);
    return bands.reduce((total,b,i)=>total+b.workers*this.capacityForBand(debt[i],i),0);
  },
  fertilityFactor(c){
    const d=this.ensure(c)[3]||0; // fascia 16–49; le nascite usano già la razione della fascia.
    if(d<=3)return 1;
    return clamp(1-(d-3)/11,0,1);
  },
  stage(debt){
    if(debt<.25)return 'Nessuna privazione accumulata';
    if(debt<3)return 'Prime privazioni';
    if(debt<7)return 'Indebolimento';
    if(debt<14)return 'Debilitazione';
    if(debt<21)return 'Fame grave';
    return 'Pericolo di morte';
  },
  step(c,ratios){
    const debt=this.ensure(c),bands=DemographyV119.summary(c);
    const risks=debt.map((old,i)=>{
      if(bands[i].persons<=1e-8){debt[i]=0;return 0;}
      const ratio=clamp(Number(ratios?.[i])||0,0,1);
      // Le mezze razioni pesano meno del digiuno completo; la ripresa
      // alimentare richiede tempo, non azzera la debilitazione in un'alba.
       // Una moderazione lieve (90%) pesa lentamente, senza annullarsi da
       // sola con una finta 'guarigione' mentre la restrizione continua.
       // Il digiuno e i tagli pesanti mantengono la gravità già simulata.
       const deficit=1-ratio;
       const scarcity=deficit<.20?deficit*deficit*2.5:deficit;
       const recovery=ratio>=.999?1.1:0;
      debt[i]=clamp(old+scarcity-recovery,0,80);
      // Ricominciare a nutrirsi riduce subito il rischio di morte,
      // ma non cancella istantaneamente la debilitazione accumulata.
      return this.risk(debt[i])*(1-.75*ratio);
    });
    return {debt:[...debt],risks,stages:debt.map(v=>this.stage(v))};
  }
};

/* v1.61 — Memoria alimentare per mese di età e sesso (solo dove servono
 * eccezioni per lavoratori). Ogni cella contiene una MEDIA di privazione,
 * non un NPC: non conserva identità o mestiere permanente e non attribuisce
 * abilità biologiche differenti ai sessi. */
