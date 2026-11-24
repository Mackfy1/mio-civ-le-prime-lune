#!/usr/bin/env python3
"""Build DEV opzionale: innesta il laboratorio nell'Atlante, non nella release."""
from pathlib import Path
import argparse, json, re, sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT/'ModularizzazioneFase5/tools'))
from build import compile_html

def inject(data, model, ui):
    marker=r'(<script type="application/json" id="atlasHtmlTemplate">)(.*?)(</script>)'
    def replace(m):
        atlas=json.loads(m.group(2))
        if atlas.count('</body></html>') != 1:
            raise ValueError('Chiusura Atlante non univoca')
        if model.count('export const ResearchLab =') != 1:
            raise ValueError('Export modulo non riconosciuto')
        # Extend the native technology tabs only in the DEV template.
        anchors = [
            ("['map','Mappa delle tecnologie']])", "['map','Mappa delle tecnologie'],['research-lab','Laboratorio di bilanciamento']])"),
            ("bar.append(tabs);\n if(section==='map')", """bar.append(tabs);
 const labColumns=overlay.querySelector('#technologyColumns');
 labColumns.hidden=section==='research-lab';
 if(section==='research-lab'){window.MioCivResearchLab.mount(overlay.querySelector('#technologyPanel'));return;}
 window.MioCivResearchLab?.hide();
 if(section==='map')"""),
        ]
        for before, after in anchors:
            if atlas.count(before) != 1:
                raise ValueError('Ancora navigazione Tecnologie non univoca: '+before)
            atlas=atlas.replace(before,after,1)
        script=model.replace('export const ResearchLab =','const ResearchLab =',1)+'\n'+ui
        if re.search(r'</script',script,re.I):
            raise ValueError('Script non serializzabile')
        atlas=atlas.replace('</body></html>','<script>'+script+'</script></body></html>',1)
        safe=json.dumps(atlas,ensure_ascii=False).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
        return m.group(1)+safe+m.group(3)
    out,n=re.subn(marker,replace,data.decode('utf-8'),flags=re.S)
    if n!=1: raise ValueError('Template Atlante non univoco')
    return out.encode('utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output',type=Path,required=True)
    args=p.parse_args()
    manifest,data=compile_html()
    output=args.output.resolve()
    official=(ROOT/'ModularizzazioneFase5'/manifest['output']).resolve()
    if output==official or output.exists():
        raise SystemExit('Usare un nuovo percorso DEV, senza sovrascrivere file esistenti')
    result=inject(data,(HERE/'research-model.mjs').read_text(encoding='utf-8'),(HERE/'atlas-ui.js').read_text(encoding='utf-8'))
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_bytes(result)
    print('Build DEV:',output,len(result),'bytes')
