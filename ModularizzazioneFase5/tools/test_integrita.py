from build import compile_html
import hashlib
m,b=compile_html()
assert len(b)==m['bytes'] and hashlib.sha256(b).hexdigest()==m['official_sha256']
print('PASS baseline')
