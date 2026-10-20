// Controlli statici riproducibili, senza dipendenze npm.
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifests = ["config/gioco.json", "config/atlante.json"];
const canonical = JSON.parse(fs.readFileSync(path.join(root,"src/condivisi/catalogo-eventi-canonico.json"),"utf8"));
const configs = manifests.map(p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")));
const gc = configs[0].sections.find(s=>s.catalog).catalog;
const ac = configs[1].sections.find(s=>s.catalog).catalog;
assert.equal(gc.source,ac.source,"Il catalogo deve avere una sola fonte");
assert.equal(gc.schema,ac.schema,"Gli schemi devono coincidere");
assert.deepEqual(gc.exclude_ids,["presenza-ormai-familiare"],"Esclusioni gameplay esplicite");
assert.deepEqual(ac.exclude_ids,[],"Atlante conserva tutti gli eventi");
assert.equal(canonical.events.length,45,"Inventario canonico atteso");
assert.equal(new Set(canonical.events.map(e=>e.id)).size,45,"ID canonici unici");
for (const filename of manifests) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, filename), "utf8"));
  const file = path.join(root, cfg.output);
  const html = fs.readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  assert.ok(scripts.length > 0, cfg.name + ": nessuno script");
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=/i, "Script esterno");
  assert.doesNotMatch(html, /<link\b[^>]*\brel\s*=\s*["']?stylesheet\b/i, "CSS esterno");
  assert.doesNotMatch(html, /@import\s*(?:url\s*\()?/i, "Import CSS");
  assert.doesNotMatch(html, /<img\b[^>]*\bsrc\s*=\s*["']https?:\/\//i, "Immagine remota");
  const code = [];
  let nJson = 0;
  for (const [, attrs, body] of scripts) {
    if (/\btype\s*=\s*["']application\/json["']/i.test(attrs)) {
      JSON.parse(body);
      nJson++;
    } else {
      new vm.Script(body, {filename: cfg.name + "-script-" + (code.length + 1) + ".js"});
      code.push(body);
    }
  }
  assert.ok(nJson >= (cfg.name === "gioco" ? 3 : 4), "JSON incorporati mancanti");
  assert.ok(code.length >= (cfg.name === "gioco" ? 1 : 5), "Script applicativi mancanti");
  const application = code.join("\n");
  if (cfg.name === "gioco") {
    for (const engine of [
      "SocialEngine", "FoodDistributionEngine", "StockEngine", "WorkCustom",
      "WorkCohorts", "NutritionCohorts", "ExperienceEngine", "NativeSlots",
      "NativeNarratives", "EventAdapter", "UnifiedCatalogRules44",
      "NativeContracts53", "DemographySex", "FaunaEngine", "WorldGen"
    ]) {
      assert.ok(new RegExp("\\b" + engine + "\\b").test(application),
        "Motore mancante: " + engine);
    }
    assert.ok(application.indexOf("const WorkCustom=") <
              application.indexOf("const WorkCohorts="), "Ordine lavoro/coorti");
    assert.ok(application.indexOf("const NutritionCohorts=") <
              application.indexOf("const FoodDistributionEngine="), "Ordine nutrizione");
  } else {
    for (const term of ["AtlasEditor", "NativeContracts53", "UnifiedCatalogRules44", "NATIVE_SLOT_REGISTRY"]) {
      assert.ok(application.includes(term), "Atlante componente assente: " + term);
    }
  }
  console.log("PASS " + cfg.name + ": parsing " + code.length +
    " script JS e " + nJson + " JSON; niente JS/CSS esterni; motori attesi presenti");
}

const socialIds = ["prima-voce","criteri-guide","primo-patto","primo-boccone","memoria-scorte","oltre-visibile","uno-molti","confini","via-forza","peso-scelta","peso-riforma"];
const socialFields = {
 "prima-voce":["foundation","nativeStartDay"],
 "criteri-guide":["foundation"],
 "primo-patto":["customRules","tutelaPriority","nativeStartDay"],
 "primo-boccone":["foodChoiceRules","nativeStartDay"],
 "memoria-scorte":["reserveDays","nativeStartDay"],
 "oltre-visibile":["nativeStartDay"],
 "uno-molti":["philosophyPoints","collectiveGuaranteePercent","nativeStartDay"],
 "confini":["philosophyPoints","nativeStartDay"],
 "via-forza":["philosophyPoints","nativeStartDay"],
 "peso-scelta":["traditionWeights"],
 "peso-riforma":["workReform","rationReform","guaranteeReform","hunterReform","stockReform","protectionReform","nativeStartDay"]
};
const atlasEditor = fs.readFileSync(path.join(root,"src/atlante/js/12-validatore-catalogo.js"),"utf8");
const gameEngine = fs.readFileSync(path.join(root,"src/gioco/js/20-societa.js"),"utf8");
const gameValidator = fs.readFileSync(path.join(root,"src/gioco/js/25-validatore-catalogo.js"),"utf8");
for (const id of socialIds) {
 const entry = canonical.events.find(e=>e.id===id);
 assert.ok(entry && entry.mode==="native-presentation" && entry.kind==="social","Scheda sociale mancante: "+id);
 assert.ok(entry.choices.length>=4,"Scelte sociali insufficienti: "+id);
}
assert.ok(atlasEditor.includes("event.id==='criteri-guide'") &&
 atlasEditor.includes("matrixEvent.foundation"),"Criteri delle guide non condividono la fondazione");
for (const [id, fields] of Object.entries(socialFields)) for (const field of fields) {
 const belongsToFirstVoice = id==="criteri-guide" && field==="foundation";
 assert.ok(atlasEditor.includes(field),"Atlante non offre "+id+"."+field);
 assert.ok(gameValidator.includes(field),"Il Gioco non valida "+id+"."+field);
 if (!belongsToFirstVoice) assert.ok(gameEngine.includes(field) ||
  ["foodChoiceRules","reserveDays"].includes(field),"Campo sociale senza possibile lettore runtime: "+id+"."+field);
}
console.log("PASS audit statico 11 schede sociali; editor, registry, validatore, reader");

const settingsSource=fs.readFileSync(path.join(root,"src/gioco/js/37-impostazioni-interfaccia.js"),"utf8");
const settingsView=settingsSource.split("function showSettings()")[1]?.split("function animateAuto()")[0]||"";
assert.ok(settingsView.includes("manageUnifiedCatalog44")&&settingsView.includes("Gestisci eventi"),"Pulsante catalogo unico non disponibile");
for(const legacyId of ["manageEventPacks","manageStableTexts","manageNativeTexts"])assert.ok(!settingsView.includes(legacyId),"Pulsante legacy visibile: "+legacyId);

// Impedisce nuovi disallineamenti del contratto catalogo tra Gioco e Atlante.
const validatorCore = s => { const pos=s.indexOf("\n};"); assert.ok(pos>0,"Validatore incompleto"); return s.slice(0,pos+3); };
assert.equal(validatorCore(atlasEditor),validatorCore(gameValidator),"Validatori catalogo Atlante e Gioco divergenti");
assert.ok(validatorCore(gameValidator).includes("Un evento deve seguire una sola via biologica"),"Vincolo biologico mancante");
assert.ok(validatorCore(gameValidator).includes("Via di allevamento non compatibile con la specie"),"Vincolo specie mancante");
const atlasTemplate=fs.readFileSync(path.join(root,"src/atlante/template.html"),"utf8");
assert.match(atlasTemplate,/<div class="atlas-editor-actions" role="toolbar" aria-label="Gestisci eventi">/,"Barra Gestisci eventi mancante");
for(const id of ["catalog44Add","catalog44Import","catalog44Export","catalog44Reset","catalog44NewType"])assert.equal((atlasTemplate.match(new RegExp('id="'+id+'"','g'))||[]).length,1,"Azione principale duplicata: "+id);
assert.ok(!atlasTemplate.includes('id="openCatalog44">Gestisci eventi</button>'),"Vecchio accesso separato ancora visibile");
assert.match(atlasTemplate,/<div id="atlasLegacyControls" hidden[^>]*aria-hidden="true">/,"Controlli storici non nascosti");
assert.equal((atlasTemplate.match(/id="openCatalog44"/g)||[]).length,1,"Doppio accesso al catalogo");
console.log("PASS toolbar eventi principale, validatori catalogo identici");

// Nessuna scheda puo' sparire perche' il suo kind non era elencato nel menu storico.
assert.ok(atlasEditor.includes("const groupKinds=[...new Set(catalog.events.filter"),"Lista eventi vincolata a gruppi storici");
assert.ok(atlasEditor.includes("for(const kind of groupKinds)"),"Non vengono mostrate tutte le tipologie di eventi");
console.log("PASS copertura dinamica dei gruppi del catalogo Atlante");
