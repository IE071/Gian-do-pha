# Vẽ các icon PNG từ cùng hình với icon/icon.svg. Chỉ chạy lại khi đổi hình.
Add-Type -AssemblyName System.Drawing
$goc = Join-Path (Split-Path -Parent $PSScriptRoot) 'icon'

# Cùng tọa độ với icon.svg (khung 512)
$manh = @(
  @('#8fc0f7', @(76, 408, 205, 408, 205, 333, 141, 296)),
  @('#f47230', @(436, 408, 205, 408, 205, 333)),
  @('#00b894', @(256, 96, 141, 296, 205, 333)),
  @('#ffe3a3', @(205, 333, 436, 408, 256, 96))
)

# $boGoc: bo góc trong suốt; $thu: thu hình lại để vừa vùng an toàn của icon maskable
function New-Icon([string]$ten, [int]$co, [bool]$boGoc, [double]$thu) {
  $anh = New-Object Drawing.Bitmap $co, $co
  $g = [Drawing.Graphics]::FromImage($anh)
  $g.SmoothingMode = 'AntiAlias'
  $g.PixelOffsetMode = 'HighQuality'
  $g.ScaleTransform($co / 512, $co / 512)
  $nen = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml('#0d5c63'))
  if ($boGoc) {
    $p = New-Object Drawing.Drawing2D.GraphicsPath
    $p.AddArc(0, 0, 224, 224, 180, 90); $p.AddArc(288, 0, 224, 224, 270, 90)
    $p.AddArc(288, 288, 224, 224, 0, 90); $p.AddArc(0, 288, 224, 224, 90, 90)
    $p.CloseFigure()
    $g.FillPath($nen, $p)
  } else { $g.FillRectangle($nen, 0, 0, 512, 512) }
  $g.TranslateTransform(256, 256); $g.ScaleTransform($thu, $thu); $g.TranslateTransform(-256, -256)
  $but = New-Object Drawing.Pen ([Drawing.Color]::White), 12
  $but.LineJoin = 'Round'
  foreach ($m in $manh) {
    $d = New-Object 'Drawing.PointF[]' ($m[1].Count / 2)
    for ($i = 0; $i -lt $d.Length; $i++) { $d[$i] = New-Object Drawing.PointF $m[1][2 * $i], $m[1][2 * $i + 1] }
    $g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml($m[0]))), $d)
    $g.DrawPolygon($but, $d)
  }
  $g.Dispose()
  $anh.Save((Join-Path $goc $ten), [Drawing.Imaging.ImageFormat]::Png)
  $anh.Dispose()
}

New-Icon 'icon-192.png' 192 $true 1
New-Icon 'icon-512.png' 512 $true 1
New-Icon 'icon-maskable-512.png' 512 $false 0.78
New-Icon 'apple-touch-icon.png' 180 $false 0.92
Get-ChildItem $goc | ForEach-Object { "$($_.Name) $($_.Length)" }
