# vendor/PixelifySans.ttf dosyasını js/data/font.js içine gömer (internetsiz ve tek dosyada çalışsın diye).
# Yazı tipi: Pixelify Sans, SIL Open Font License 1.1 (vendor/PixelifySans-OFL.txt).
# Kullanım:  powershell -ExecutionPolicy Bypass -File tools\make-font.ps1
$root = Split-Path $PSScriptRoot -Parent
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root 'vendor\PixelifySans.ttf')))
$js = @"
// Piksel yazı tipi: Pixelify Sans (SIL Open Font License 1.1, vendor/PixelifySans-OFL.txt).
// tools/make-font.ps1 ile üretilir, elle düzenleme. Yazı tipi gömülü: internet gerekmez.
// FONT_READY: yazı tipi yüklenince biten söz (Promise). BootScene bunu bekler, sonra ilk ekranı açar.
const FONT = '"Pixelify Sans", monospace';
const FONT_READY = (function () {
  try {
    const bin = atob('$b64');
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const ff = new FontFace('Pixelify Sans', buf.buffer, { weight: '400 700' });
    document.fonts.add(ff);
    return ff.load().catch(() => null);
  } catch (e) { return Promise.resolve(null); }
})();
"@
$utf8 = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $root 'js\data\font.js'), $js, $utf8)
Write-Output ("js/data/font.js yazıldı ({0} KB)" -f [int]($js.Length / 1024))
