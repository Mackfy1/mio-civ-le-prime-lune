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
 check("no_legacy_event_registry", () => Object.keys(NativeSlotRegistry).length === 0 && S.unifiedCatalog.events.length === 0);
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
 check("15_albe_senza_eventi_nativi", () => {
  const before=S;
  try {
   S=JSON.parse(JSON.stringify(before));
   S.pending=null;S.expeditions=[];S.expeditionReports=[];S.returnDecisions=[];
   const initial=S.day;
   for(let i=0;i<15;i++)if(!tick()||S.pending)return false;
   return S.day===initial+15 && S.unifiedCatalog.events.length===0;
  } finally { S=before;WorldGen.install(before.world); }
 });
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''
ATLAS = r'''
(function() {
 const result = {};
 function check(id,fn){try{result[id]=!!fn();}catch(e){result[id]="ERROR: "+e.message;}}
 check("studio_visible",()=>document.body.classList.contains("atlas-studio-mode") && !!document.getElementById("atlasStudioApp"));
 check("catalog_api",()=>typeof AtlasCatalogAPI==="object" && typeof AtlasCatalogAPI.snapshot==="function" && typeof AtlasCatalogAPI.validate==="function");
 check("embedded_events",()=>{const x=JSON.parse(document.getElementById("atlasEmbeddedProjectData").textContent);return x.catalog.events.length===37 && x.institutions.institutions.length===4 && x.religions.contexts.length===20;});
 check("project_contract",()=>typeof MioCivAtlasProject==="object" && typeof MioCivAtlasProject.exportProject==="function" && typeof MioCivAtlasProject.validate==="function");
 check("project_export",()=>{const x=MioCivAtlasProject.exportProject();return !!x && x.events.events.length===37 && x.institutions.institutions.length===4 && x.religions.contexts.length===20;});
 check("universal_registry",()=>AtlasUniversalRegistry.valid() && AtlasUniversalRegistry.data.parameters.length===128 && AtlasUniversalRegistry.data.operations.length===32);
 check("local_storage",()=>{const k="__miociv_smoke",old=localStorage.getItem(k);try{localStorage.setItem(k,"ok");return localStorage.getItem(k)==="ok";}finally{if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old);}});
 const probe=document.createElement("pre");probe.id="miociv-runtime-probe";probe.textContent=JSON.stringify(result);document.body.appendChild(probe);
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
