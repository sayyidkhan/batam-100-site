#!/usr/bin/env python3
"""Dependency-free structural checks for the Batam 100 static site."""
from pathlib import Path
import re
import shutil
import subprocess
import sys

root = Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'style.css').read_text(encoding='utf-8')
js = (root / 'app.js').read_text(encoding='utf-8')
errors = []

for asset in ('style.css', 'app.js'):
    if not (root / asset).is_file():
        errors.append(f'Missing linked asset: {asset}')
if not re.search(r'<link[^>]+href=["\']style\.css["\']', html):
    errors.append('index.html does not link style.css')
if not re.search(r'<script[^>]+src=["\']app\.js["\']', html):
    errors.append('index.html does not link app.js')
for required in ('Day 01', 'Day 02', 'Day 03', 'Demo-only calculator. No payments, bank details, or accounts.'):
    if required not in html + js:
        errors.append(f'Missing protected content: {required}')
if 'localStorage' not in js or "'batam100'" not in js:
    errors.append('Expected local-only batam100 storage is not present')
if '@import' in css or re.search(r'https?://', css):
    errors.append('Stylesheet has a remote dependency')
if shutil.which('node'):
    result = subprocess.run(['node', '--check', str(root / 'app.js')], capture_output=True, text=True)
    if result.returncode:
        errors.append(f'JavaScript syntax error: {result.stderr.strip()}')
else:
    print('NOTE: Node unavailable; JavaScript syntax check skipped.')

if errors:
    print('Validation failed:')
    print(*[f'- {error}' for error in errors], sep='\n')
    sys.exit(1)
print('Validation passed: assets, protected content, local storage, offline CSS, and JavaScript syntax checked.')
