# בונה את sample\demo.bin (אפליקציית הדוגמה של מריץ האפליקציות) עם ה-JDK וה-SDK שכבר מותקנים במחשב.
$ErrorActionPreference = 'Stop'
# aapt2 לא מסתדר עם נתיבים בעברית: מעתיקים לתיקייה תחת VODOS-build ועובדים עם נתיבים קצרים (8.3).
$fso = New-Object -ComObject Scripting.FileSystemObject
$local = $fso.GetFolder($env:LOCALAPPDATA).ShortPath
$tools = "$local\VODOS-build"
$staging = "$tools\apxdemo-src"
Remove-Item $staging -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $staging | Out-Null
Copy-Item "$PSScriptRoot\AndroidManifest.xml", "$PSScriptRoot\src", "$PSScriptRoot\res" $staging -Recurse
$root = $fso.GetFolder($staging).ShortPath
$jdk = "$tools\jdk-17.0.21+9\bin"
$bt = "$tools\sdk\bt\android-14"
$jar = "$tools\sdk\pf\android-34\android.jar"
$env:JAVA_HOME = "$tools\jdk-17.0.21+9"
$out = "$tools\apxdemo-out"
$keystore = "$tools\apxdemo.keystore"
$pass = 'apxdemo123'

Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$out\classes", "$out\dex", "$out\gen" | Out-Null

# אייקון: ריבוע מעוגל כחול עם משולש "הפעלה"
Add-Type -AssemblyName System.Drawing
$icon = "$root\res\drawable\icon.png"
$size = 192
$bmp = New-Object Drawing.Bitmap $size, $size
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([Drawing.Color]::Transparent)
$path = New-Object Drawing.Drawing2D.GraphicsPath
$r = 84
$path.AddArc(0, 0, $r, $r, 180, 90); $path.AddArc($size - $r, 0, $r, $r, 270, 90)
$path.AddArc($size - $r, $size - $r, $r, $r, 0, 90); $path.AddArc(0, $size - $r, $r, $r, 90, 90); $path.CloseFigure()
$g.FillPath((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(37, 99, 235))), $path)
$pts = [Drawing.Point[]]@((New-Object Drawing.Point 72, 52), (New-Object Drawing.Point 72, 140), (New-Object Drawing.Point 146, 96))
$g.FillPolygon([Drawing.Brushes]::White, $pts)
$bmp.Save($icon, [Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

& "$bt\aapt2.exe" compile --dir "$root\res" -o "$out\res.zip"
if ($LASTEXITCODE) { throw 'aapt2 compile' }
& "$bt\aapt2.exe" link -I $jar --manifest "$root\AndroidManifest.xml" --java "$out\gen" -o "$out\base.apk" "$out\res.zip"
if ($LASTEXITCODE) { throw 'aapt2 link' }

$sources = @(Get-ChildItem "$root\src", "$out\gen" -Recurse -Filter *.java | ForEach-Object { $_.FullName })
$ErrorActionPreference = 'Continue'
& "$jdk\javac.exe" -nowarn -encoding UTF-8 --release 8 -cp $jar -d "$out\classes" $sources 2>&1 | Where-Object { "$_" -notmatch 'warning|^Note:' }
$javacExit = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
if ($javacExit) { throw 'javac' }
$classes = Get-ChildItem "$out\classes" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& "$bt\d8.bat" --lib $jar --min-api 21 --output "$out\dex" $classes
if ($LASTEXITCODE) { throw 'd8' }

& "$jdk\jar.exe" uf "$out\base.apk" -C "$out\dex" classes.dex
if ($LASTEXITCODE) { throw 'jar' }
& "$bt\zipalign.exe" -f 4 "$out\base.apk" "$out\aligned.apk"
if ($LASTEXITCODE) { throw 'zipalign' }
if (-not (Test-Path $keystore)) {
  $ErrorActionPreference = 'Continue'
  & "$jdk\keytool.exe" -genkeypair -keystore $keystore -storepass $pass -keypass $pass -alias app -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=APX Demo' 2>&1 | Out-Null
  $ErrorActionPreference = 'Stop'
}
& "$bt\apksigner.bat" sign --ks $keystore --ks-pass "pass:$pass" --min-sdk-version 21 --out "$out\demo.apk" "$out\aligned.apk"
if ($LASTEXITCODE) { throw 'apksigner' }
# נשמר בסיומת bin כי נטפרי חוסם הורדה של קובצי apk
Copy-Item "$out\demo.apk" "$PSScriptRoot\demo.bin" -Force
(Get-Item "$PSScriptRoot\demo.bin").Length
