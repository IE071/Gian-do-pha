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
$mc = New-MayChu $Cong
try {
  # Trang test tự gửi kết quả về /__ket-qua khi chạy xong, nên máy chậm cũng không bị đọc non.
  $dsThamSo = '--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=$tam\hoso", "http://localhost:$Cong/$Trang"
  Start-Process $td -ArgumentList $dsThamSo -RedirectStandardOutput "$tam\ra.txt" -RedirectStandardError "$tam\loi.txt" | Out-Null
  $han = (Get-Date).AddSeconds($GiayToiDa)
  $cho = $null
  $chu = $null
  while ($null -eq $chu -and (Get-Date) -lt $han) {
    if (-not $cho) { $cho = $mc.GetContextAsync() }
    if (-not $cho.AsyncWaitHandle.WaitOne(50)) { continue }
    $nc = $cho.Result
    $cho = $null
    if ($nc.Request.Url.AbsolutePath -eq '/__ket-qua') {
      $chu = (New-Object IO.StreamReader($nc.Request.InputStream, [Text.Encoding]::UTF8)).ReadToEnd()
      $nc.Response.Close()
    } else { Send-Tep $nc $goc }
  }
  if ($null -eq $chu) { Write-Host "Quá $GiayToiDa giây, test chưa xong."; exit 3 }
  Write-Host $chu
  if ($chu -match 'HỎNG: 0\b') { exit 0 } else { exit 1 }
} finally {
  $mc.Close()
  # Chỉ tắt các tiến trình trình duyệt dùng hồ sơ tạm của lần chạy này.
  Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe' OR Name = 'chrome.exe'" |
    Where-Object { $_.CommandLine -like "*$(Split-Path -Leaf $tam)*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  try { Remove-Item -LiteralPath $tam -Recurse -Force -ErrorAction Stop } catch { }
}
