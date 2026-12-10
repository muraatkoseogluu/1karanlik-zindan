#!/usr/bin/env python3
"""Phaser (vendor/) ve tüm js dosyalarını index.html'deki sırayla birleştirip TEK bir dosya üretir: karanlik-zindan.html
Ayrıca yayin/ klasörünü (siteye yüklenecek: index.html + manifest + sw.js + simgeler) hazırlar.
Kullanım:  python3 build.py   (Windows'ta Python yoksa: build.ps1 aynı işi yapar)
Üretilen dosya çift tıklayarak açılabilir, internet gerekmez."""
import re, pathlib, shutil
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf8')
srcs = re.findall(r'<script src="((?:vendor|js)/[^"]+)"></script>', html)
js = '\n'.join(f'// ===== {s} =====\n' + (root / s).read_text(encoding='utf8') for s in srcs)
out = re.sub(r'<!--.*?-->\s*', '', html, flags=re.S)
out = re.sub(r'(<script src="(?:vendor|js)/[^"]+"></script>\s*)+', lambda m: '<script>\n' + js + '</script>\n', out, count=1)
(root / 'karanlik-zindan.html').write_text(out, encoding='utf8')
print(f'{len(srcs)} dosya birleştirildi -> karanlik-zindan.html ({len(out)//1024} KB)')

pub = root / 'yayin'
shutil.rmtree(pub, ignore_errors=True)
(pub / 'icons').mkdir(parents=True)
(pub / 'index.html').write_text(out, encoding='utf8')
for f in ('manifest.webmanifest', 'sw.js'): shutil.copy(root / f, pub / f)
for p in (root / 'icons').glob('*.png'): shutil.copy(p, pub / 'icons' / p.name)
print('yayin/ klasörü hazır (index.html, manifest, sw.js, simgeler)')
