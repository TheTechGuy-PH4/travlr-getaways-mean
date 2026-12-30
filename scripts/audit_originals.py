"""Verify the complete main-branch coursework snapshot without installing it."""
from pathlib import Path
import hashlib
import json
import sys

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'docs/original-artifacts-manifest.json').read_text())
errors = []
for record in manifest['files']:
    path = root / record['preserved_path']
    if not path.is_file():
        errors.append(f"Missing: {record['preserved_path']}")
        continue
    data = path.read_bytes()
    if len(data) != record['bytes'] or hashlib.sha256(data).hexdigest() != record['sha256']:
        errors.append(f"Changed original: {record['path']}")
    if record['path'].startswith('public/images/'):
        active = root / record['path']
        if not active.is_file() or active.read_bytes() != data:
            errors.append(f"Changed reused image: {record['path']}")
expected = {item['preserved_path'] for item in manifest['files']}
actual = {str(p.relative_to(root)) for p in (root / 'archive/coursework').rglob('*') if p.is_file()}
if expected != actual:
    errors.append('Archive inventory differs from the manifest.')
if errors:
    print('\n'.join(errors), file=sys.stderr)
    raise SystemExit(1)
print(f"Verified {len(expected)} byte-identical original files and all reused images.")
print(f"Source commit: {manifest['source_commit']}")
