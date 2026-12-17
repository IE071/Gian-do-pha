# Chạy toàn bộ test trong Edge (hoặc Chrome) ẩn, in kết quả gọn. Mã thoát 0 là đạt hết.
param([int]$Cong = 8199, [int]$GiayToiDa = 90, [string]$Trang = 'test/index.html')
[Console]::OutputEncoding = [Text.Encoding]::UTF8
. "$PSScriptRoot\phuc-vu.ps1"
$goc = Split-Path -Parent $PSScriptRoot
$td = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $td) { Write-Host 'Không tìm thấy Edge hoặc Chrome để chạy test.'; exit 2 }

$tam = Join-Path ([IO.Path]::GetTempPath()) ("giando-test-" + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $tam | Out-Null
$ra = Join-Path $tam 'ra.txt'
$mc = New-MayChu $Cong
try {
  $dsThamSo = '--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=$tam\hoso",
    '--virtual-time-budget=60000', '--dump-dom', "http://localhost:$Cong/$Trang"
  $tt = Start-Process $td -ArgumentList $dsThamSo -RedirectStandardOutput $ra -RedirectStandardError "$tam\loi.txt" -PassThru
  $han = (Get-Date).AddSeconds($GiayToiDa)
  $cho = $null
  while (-not $tt.HasExited -and (Get-Date) -lt $han) {
    if (-not $cho) { $cho = $mc.GetContextAsync() }
    if ($cho.AsyncWaitHandle.WaitOne(50)) { Send-Tep $cho.Result $goc; $cho = $null }
  }
  if (-not $tt.HasExited) { Stop-Process -Id $tt.Id -Force; Write-Host "Quá $GiayToiDa giây, test chưa xong."; exit 3 }
  Start-Sleep -Milliseconds 100
  $dom = [IO.File]::ReadAllText($ra, [Text.Encoding]::UTF8)
  $m = [Regex]::Match($dom, '(?s)<pre id="ket-qua"[^>]*>(.*?)</pre>')
  if (-not $m.Success) { Write-Host 'Trang test không trả kết quả.'; Write-Host $dom; exit 4 }
  $chu = [Net.WebUtility]::HtmlDecode($m.Groups[1].Value)
  Write-Host $chu
  if ($chu -match 'HỎNG: 0\b') { exit 0 } else { exit 1 }
} finally {
  $mc.Close()
  try { Remove-Item -LiteralPath $tam -Recurse -Force -ErrorAction Stop } catch { }
}
