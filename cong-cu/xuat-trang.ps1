# Chép đúng các file app cần vào một thư mục để đưa lên mạng (không kèm test, tài liệu, script).
param([string]$Ra = '_site')
[Console]::OutputEncoding = [Text.Encoding]::UTF8
. "$PSScriptRoot\phuc-vu.ps1"
$goc = Split-Path -Parent $PSScriptRoot
$dich = if ([IO.Path]::IsPathRooted($Ra)) { $Ra } else { Join-Path $goc $Ra }
if ((Test-Path -LiteralPath $dich) -and (Get-ChildItem -LiteralPath $dich -Force)) {
  Write-Host "Thư mục $dich đã có file, hãy xóa hoặc chọn thư mục khác."
  exit 1
}
$ds = @(Get-TepApp $goc) + 'sw.js'
foreach ($t in $ds) {
  $moi = Join-Path $dich $t
  New-Item -ItemType Directory -Path (Split-Path -Parent $moi) -Force | Out-Null
  Copy-Item -LiteralPath (Join-Path $goc $t) -Destination $moi
}
Write-Host "Đã chép $($ds.Count) file vào $dich"
