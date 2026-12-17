# Mở app trên máy tính: phục vụ thư mục app ở http://localhost:8123/
param([int]$Cong = 8123, [switch]$MoTrinhDuyet)
[Console]::OutputEncoding = [Text.Encoding]::UTF8
. "$PSScriptRoot\phuc-vu.ps1"
$goc = Split-Path -Parent $PSScriptRoot
$url = "http://localhost:$Cong/"
try { $mc = New-MayChu $Cong } catch {
  Write-Host "Cổng $Cong đang bận, có thể app đã mở ở cửa sổ khác. Mở trình duyệt vào $url"
  if ($MoTrinhDuyet) { Start-Process $url; Start-Sleep -Seconds 3 }
  exit 0
}
$Host.UI.RawUI.WindowTitle = 'Giản đồ pha'
Write-Host ''
Write-Host "  App đang chạy ở $url"
Write-Host '  Giữ cửa sổ này mở khi dùng app. Đóng cửa sổ là tắt.'
Write-Host ''
if ($MoTrinhDuyet) { Start-Process $url }
while ($mc.IsListening) {
  $cho = $mc.GetContextAsync()
  while (-not $cho.AsyncWaitHandle.WaitOne(300)) { }
  Send-Tep $cho.Result $goc
}
