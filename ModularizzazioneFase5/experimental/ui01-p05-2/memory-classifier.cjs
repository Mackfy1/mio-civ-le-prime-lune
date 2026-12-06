'use strict';
// UI-01 P05.2-A — pure classification of attested facts, not an event producer.
// No global S, time, RNG, mutation, persistence or delivery side effects.
const policyRows = require('./catalog-policy.json');
const rules = new Map(policyRows.map(row => [row.id, Object.freeze({...row})]));
if (rules.size !== policyRows.length) throw Error('Duplicate catalog policy');
const socialOps = Object.freeze({
  'governo-fondazione':'institution.found',
  'governo-riconoscimento':'institution.leadership.select',
  'primo-patto':'social.precedent.record',
  'uno-molti':'social.collective.adopt',
  'confini-gruppo':'social.foreign.adopt',
  'via-forza':'social.force.adopt',
  'peso-tradizione':'social.tradition.adopt',
  'origine-sacro':'social.belief.adopt',
  'primo-rito':'social.rite.adopt'
});
const ordinary = Object.freeze({
  birth:['demografia','comunita'], death:['demografia','comunita'],
  healing:['salute','comunita'], injury:['salute','comunita'],
  repair:['manutenzione','infrastrutture'], construction:['infrastrutture','infrastrutture'],
  production:['risorse','sostentamento'], consumption:['risorse','sostentamento'],
  researchTrial:['progetti','conoscenze'], travelRoutine:['logistica','territorio']
});
const territorial = new Set(['settlement-founded','settlement-abandoned','settlement-reoccupied']);
const transient = new Set(['new-observation','new-geographic-discovery','new-research-milestone','new-fauna-change','expedition-outcome','season-transition','recognized-episode-outcome']);
const nonEvents = new Set(['new-civilization',...territorial]);
const isString = v => typeof v === 'string' && v.trim().length > 0;
const isDay = v => Number.isSafeInteger(v) && v >= 1;
const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
const result = (level,category,reason,reference=null) => Object.freeze({level,category,reason,reference});
// Facts are a typed adapter contract, not claims inferred from titles or current state.
// confirmed/known + historical day + stable source reference are necessary, not sufficient.
// B must validate provenance at causal boundaries before feeding this module.
function attested(f) {
  return f && f.confirmed === true && f.known === true && isDay(f.day) &&
    isString(f.factId) && isString(f.sourceRef) && isString(f.kind);
}
function classify(f) {
  if (!f || typeof f !== 'object') return result('thematic',null,'invalid');
  const event = f.eventId == null ? null : rules.get(f.eventId);
  if (f.eventId != null && !event) return result('thematic',null,'unknown-event');
  const category = event?.category ?? (has(ordinary,f.kind) ? ordinary[f.kind][1] :
    f.kind === 'new-civilization' ? 'comunita' : territorial.has(f.kind) ? 'territorio' : null);
  const theme = reason => result('thematic',category,reason);
  if (!attested(f)) return theme('unattested');
  if (event && f.delivery !== event.delivery) return theme('delivery-mismatch');
  if (f.stage !== 'fact') return theme('not-an-outcome');
  if (has(ordinary,f.kind)) return theme('ordinary');
  const memory = (level,reason) => result(level,category,reason,f.factId);
  if (!event) {
    if (!nonEvents.has(f.kind)) return theme('unknown-fact-kind');
    if (f.kind === 'new-civilization' && f.first === true)
      return memory('fundamental','civilization-founded');
    if (territorial.has(f.kind) && isString(f.regionId) && f.transitionAttested === true &&
        (f.kind === 'settlement-founded' || f.contextualImportanceAttested === true))
      return memory('fundamental','territorial-transition');
    return theme('insufficient-context');
  }
  if (event.policy === 'signals' || event.policy === 'routine') return theme('thematic-only');
  if (event.policy === 'tech') {
    if (f.kind !== 'technology-acquired' || f.technologyId !== event.technologyId || f.first !== true)
      return theme('not-first-acquisition');
    if (event.permanent === 'whitelist') return memory('fundamental','approved-acquisition');
    if (event.permanent === 'first-preservation' && f.firstPreservationId === f.technologyId &&
        f.preservationOrderAttested === true) return memory('fundamental','first-preservation');
    return memory('recent','attested-acquisition');
  }
  if (event.policy === 'social') {
    if (f.kind === 'social-transformation' && f.appliedOperation === socialOps[event.id] &&
        event.choiceIds.includes(f.choiceId) && f.choiceId !== 'nessuno' && f.choiceId !== 'aperto' &&
        f.first === true && f.foundationalOutcomeAttested === true)
      return memory('fundamental','foundational-social-outcome');
    return theme('social-thematic');
  }
  if (event.policy === 'travel' && territorial.has(f.kind) && isString(f.regionId) &&
      f.transitionAttested === true && (f.kind === 'settlement-founded' || f.contextualImportanceAttested === true) &&
      ['campo-abbandonato','arrivi-ritorni-trasferimenti','resoconto-spedizione'].includes(event.id))
    return memory('fundamental','territorial-transition');
  // Typed positive predicates; absence of evidence keeps the fact thematic.
  const allowed = {
    fauna:['new-fauna-change','recognized-episode-outcome'],
    travel:['expedition-outcome','recognized-episode-outcome'],
    explore:['new-geographic-discovery','new-observation'],
    season:['season-transition'],
    research:['new-research-milestone','new-observation']
  }[event.policy] || [];
  if (transient.has(f.kind) && allowed.includes(f.kind) && f.contextualImportanceAttested === true)
    return memory('recent','contextual-outcome');
  return theme('insufficient-context');
}
// Only explicit compatible ordinary counts, grouped by domain, kind, day, scope and unit.
// No inference of persons from healing/injury counts; unknowns and conflicting IDs rejected.
// Returns transient groups; does not write or replace any thematic register.
function aggregateOrdinary(facts) {
  const groups = new Map(), seen = new Map(), conflicts = new Set(), rejected = [];
  for (const f of facts || []) {
    if (!attested(f) || f.stage !== 'fact' || !has(ordinary,f.kind) || f.eventId != null ||
        !isString(f.scopeId) || !isString(f.unit) || !Number.isFinite(f.amount) || f.amount < 0) {
      rejected.push(f?.factId ?? null); continue;
    }
    const key = JSON.stringify([ordinary[f.kind][0],f.kind,f.day,f.scopeId,f.unit]);
    const fingerprint = JSON.stringify([key,f.amount,f.sourceRef]);
    if (seen.has(f.factId)) {
      if (seen.get(f.factId).fingerprint !== fingerprint) conflicts.add(f.factId);
      continue;
    }
    seen.set(f.factId,{key,fingerprint,f});
  }
  for (const [id,{key,f}] of seen) {
    if (conflicts.has(id)) { rejected.push(id); continue; }
    const g = groups.get(key) || {register:ordinary[f.kind][0],kind:f.kind,day:f.day,scopeId:f.scopeId,unit:f.unit,amount:0,references:[]};
    g.amount += f.amount; g.references.push(id); groups.set(key,g);
  }
  const output = [...groups.values()].filter(g=>{
    if (Number.isFinite(g.amount)) return true;
    rejected.push(...g.references); return false;
  });
  return {groups:output,rejected};
}
module.exports = Object.freeze({classify,aggregateOrdinary});
