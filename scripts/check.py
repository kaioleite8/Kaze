"""Validate syntax, assets, migration identity and credential-free reproducible builds."""
import hashlib, re, subprocess, tempfile, zipfile
from pathlib import Path
from build import ROOT, SRC, build
import xml.etree.ElementTree as ET

for path in sorted((SRC / 'js').glob('*.js')):
    subprocess.run(['node', '--check', str(path)], check=True, capture_output=True)
html = (SRC / 'index.html').read_text()
for name in re.findall(r'(?:src|href)="([^"]+)"', html):
    if name.startswith(('http:', 'https:', 'data:', '#')) or name == 'js/config.local.js':
        continue
    assert (SRC / name).is_file(), f'Missing asset: {name}'
widget = ET.fromstring((SRC / 'config.xml').read_bytes())
assert widget.find('{http://www.w3.org/ns/widgets}name').text == 'Kaze'
assert widget.find('{http://tizen.org/ns/widgets}application').attrib['id'] == 'SettleTv01.Settle'
with tempfile.TemporaryDirectory() as directory:
    first = build(True, Path(directory) / 'one.wgt')
    second = build(True, Path(directory) / 'two.wgt')
    assert hashlib.sha256(first.read_bytes()).digest() == hashlib.sha256(second.read_bytes()).digest()
    with zipfile.ZipFile(first) as archive:
        assert archive.read('js/config.local.js') == b'window.LAUNCHER_LOCAL = {};\n'
        assert not any('selftest' in name or 'signature' in name for name in archive.namelist())
        assert archive.read('js/personal-seed.js').find(b'SPOTIFY_SEED') == -1
        assert archive.read('js/catalog-source.js') == (SRC / 'js/catalog-source.js').read_bytes()
        assert not any(name.startswith('img/posters/') for name in archive.namelist())
    overlay = ROOT / 'private/runtime/js/config.local.js'
    if overlay.exists():
        private = build(False, Path(directory) / 'private.wgt')
        with zipfile.ZipFile(private) as archive:
            assert archive.read('js/config.local.js') == overlay.read_bytes()
for test in sorted((ROOT / 'tests').glob('*.cjs')):
    subprocess.run(['node', str(test)], check=True)
print('PASS: syntax, assets, identity, public package and reproducibility.')
