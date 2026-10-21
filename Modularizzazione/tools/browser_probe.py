#!/usr/bin/env python3
"""Sonda browser reale su COPIE temporanee strumentate (non modifica dist)."""
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAME = r'''
(function() {
 const result = {};
 function check(id, fn) { try { result[id] = !!fn(); } catch (e) { result[id] = "ERROR: " + e.message; } }
 check("game_state", () => typeof S === "object" && Number.isInteger(S.day) && !!S.regions.r1);
 check("engine_order", () => typeof SocialEngine === "object" && typeof StockEngine === "object" &&
  typeof WorkCohorts === "object" && typeof NutritionCohorts === "object" &&
  typeof FoodDistributionEngine === "object" && typeof UnifiedCatalogRules44 === "object");
 check("social_state", () => !!SocialEngine.normalize(S.social).philosophy);
 check("native_slots_import_empty", () => NativeSlots.clean(NativeSlots.empty()).patches.length === 0);
 check("no_native_events", () => Array.isArray(S.unifiedCatalog?.events) && S.unifiedCatalog.events.length === 0);
 check("game_save_json", () => {
  const ok = save(true);
  const raw = localStorage.getItem("miociv-v162-unified-pilot-local");
  return ok && raw && JSON.parse(raw).day === S.day;
 });
 check("game_legacy_load", () => {
  const nowKey = "miociv-v162-unified-pilot-local", oldKey = "miociv-v110-social-local";
  const prevNow = localStorage.getItem(nowKey), prevOld = localStorage.getItem(oldKey);
  try {
   localStorage.removeItem(nowKey);
   localStorage.setItem(oldKey, JSON.stringify(S));
   const restored = load();
   return restored && restored.regions.r1 && restored.day === S.day;
  } finally {
   if (prevNow === null) localStorage.removeItem(nowKey); else localStorage.setItem(nowKey, prevNow);
   if (prevOld === null) localStorage.removeItem(oldKey); else localStorage.setItem(oldKey, prevOld);
  }
 });
 check("game_export_json", () => {
  const click = HTMLAnchorElement.prototype.click, pending = S.pending,
   chain = ui.decisionChainActive;
  let captured = null;
  try {
   S.pending = null; ui.decisionChainActive = false;
   HTMLAnchorElement.prototype.click = function() { captured = this.download; };
   exportGame();
   return typeof captured === "string" && captured.endsWith(".json");
  } finally {
   HTMLAnchorElement.prototype.click = click;
   S.pending = pending; ui.decisionChainActive = chain;
  }
 });
 check("advance_without_native_events", () => {
  const initial = S.day;
  for (let i = 0; i < 15; i++) {
   if (!tick() || S.pending) return false;
  }
  return S.day === initial + 15 && !S.pending && !!S.regions.r1;
 });

 check("declarative_event_still_importable", () => {
  const registry={
   mode:"registry",id:"evento-verifica-vuoto",title:"Evento di prova",text:"Test di collegamento.",
   conditions:[{op:"day.gte",value:10}],activation:EventSchedule59.defaults(),
   choices:[{id:"prima-scelta",label:"Scegli",description:"Nessun effetto",actions:[]}],
   delivery:"decision"
  };
  const pack={schema:UnifiedCatalog44.original.schema,version:"verifica-catalogo-vuoto",events:[registry]};
  const validated=UnifiedCatalog44.clean(pack);
  return validated.events.length===1 && validated.events[0].id===registry.id;
 });
 check("no_legacy_buttons_in_settings", () => {
  showSettings();
  const selectors=["manageEventPacks","manageStableTexts","manageNativeTexts"];
  const gone=selectors.every(id=>document.getElementById(id)===null);
  const settings=document.getElementById("overlay");
  const clean=!settings?.textContent?.includes("Pacchetti eventi storici separati");
  closeModal();
  return gone && clean;
 });
 check("stock_policy_without_event", () => POLICY.every(entry => StockEngine.known(entry[0])));
 check("legacy_social_pending_migrates", () => {
  const snapshot=JSON.parse(JSON.stringify(S));
  snapshot.pending={kind:"social",eventId:"first-voice"};
  const migrated=normalizeSave(snapshot);
  return migrated.pending===null && migrated.legacyPendingToResolve?.eventId==="first-voice" &&
   migrated.regions.r1.pop===S.regions.r1.pop && migrated.day===S.day;
 });
 check("legacy_predator_pending_settles", () => {
  const original=S;
  try {
   const copy=JSON.parse(JSON.stringify(S));
   copy.pending={kind:"predator-incident",regionId:"r1",species:"predatore simulato",
     aggression:45,location:"campo",startedDay:S.day};
   S=normalizeSave(copy);
   settleLegacyPending();
   return S.pending===null && S.legacyPendingToResolve===null &&
    S.regions.r1.pop>=0 && Number.isFinite(S.regions.r1.food);
  } finally { S=original; WorldGen.install(original.world); }
 });
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''
ATLAS = r'''
(function() {
 const result = {};
 function check(id, fn) { try { result[id] = !!fn(); } catch (e) { result[id] = "ERROR: " + e.message; } }
 check("atlas_data_json", () => {
  const data = JSON.parse(document.getElementById("atlasData").textContent);
  return Array.isArray(data.events) && data.events.length === 0;
 });
 check("atlas_editor", () => typeof AtlasEditor === "object" &&
  typeof AtlasEditor.exportProject === "function" && typeof AtlasEditor.validate === "function");
 check("atlas_no_default_events", () => D.events.length === 0);
 check("atlas_local_storage", () => {
  const key = "__miociv_smoke", old = localStorage.getItem(key);
  try { localStorage.setItem(key, "ok"); return localStorage.getItem(key) === "ok"; }
  finally { if (old === null) localStorage.removeItem(key); else localStorage.setItem(key, old); }
 });
 check("atlas_export_project", () => {
  const click = HTMLAnchorElement.prototype.click;
  let captured = null;
  try {
   HTMLAnchorElement.prototype.click = function() { captured = this.download; };
   AtlasEditor.exportProject();
   return typeof captured === "string" && captured.endsWith(".json");
  } finally { HTMLAnchorElement.prototype.click = click; }
 });

 check("create_event_from_empty_atlas", () => {
  const add=document.getElementById("catalog44Add");
  if (!add || !D || D.events.length!==0) return false;
  add.click();
  const stored=JSON.parse(localStorage.getItem("miociv-atlante-catalogo-v529")||"null");
  return stored?.events?.length===1 && stored.events[0].mode==="registry" &&
   stored.events[0].id==="evento-atlante-1" && document.getElementById("catalog44Editor").textContent.includes("Nuova decisione");
 });
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''

def main():
    chrome = (shutil.which("google-chrome") or shutil.which("chromium")
              or shutil.which("chromium-browser"))
    if not chrome:
        print("SKIP: Chromium non installato")
        return 0
    for label, filename, probe in [
        ("gioco", "MioCiv_Gioco_Modulare_CANDIDATO.html", GAME),
        ("atlante", "MioCiv_Atlante_Modulare_CANDIDATO.html", ATLAS),
    ]:
        original = (ROOT / "dist" / filename).read_bytes()
        idx = original.rfind(b"</body>")
        if idx == -1:
            raise ValueError(label + " privo di </body>")
        injected = original[:idx] + ("<script>" + probe + "</script>").encode("utf-8") + original[idx:]
        with tempfile.TemporaryDirectory(prefix="miociv-browser-probe-") as folder:
            temp = Path(folder) / filename
            temp.write_bytes(injected)
            args = [
                chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--disable-background-networking",
                "--no-first-run", "--no-default-browser-check", "--dump-dom", temp.as_uri(),
            ]
            run = subprocess.run(args, capture_output=True, text=True, timeout=60)
            if run.returncode:
                raise RuntimeError(label + " chromium status " + str(run.returncode) +
                                   " " + run.stderr[-1500:])
            match = re.search(r'<pre id="miociv-runtime-probe">([\s\S]*?)</pre>', run.stdout)
            if not match:
                raise RuntimeError(label + ": runtime probe non eseguita")
            findings = json.loads(html.unescape(match.group(1)))
            for k, v in findings.items():
                print(("PASS" if v is True else "FAIL") + " BROWSER " + label + " " + k +
                      " " + str(v))
            if not findings or any(value is not True for value in findings.values()):
                raise AssertionError(label + ": una o piu verifiche funzionali non superate")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, RuntimeError, AssertionError, subprocess.TimeoutExpired) as err:
        print("FAIL BROWSER: " + str(err), file=sys.stderr)
        sys.exit(1)
