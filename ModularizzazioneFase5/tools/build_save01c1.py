#!/usr/bin/env python3
"""Compila SOLO la diagnostica isolata; non modifica il manifest del Gioco."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT/'experimental/save01c1'
OUTPUT = ROOT/'dist/MioCiv_SAVE01C1_INDEXEDDB_DIAGNOSTICA_2026-11-25.html'
MANIFEST = SOURCE/'manifest.json'


def compile_diagnostic():
    backend = (SOURCE/'indexeddb-backend.js').read_text(encoding='utf-8')
    template = (SOURCE/'diagnostic.template.html').read_text(encoding='utf-8')
    assert template.count('__SAVE01C1_BACKEND__') == 1
    assert '</script' not in backend.lower()
    return template.replace('__SAVE01C1_BACKEND__', backend).encode('utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = compile_diagnostic()
    identity = {'scope': 'SAVE-01C.1 isolated diagnostic; NOT the active game backend',
                'base_commit': '04806e479b76aaaf81ab14fde244dad846989137',
                'output': str(OUTPUT.relative_to(ROOT)).replace('\\', '/'),
                'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                'database': 'MioCiv-SAVE01C1-Collaudo',
                'sources': {str(p.relative_to(ROOT)).replace('\\', '/'): hashlib.sha256(p.read_bytes()).hexdigest()
                            for p in [SOURCE/'indexeddb-backend.js', SOURCE/'diagnostic.template.html']}}
    if args.check:
        assert OUTPUT.read_bytes() == data, 'HTML diagnostico non coerente'
        assert json.loads(MANIFEST.read_text(encoding='utf-8')) == identity, 'Manifest diagnostico non coerente'
    else:
        OUTPUT.write_bytes(data)
        MANIFEST.write_text(json.dumps(identity, indent=2, ensure_ascii=False)+'\n', encoding='utf-8', newline='\n')
    print('PASS diagnostica SAVE-01C.1:', identity['bytes'], identity['sha256'])
