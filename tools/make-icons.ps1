# Uygulama simgelerini üretir (icons/ klasörü): oyundaki Kemik Kral sprite'ı (boot-enemies.js) büyütülerek çizilir.
# Kullanım:  powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'icons'
New-Item -ItemType Directory -Force $out | Out-Null

$N = 512; $S = 9.5                       # tuval boyu, sprite ölçeği (32x48 -> ~304x456)
$OX = ($N - 32 * $S) / 2; $OY = ($N - 46 * $S) / 2 + 6
$bmp = New-Object System.Drawing.Bitmap $N, $N
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
function PxC([int]$hex, [int]$a = 255) { [System.Drawing.Color]::FromArgb($a, ($hex -shr 16) -band 255, ($hex -shr 8) -band 255, $hex -band 255) }
function PxB($hex, $a = 255) { New-Object System.Drawing.SolidBrush (PxC $hex $a) }

# Arka plan: zindan zemini rengi + meşale ışığı
$g.Clear((PxC 0x0b0a10))
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddEllipse(-60, -40, $N + 120, $N + 80)
$pg = New-Object System.Drawing.Drawing2D.PathGradientBrush $path
$pg.CenterColor = (PxC 0x5a2a1c); $pg.SurroundColors = @((PxC 0x0b0a10))
$pg.CenterPoint = New-Object System.Drawing.PointF(256, 230)
$g.FillRectangle($pg, 0, 0, $N, $N)

# Sprite koordinatlarından (32x48) tuvale çizim yardımcıları
function PxR($hex, $x, $y, $w, $h) { $g.FillRectangle((PxB $hex), [float]($OX + $x * $S), [float]($OY + $y * $S), [float]($w * $S), [float]($h * $S)) }
function PxO($hex, $cx, $cy, $r, $a = 255) { $g.FillEllipse((PxB $hex $a), [float]($OX + ($cx - $r) * $S), [float]($OY + ($cy - $r) * $S), [float](2 * $r * $S), [float](2 * $r * $S)) }
function PxE($hex, $cx, $cy, $w, $h, $a) { $g.FillEllipse((PxB $hex $a), [float]($OX + ($cx - $w / 2) * $S), [float]($OY + ($cy - $h / 2) * $S), [float]($w * $S), [float]($h * $S)) }
function PxT($hex, $x1, $y1, $x2, $y2, $x3, $y3) {
  $p = @((New-Object System.Drawing.PointF([float]($OX + $x1 * $S), [float]($OY + $y1 * $S))),
         (New-Object System.Drawing.PointF([float]($OX + $x2 * $S), [float]($OY + $y2 * $S))),
         (New-Object System.Drawing.PointF([float]($OX + $x3 * $S), [float]($OY + $y3 * $S))))
  $g.FillPolygon((PxB $hex), $p)
}
function PxL($hex, $x1, $y1, $x2, $y2) { $pen = New-Object System.Drawing.Pen((PxC $hex), [float](2 * $S)); $g.DrawLine($pen, [float]($OX + $x1 * $S), [float]($OY + $y1 * $S), [float]($OX + $x2 * $S), [float]($OY + $y2 * $S)) }

# Kemik Kral (boot-enemies.js: skel(g, {cape, crown, pauldron, greatsword}))
$bone = 0xe6dfc4; $light = 0xf4eed8; $dark = 0xa59f88
PxE 0x000000 16 42 20 8 115
PxR 0x8a1c1c 8 15 16 25
PxR $bone 12 30 2 11; PxR $bone 18 30 2 11
PxO $light 13 35 1.8; PxO $light 19 35 1.8
PxR $dark 10 40 5 2; PxR $dark 17 40 5 2
PxR $dark 11 28 10 3
PxR 0x16151a 10 15 12 14
for ($i = 0; $i -lt 4; $i++) { PxL $light 16 (17 + $i * 3) 10 (19 + $i * 3); PxL $light 16 (17 + $i * 3) 22 (19 + $i * 3) }
PxR $bone 15 15 2 14
PxR $bone 6 17 2 12; PxR $bone 24 17 2 12
PxO $light 7 29.5 1.8; PxO $light 25 29.5 1.8
PxO $bone 7 16.5 2.2; PxO $bone 25 16.5 2.2
PxO 0x7a7f88 7 16 3.6; PxO 0x7a7f88 25 16 3.6
PxO $light 16 9.5 6.5
PxR $bone 12 13 8 4
PxR 0x111111 13 15 1 2; PxR 0x111111 15.5 15 1 2; PxR 0x111111 18 15 1 2
PxO 0x111111 13.5 9 2.2; PxO 0x111111 18.5 9 2.2; PxT 0x111111 16 11 15 13.5 17 13.5
PxO 0xff2222 13.5 9.5 2.4 70; PxO 0xff2222 18.5 9.5 2.4 70   # göz parıltısı
PxO 0xff2222 13.5 9.5 1.2; PxO 0xff2222 18.5 9.5 1.2
PxR 0xd4af37 11 3 10 3
PxT 0xd4af37 11 3 12 0 13.5 3; PxT 0xd4af37 14.5 3 16 0 17.5 3; PxT 0xd4af37 18.5 3 20 0 21 3
PxO 0xff3344 16 4.5 1
PxR 0xb8bec8 26 6 4 25; PxT 0xb8bec8 26 6 30 6 28 2
PxR 0xe6ebf2 27 7 1 22
PxR 0xd4af37 24 30 8 2
PxR 0x4a3320 26.5 32 3 5
$g.Dispose()

# Boyutlar: 512 ve 192 (manifest), 180 (iPhone ana ekranı)
foreach ($s in 512, 192, 180) {
  $name = if ($s -eq 180) { 'apple-touch-icon.png' } else { "icon-$s.png" }
  $r = New-Object System.Drawing.Bitmap $s, $s
  $rg = [System.Drawing.Graphics]::FromImage($r)
  $rg.InterpolationMode = 'HighQualityBicubic'; $rg.DrawImage($bmp, 0, 0, $s, $s); $rg.Dispose()
  $r.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png); $r.Dispose()
  Write-Output "icons/$name"
}
$bmp.Dispose()
