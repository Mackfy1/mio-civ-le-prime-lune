// Verifica dei lettori sul vero motore v1.62.101, dopo un'alba simulata.
// Non altera HTML distribuiti, salvataggi del browser o sorgenti applicativi.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chrome = ["google-chrome", "chromium", "chromium-browser"].find(binary => {
  try { execFileSync("which", [binary], {stdio:"ignore"}); return true; } catch { return false; }
});
assert.ok(chrome, "Chromium/Chrome richiesto: impossibile certificare i lettori senza browser");
const htmlFile = path.join(base, "dist/MioCiv_Gioco_Modulare_CANDIDATO.html");
const html = fs.readFileSync(htmlFile, "utf8");
const probe = String.raw`
(function () {
  const result = {passed:false, problems:[], absent:[], values:{}, day:null, known:null};
  try {
    if (!S || !S.regions?.r1 || typeof tick !== "function") throw Error("Stato o simulazione assenti");
    // La sonda non deve restare bloccata su una decisione precedente al primo turno.
    // Questo non è un test di risoluzione delle scelte native.
    const initialPending = !!S.pending;
    S.pending = null;
    const beforeDay = S.day;
    tick(); // vera alba: CivEngine, RegionEngine, WorkCohorts, NutritionCohorts, fauna...
    result.day = S.day;
    result.initialPending = initialPending;
    if (S.day !== beforeDay + 1) throw Error("L'alba simulata non è avanzata");
    const r = S.regions.r1;
    result.known = r.known;
    const keys = [...EventAdapter.globalParams, ...EventAdapter.regionalParams];
    result.total = keys.length;
    if (new Set(keys).size !== keys.length || keys.length < 116)
      throw Error("Il registro letto ha duplicati o meno di 116 chiavi: " + keys.length);
    const before = JSON.stringify(S);
    const species = Object.keys(r.faunaKnowledge || {})[0] || "Cervo";
    for (const key of keys) {
      try {
        const contextKey = key === "regione.fauna_conosciuta" ? species :
          key === "civ.evento_completato" ? "sonda-evento-assente" : "";
        const value = EventAdapter.readParam(key, {regionId:"r1"}, {contextKey});
        if (value === undefined || value === null) {
          result.absent.push(key);
          continue;
        }
        const type = EventAdapter.paramTypes[key];
        const valid = type === "number" ? typeof value === "number" && Number.isFinite(value)
          : type === "boolean" ? typeof value === "boolean"
          : type === "set" ? Array.isArray(value)
          : type === "enum" ? typeof value === "string"
          : false;
        if (!valid) result.problems.push(key + ": valore/tipo non coerente [" + type + "] " + typeof value);
        result.values[key] = value;
      } catch(e) {
        result.problems.push(key + ": " + e.message);
      }
    }
    result.mutated = before !== JSON.stringify(S);
    if (result.mutated) result.problems.push("Un lettore ha alterato S");
    const corrected = [
      "regione.lavoro_estrazione", "regione.lavoro_artigianato",
      "regione.materiali_estratti_alba", "regione.strumenti_prodotti_alba",
      "regione.costruzione_alba", "regione.usura_raccolta_alba",
      "regione.usura_pesca_alba", "regione.usura_estrazione_alba",
      "regione.strumenti_coltivazione", "regione.infrastruttura_contenimento"
    ];
    result.corrected = corrected.map(key => ({key, valid:typeof result.values[key] === "number"}));
    for (const item of result.corrected) if (!item.valid)
      result.problems.push("Lettore corretto indisponibile alla prima alba: " + item.key);
    result.valid = Object.keys(result.values).length;
    if (result.valid < 110) result.problems.push("Troppi lettori indisponibili: " + result.valid);
    const registry = UniversalEventRegistry.manifest();
    result.registry = {parameters: registry.parameters.length, operations:registry.operations.length,
      legacy:registry.legacyActions.length};
    if (registry.parameters.length !== keys.length || registry.operations.length !== 22)
      result.problems.push("Registro Universale non allineato: " + JSON.stringify(result.registry));
    for (const p of registry.parameters) {
      const contextKey = p.contextKeyRequired ?
        (p.id === "regione.fauna_conosciuta" ? species : "sonda-evento-assente") : "";
      const info = UniversalEventRegistry.read(p.id, {regionId:"r1"}, {contextKey});
      if (!info.supported || (Object.hasOwn(result.values,p.id) !== info.available))
        result.problems.push("Disaccordo lettore/registro: " + p.id);
    }
    // Il catalogo di condizioni e il registro di runtime devono essere completi.
    const exposed=new Set(Object.keys(UnifiedConditionBridge511.specs));
    const missing=registry.parameters.filter(p=>!exposed.has(p.id));
    result.conditionCoverage={available:exposed.size,expected:registry.parameters.length,missing:missing.map(p=>p.id)};
    if(missing.length||exposed.size!==registry.parameters.length)result.problems.push('Condizioni mancanti o estranee: '+JSON.stringify(result.conditionCoverage));
    for(const p of registry.parameters){
      try{
        const condition=UnifiedConditionBridge511.default(p.id);
        if(!UnifiedConditionBridge511.valid(condition))result.problems.push('Default non valido: '+p.id);
        if(p.contextKeyRequired){
          const invalid={...condition,context:''};
          if(UnifiedConditionBridge511.valid(invalid))result.problems.push('Chiave contestuale non obbligatoria: '+p.id);
        }
      }catch(error){result.problems.push('Condizione non costruibile '+p.id+': '+error.message);}
    }
    const defaults = [
      UnifiedSocialContract512.default('social.morale'),
      UnifiedHealthContract513.defaultAction('health.wound.add'),
      UnifiedWorkContract514.defaultAction('work.access.set'),
      UnifiedFaunaContract515.defaultAction(),
      SpeciesKnowledgeContract13.defaultAction(),
      EventSpeciesContract529.defaultAction()
    ];
    for (const d of defaults) {
      const valid = UniversalEventRegistry.validateOperation(d, [{op:"species.match"}]);
      if (!valid.valid) result.problems.push("Validatore non accetta l'azione del motore " + d.op);
    }
    if (UniversalEventRegistry.validateOperation({op:"work.access.set",activity:"caccia",access:"sconosciuto"}).valid)
      result.problems.push("Registro accetta una regola lavoro non valida");
    if (UniversalEventRegistry.validateOperation(SpeciesKnowledgeContract13.defaultAction()).valid)
      result.problems.push("Registro accetta conoscenza specie senza species.match");
    result.passed = result.problems.length === 0;
  } catch(e) { result.problems.push("SONDA: " + (e.stack || e.message)); }
  const el = document.createElement("pre");
  el.id = "miociv-reader-probe";
  el.textContent = JSON.stringify(result);
  document.body.appendChild(el);
})();
`;
assert.match(html, /<\/body>/i, "HTML senza body");
const instrumented = html.replace(/<\/body>/i, "<script>" + probe + "</script></body>");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "miociv-readers-"));
try {
  const filename = path.join(temp, "game-test.html");
  fs.writeFileSync(filename, instrumented);
  const output = execFileSync(chrome, [
    "--headless=new","--no-sandbox","--disable-gpu","--disable-dev-shm-usage",
    "--disable-background-networking","--no-first-run","--no-default-browser-check",
    "--dump-dom", pathToFileURL(filename).href
  ], {encoding:"utf8",timeout:90000,maxBuffer:20*1024*1024,stdio:["ignore","pipe","pipe"]});
  const m = output.match(/<pre id="miociv-reader-probe">([^<]*)<\/pre>/);
  assert.ok(m, "Sonda non eseguita: pre mancante");
  const decoded = m[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'")
    .replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
  const result = JSON.parse(decoded);
  console.log("LETTORI " + result.valid + "/" + result.total + " alba=" + result.day +
    " conoscenza=" + result.known + " mutazioni=" + result.mutated);
  console.log("ASSENTI " + JSON.stringify(result.absent));
  console.log("10 CORRETTI " + JSON.stringify(result.corrected));
  console.log("PROBLEMI " + JSON.stringify(result.problems));
  assert.ok(result.passed, "Sonda reale lettori non superata");
  console.log("PASS BROWSER tutti i lettori dichiarati, 10 corretti e purezza dello stato");
} finally {
  fs.rmSync(temp, {recursive:true,force:true});
}
