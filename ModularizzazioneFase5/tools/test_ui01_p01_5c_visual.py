#!/usr/bin/env python3
"""Static source and token contracts only; not a computed-style or browser certificate."""
from pathlib import Path
import re
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
css=(ROOT/'src/gioco/001-part.htmlfrag').read_text(encoding='utf-8')
section=css.split('/* UI-01 P01.5C —',1)[1]
tokens=dict(re.findall(r'(--ui-[\w-]+):\s*(#[\da-fA-F]{6})\b',css))
def lum(hex_):
    rgb=[int(hex_[i:i+2],16)/255 for i in (1,3,5)]
    lin=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]
    return sum(c*w for c,w in zip(lin,(.2126,.7152,.0722)))
def ratio(a,b):
    x,y=sorted((lum(tokens[a]),lum(tokens[b])))
    return (y+.05)/(x+.05)
for fg,bg in [(f'--ui-{fg}',f'--ui-{bg}') for fg in ('text','muted','accent-text','warning','critical','positive','focus') for bg in ('bg','panel','secondary')]+[('--ui-danger-text','--ui-danger-bg'),('--ui-bg','--ui-accent')]:
    value=ratio(fg,bg);assert value>=4.5,(fg,bg,value)
    print(f'PASS contrast {fg} / {bg}: {value:.2f}:1')
# Guard scope and actual source composition. The browser test checks the cascade and live controls.
assert 'width:min(680px,96vw)' in section and 'var(--display)' in section
assert '#overlay .modal .modal-choice span' in section and ':focus-visible' in section
assert 'position:sticky' in section and '#navigationBack' in section
assert '.map-area' not in section and '#worldSvg' not in section and '.region-drawer' not in section
source=(ROOT/'src/gioco/runtime/176-tech_pie_colors.jsfrag').read_text(encoding='utf-8')
assert source.count('class="ui-narrative-copy"')==1
assert '${esc(ev.text)}' in source and 'data-choice="${i}"' in source
_,data=compile_html();assert b'ui-narrative-copy' in data and b'UI-01 P01.5C' in data
print('PASS scope, component tokens, escaped narrative markup, compiled CSS')

# FINAL-GATE FIX-01 static guards (browser geometry remains mandatory).
markup=(ROOT/'src/gioco/004-part.jsfrag').read_text(encoding='utf-8')
assert markup.count('id="devBanner"')==1
assert markup.index('id="gameTopbar"')<markup.index('id="devBanner"')<markup.index('<div class="workspace">')
assert '#app>#devBanner{position:static' in css
assert '#app .workspace>.map-area{grid-column:2;grid-row:1}' in css
assert '#app .workspace.left-collapsed>.leftpanel,#app .workspace.right-collapsed>.rightpanel{display:none}' in css
print('PASS FIX-01 structural guards: DEV in flow, explicit grid columns and collapsed items')

# FINAL-GATE FIX-02: narrow narrative precedence, not a browser certificate.
assert '#overlay .modal #modalContent :is(.belief-narrative p,.ui-narrative-copy,.expedition-narrative-lead p,.region-story)' in section
assert '#overlay .modal :is(.belief-narrative p,.ui-narrative-copy,.expedition-narrative-lead p,.region-story)' not in section
print('PASS FIX-02 scoped narrative precedence guard')

# FIX-03: dark tokens remain intact; parchment tokens measured independently.
paper=dict(re.findall(r'(--paper-[\w-]+):\s*(#[\da-fA-F]{6})\b',css))
for fg in ('text','muted','accent-text','warning','critical','positive','focus'):
    for bg in ('bg','panel','secondary'):
        x,y=sorted((lum(paper['--paper-'+fg]),lum(paper['--paper-'+bg])))
        contrast=(y+.05)/(x+.05);assert contrast>=4.5,(fg,bg,contrast)
        print(f'PASS parchment contrast {fg} / {bg}: {contrast:.2f}:1')
x,y=sorted((lum(paper['--paper-bg']),lum(paper['--paper-accent'])))
assert (y+.05)/(x+.05)>=4.5
assert '.modal:has(.ui-narrative-marker)' in css and 'color-scheme:light' in css
assert markup.count('class="ui-toolbar-macros"')==1
assert 'grid-template-columns:minmax(max-content,1fr) max-content minmax(max-content,1fr)' in css
runtime=(ROOT/'src/gioco/runtime/174-livestockacquisitiond.jsfrag').read_text(encoding='utf-8')
assert "['event','report','origin'].includes(kind)" in runtime
assert "['cronaca','decisioni'].includes(f.type)" in runtime
runtime=(ROOT/'src/gioco/runtime/188-metricsengine.jsfrag').read_text(encoding='utf-8')
assert 'ui-management-marker ui-dev-marker' in runtime and 'data-dev-section' in runtime
print('PASS FIX-03 contrast and scoped markup guards')
