from build import compile_html
import hashlib
m,b=compile_html()
assert len(b)==m.get('release_bytes',m['bytes']) and hashlib.sha256(b).hexdigest()==m.get('release_sha256',m['official_sha256'])
print('PASS release reproducibility')
