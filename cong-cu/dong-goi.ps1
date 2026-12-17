# Ghi danh sách file và mã phiên bản vào sw.js. Chạy trước mỗi lần commit có đổi file của app.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
. "$PSScriptRoot\phuc-vu.ps1"
$goc = Split-Path -Parent $PSScriptRoot
$ds = @(Get-TepApp $goc)
$sha = [Security.Cryptography.SHA256]::Create()
$gop = New-Object IO.MemoryStream
foreach ($t in $ds) {
  $ten = [Text.Encoding]::UTF8.GetBytes($t)
  $nd = [IO.File]::ReadAllBytes((Join-Path $goc $t))
  $gop.Write($ten, 0, $ten.Length)
  $gop.Write($nd, 0, $nd.Length)
}
$ma = -join ($sha.ComputeHash($gop.ToArray())[0..4] | ForEach-Object { $_.ToString('x2') })
$dong = @("const PHIEN_BAN = '$ma';", 'const TEP = [', "  './',") + ($ds | ForEach-Object { "  './$_'," }) + @('];')
$tepSw = Join-Path $goc 'sw.js'
$cu = [IO.File]::ReadAllText($tepSw)
$moi = [Regex]::Replace($cu, '(?s)(/\* TEP-BAT-DAU \*/\n).*?(/\* TEP-KET-THUC \*/)', { param($m) $m.Groups[1].Value + ($dong -join "`n") + "`n" + $m.Groups[2].Value })
if ($moi -ne $cu) { [IO.File]::WriteAllText($tepSw, $moi, (New-Object Text.UTF8Encoding $false)) }
Write-Host "sw.js: $($ds.Count) file, phiên bản $ma"
