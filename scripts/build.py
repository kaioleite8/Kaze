"""Reproducible unsigned Kaze package. Local configuration stays private."""
from pathlib import Path
import argparse, os, re, zipfile, xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'

def build(public=False, output=None):
    version = ET.fromstring((SRC / 'config.xml').read_bytes()).attrib['version']
    output = Path(output) if output else ROOT / 'dist' / f'Kaze-{version}{"" if public else "-local"}.wgt'
    files = {}
    for path in sorted(SRC.rglob('*')):
        if not path.is_file():
            continue
        name = path.relative_to(SRC).as_posix()
        if any(p.startswith('.') for p in Path(name).parts) or name.endswith('.example.js') or name == 'js/config.local.js':
            continue
        files[name] = path.read_bytes()
    local = SRC / 'js/config.local.js'
    files['js/config.local.js'] = local.read_bytes() if local.exists() and not public else b'window.LAUNCHER_LOCAL = {};\n'
    # Optional private assets preserve this TV's configuration without entering Git.
    overlay = ROOT / 'private' / 'runtime'
    if not public and overlay.exists():
        allowed = {'js/config.local.js', 'js/catalog-source.js', 'js/catalog-seed.js', 'js/personal-seed.js', 'js/poster-cache.js'}
        for path in sorted(overlay.rglob('*')):
            if path.is_file():
                name = path.relative_to(overlay).as_posix()
                if name not in allowed and not name.startswith('img/posters/'):
                    raise ValueError(f'Unexpected private overlay: {name}')
                files[name] = path.read_bytes()
    # A public archive must not pick up values from a private local configuration.
    if public:
        forbidden = []
        if local.exists():
            forbidden = re.findall(r'''["']([^"'\s]{16,})["']''', local.read_text())
        for name, data in files.items():
            if not name.endswith(('.js', '.html', '.xml', '.css', '.svg', '.json')):
                continue
            text = data.decode()
            if any(value in text for value in forbidden):
                raise ValueError(f'Private configuration value in {name}')
            if re.search(r'\bAIza[\w-]{25,}|\b(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+\b', text):
                raise ValueError(f'Private address or API key in {name}')
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix('.tmp')
    try:
        with temporary.open('wb') as stream:
            os.chmod(temporary, 0o600)
            with zipfile.ZipFile(stream, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
                for name, data in sorted(files.items()):
                    info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                    info.compress_type = zipfile.ZIP_DEFLATED
                    info.external_attr = 0o100644 << 16
                    archive.writestr(info, data)
        temporary.replace(output)
    finally:
        temporary.unlink(missing_ok=True)
    return output

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public', action='store_true')
    args = parser.parse_args()
    print(build(args.public))
