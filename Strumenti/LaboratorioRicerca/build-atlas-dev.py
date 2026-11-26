#!/usr/bin/env python3
"""Compatibilità CLI LAB: il laboratorio è ora incluso dalla build canonica."""
from pathlib import Path
import argparse, sys
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'ModularizzazioneFase5/tools'))
from build import compile_html

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output',type=Path,required=True)
    args=p.parse_args()
    manifest,data=compile_html()
    output=args.output.resolve()
    official=(ROOT/'ModularizzazioneFase5'/manifest['output']).resolve()
    if output==official or output.exists():
        raise SystemExit('Usare un nuovo percorso, senza sovrascrivere file esistenti')
    if b'MioCivResearchLab' not in data:
        raise SystemExit('Laboratorio assente dalla compilazione canonica')
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_bytes(data)
    print('Build canonica con laboratorio:',output,len(data),'bytes')
