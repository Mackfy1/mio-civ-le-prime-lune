#!/usr/bin/env python3
"""Controlli statici della coppia gioco/Atlante contenuta nel kit.
   python strumenti/verifica_base.py
   Richiede solo Python standard; verifica JS con Node.js se installato.
   Non sostituisce test browser e gameplay.
"""
from pathlib import Path
import json, re, subprocess, shutil, sys
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'MANIFEST.json').read_text(encoding='utf-8'))
files=manifest['official_files']
game=(ROOT/files['game']['path']).read_text(encoding='utf-8')
atlas=(ROOT/files['atlas']['path']).read_text(encoding='utf-8')

def registry(source,name):
    rx=r'const '+re.escape(name)+r'=(\{[^;]*\});'
    match=re.search(rx,source)
    if not match:raise AssertionError('Registro '+name+' non trovato')
    return json.loads(match[1])

a=registry(atlas,'NATIVE_SLOT_REGISTRY')
b=registry(game,'NativeSlotRegistry')
assert a==b, 'Registri slot non corrispondenti: gioco e Atlante devono essere riallineati'
print(f'OK: registri corrispondenti, {len(a)} schede.')
assert 'miociv-native-slots/2.0' in game and 'miociv-native-slots/2.0' in atlas
assert 'NutritionCohorts' in game and 'WorkCohorts' in game and 'WorkCustom' in game
assert 'priorita_cacciatori' in game
print('OK: integrazione e sistemi di riferimento identificati nel codice.')
node=shutil.which('node')
for label,source in [('Gioco',game),('Atlante',atlas)]:
    scripts=re.findall(r'<script\b(?![^>]*\btype=["\']application/json["\'])[^>]*>(.*?)</script>',source,re.S|re.I)
    if node:
        for index,script in enumerate(scripts):
            check=subprocess.run([node,'--check','-'],input=script,text=True,capture_output=True)
            if check.returncode:raise AssertionError(label+' JS '+str(index)+': '+check.stderr)
        print(f'OK: {label} — {len(scripts)} script con sintassi valida.')
    else:
        print(f'NON ESEGUITO: {label} — Node.js non disponibile per node --check.')
print('FINE: controlli statici completati. Servono ancora test nel browser e delle meccaniche.')
