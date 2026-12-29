"""Verify a complete v2 release locally. This script never uploads or signs anything."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[1]
output = root / 'release'
assets = (
    'SnowRush.html',
    'SnowRush-Android.apk',
    'SnowRush-Phone.exe',
    'SnowRush-Play.zip',
    'SnowRush-Web.zip',
    'SnowRush-Source.zip',
    'SnowRush.blend',
    'SnowRush-IcePass.webm',
    'SnowRush-Trailer-v2.mp4',
    'SnowRush-Trailer-v2-Source.zip',
    'HANDOFF.md',
    'CHANGELOG.md',
    'CREDITS.md',
    'LICENSES.txt',
)

def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()

def check(path):
    if path.is_symlink() or not path.is_file() or path.stat().st_size < 1:
        raise ValueError('Missing, empty or linked asset ' + path.name)
    if path.suffix not in ('.zip', '.apk'):
        return
    with zipfile.ZipFile(path) as archive:
        if archive.testzip():
            raise ValueError('Broken archive ' + path.name)
        for item in archive.namelist():
            name = item.lower().replace('\\', '/')
            parts = name.split('/')
            bad = {'..', 'private', 'checks', 'build', '.git', 'node_modules', '__pycache__'}
            if (name.startswith('/') or bad.intersection(parts) or any(n.startswith('.env') for n in parts)
                    or name.endswith(('.jks', '.p12', '.pem', '.key', '.glb', '.fbx', '.sealed', '.dat', '.keystore'))):
                raise ValueError('Unexpected file in ' + path.name + ' > ' + item)
        if path.name in ('SnowRush-Source.zip', 'SnowRush-Play.zip'):
            if archive.read('HANDOFF.md') != (root / 'HANDOFF.md').read_bytes():
                raise ValueError('Stale handoff in ' + path.name)
        if path.name == 'SnowRush-Play.zip':
            for key in ['SnowRush.html', 'SnowRush-Android.apk', 'SnowRush-Phone.exe']:
                if archive.read(key) != (output / key).read_bytes():
                    raise ValueError('Stale play bundle ' + key)

if __name__ == '__main__':
    sums = {}
    for name in assets:
        file = output / name
        check(file)
        if (root / name).is_file() and digest(root / name) != digest(file):
            raise ValueError('Update release copy of ' + name)
        sums[name] = digest(file)
    if sums['SnowRush.blend'] != digest(root / 'art/SnowRush.blend'):
        raise ValueError('Stale Blender project')
    listing = output / 'SHA256SUMS.txt'
    listing.write_bytes(''.join(f'{value}  {name}\n' for name, value in sorted(sums.items())).encode())
    sums[listing.name] = digest(listing)
    (root / 'build').mkdir(exist_ok=True)
    (root / 'build/release-allowlist.json').write_text(json.dumps(sums, indent=2), encoding='utf8')
    print('Verified', len(sums), 'attachments including the checksum file')
