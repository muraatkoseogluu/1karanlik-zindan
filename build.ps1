# build.py'nin Windows (PowerShell) karşılığı: Python kurulu olmasa da çalışır.
# Phaser (vendor/) ve tüm js dosyalarını index.html'deki sırayla birleştirip karanlik-zindan.html üretir.
# Kullanım:  powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)   # BOM'suz UTF-8
$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'), $utf8)
$srcs = [regex]::Matches($html, '<script src="((?:vendor|js)/[^"]+)"></script>') | ForEach-Object { $_.Groups[1].Value }
$parts = foreach ($s in $srcs) { "// ===== $s =====`n" + [IO.File]::ReadAllText((Join-Path $root $s), $utf8) }
$js = $parts -join "`n"
$out = [regex]::Replace($html, '(?s)<!--.*?-->\s*', '')
$rx = New-Object regex '(<script src="(?:vendor|js)/[^"]+"></script>\s*)+'
# Değiştirme metni MatchEvaluator ile verilir: js içindeki $ işaretleri bozulmasın
$out = $rx.Replace($out, [Text.RegularExpressions.MatchEvaluator]{ param($m) "<script>`n" + $js + "</script>`n" }, 1)
[IO.File]::WriteAllText((Join-Path $root 'karanlik-zindan.html'), $out, $utf8)
Write-Output ("{0} dosya birleştirildi -> karanlik-zindan.html ({1} KB)" -f $srcs.Count, [int]($out.Length / 1024))

# yayin/ : GitHub Pages'e (veya başka bir siteye) olduğu gibi yüklenecek klasör
$pub = Join-Path $root 'yayin'
if (Test-Path $pub) { Remove-Item -Recurse -Force $pub }
New-Item -ItemType Directory -Force (Join-Path $pub 'icons') | Out-Null
[IO.File]::WriteAllText((Join-Path $pub 'index.html'), $out, $utf8)
foreach ($f in 'manifest.webmanifest', 'sw.js') { Copy-Item (Join-Path $root $f) $pub }
Copy-Item (Join-Path $root 'icons\*.png') (Join-Path $pub 'icons')
Write-Output "yayin/ klasörü hazır (index.html, manifest, sw.js, simgeler)"
