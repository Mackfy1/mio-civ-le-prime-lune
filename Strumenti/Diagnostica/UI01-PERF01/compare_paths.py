#!/usr/bin/env python3
"""Path-level explanation of the first divergent PERF-01 replay checkpoints.
Does not authorize dropping any additional field or equate unequal hashes.
Temporary synthetic replay states are not uploaded.
"""
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

MISSING = object()

def brief(value):
    if value is MISSING:
        return {'type': 'missing'}
    if isinstance(value, dict):
        return {'type': 'object', 'keys': len(value)}
    if isinstance(value, list):
        return {'type': 'array', 'length': len(value)}
    if isinstance(value, str) and len(value) > 160:
        return {'type': 'string', 'length': len(value), 'prefix': value[:160]}
    return value

def pointer(key):
    return str(key).replace('~', '~0').replace('/', '~1')

def compare(left, right):
    counts = Counter()
    samples = []
    def difference(path, a, b):
        counts[path[0] if path else '$'] += 1
        if len(samples) < 80:
            samples.append({'path': '/'+'/'.join(pointer(x) for x in path),
                            'left': brief(a), 'right': brief(b)})
    def walk(a, b, path=()):
        if a is MISSING or b is MISSING:
            difference(path, a, b)
        elif type(a) is not type(b):
            if type(a) in (int, float) and type(b) in (int, float) and a == b:
                return
            difference(path, a, b)
        elif isinstance(a, dict):
            for key in sorted(a.keys() | b.keys()):
                walk(a.get(key, MISSING), b.get(key, MISSING), (*path, key))
        elif isinstance(a, list):
            for i in range(max(len(a), len(b))):
                walk(a[i] if i<len(a) else MISSING, b[i] if i<len(b) else MISSING, (*path, i))
        elif a != b:
            difference(path, a, b)
    walk(left, right)
    return {'semanticEqual': not counts, 'differenceCount': sum(counts.values()),
            'roots': dict(counts), 'firstDifferences': samples}

def main():
    scratch, report_dir = map(Path, sys.argv[1:3])
    labels = ('day10', 'botanical', 'after-botanical-reload', 'day100',
              'day250', 'day500', 'day818', 'before-reload', 'after-reload')
    snapshots = {}
    for variant in ('B', 'C'):
        report = json.loads((report_dir / f'{variant}.json').read_text(encoding='utf-8'))
        assert report['canonicalReplayComplete'], f'{variant}: incomplete replay'
        index = {}
        for stage in report['stages'].values():
            for snap in [*stage['samples'], stage['stageEnd']]:
                label = f"day{snap['day']}" if snap['label']=='dawn' else snap['label']
                assert label not in index, f'{variant}: duplicate snapshot {label}'
                index[label] = snap
        assert set(labels) == set(index), f'{variant}: missing or unexpected snapshot'
        snapshots[variant] = index
    for label in labels:
        assert snapshots['B'][label]['day'] == snapshots['C'][label]['day'], f'{label}: different albe'
    def read(v, label, kind):
        raw = (scratch / f'{v}-{label}-{kind}.json').read_bytes()
        field = 'rawOperationalHash' if kind == 'raw' else 'operationalHash'
        assert hashlib.sha256(raw).hexdigest() == snapshots[v][label][field], f'{v}/{label}/{kind}: snapshot hash mismatch'
        return raw.decode('utf-8')
    results = {}
    def record(name, left, right):
        results[name] = {'serializedEqual': left == right, **compare(json.loads(left), json.loads(right))}
    for kind in ('raw', 'live'):
        for label in labels:
            record(f'B-C/{label}/{kind}', read('B', label, kind), read('C', label, kind))
        for variant in ('B', 'C'):
            record(f'{variant}/first-reload/{kind}', read(variant,'botanical',kind),
                   read(variant,'after-botanical-reload',kind))
            record(f'{variant}/final-reload/{kind}', read(variant,'before-reload',kind),
                   read(variant,'after-reload',kind))
    out = {'excludedOnly': 'observations.protectionStock', 'snapshotHashesVerified': True, 'comparisons': results}
    (report_dir / 'comparison-paths.json').write_text(json.dumps(out, indent=2)+'\n', encoding='utf-8')
    print('PERF01_PATHS', json.dumps(out), flush=True)
    # The original full comparison still independently enforces exact hash parity.
    # This file reports rather than normalizes differences.

def self_test():
    assert compare({'b': 1, 'a': 0}, {'a': 0, 'b': 1})['semanticEqual']
    assert compare({'a': 1}, {'a': 1.0})['semanticEqual']
    for left, right in [({'a': 0}, {}), ({'a': False}, {'a': 0}),
                        ({'a': None}, {}), ({'a': [1, 2]}, {'a': [2, 1]})]:
        assert not compare(left, right)['semanticEqual']
    escaped = compare({'a/b~c': 1}, {'a/b~c': 2})
    assert escaped['differenceCount'] == 1
    assert escaped['firstDifferences'][0]['path'] == '/a~1b~0c'
    print('PERF01 path comparator self-test PASS', flush=True)

if __name__ == '__main__':
    if sys.argv[1:] == ['--self-test']:
        self_test()
    else:
        main()
