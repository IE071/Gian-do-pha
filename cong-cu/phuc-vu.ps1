# Phục vụ file tĩnh qua http://localhost. Dùng chung cho may-chu.ps1, chay-test.ps1, dong-goi.ps1.
$KieuTep = @{
  '.html' = 'text/html; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.svg' = 'image/svg+xml; charset=utf-8'
  '.png' = 'image/png'
}

function New-MayChu([int]$Cong) {
  $mc = New-Object System.Net.HttpListener
  $mc.Prefixes.Add("http://localhost:$Cong/")
  $mc.Start()
  return $mc
}

# Danh sách file app cần để chạy offline, đường dẫn tương đối dùng dấu /.
function Get-TepApp([string]$Goc) {
  $ds = New-Object System.Collections.Generic.List[string]
  foreach ($t in 'index.html', 'manifest.webmanifest') {
    if (Test-Path -LiteralPath (Join-Path $Goc $t)) { $ds.Add($t) }
  }
  foreach ($tm in 'css', 'icon', 'js') {
    $dd = Join-Path $Goc $tm
    if (Test-Path -LiteralPath $dd) {
      foreach ($f in Get-ChildItem -LiteralPath $dd -Recurse -File) {
        $ds.Add($f.FullName.Substring($Goc.Length + 1).Replace('\', '/'))
      }
    }
  }
  $mang = $ds.ToArray()
  [Array]::Sort($mang, [StringComparer]::Ordinal)
  return $mang
}

function Send-Tep($NguCanh, [string]$Goc) {
  $tl = $NguCanh.Response
  try {
    $tl.Headers['Cache-Control'] = 'no-cache'
    $duong = [Uri]::UnescapeDataString($NguCanh.Request.Url.AbsolutePath).TrimStart('/')
    if ($duong -eq '' -or $duong.EndsWith('/')) { $duong += 'index.html' }
    if ($duong -eq '__tep') {
      $byte = [Text.Encoding]::UTF8.GetBytes((ConvertTo-Json @(Get-TepApp $Goc)))
      $tl.ContentType = $KieuTep['.json']
    } else {
      $tep = [IO.Path]::GetFullPath([IO.Path]::Combine($Goc, $duong))
      $trongGoc = $tep.StartsWith($Goc + '\', [StringComparison]::OrdinalIgnoreCase)
      if ($duong.StartsWith('.') -or -not $trongGoc -or -not [IO.File]::Exists($tep)) {
        $tl.StatusCode = 404
        $byte = [Text.Encoding]::UTF8.GetBytes('404')
      } else {
        $byte = [IO.File]::ReadAllBytes($tep)
        $kieu = $KieuTep[[IO.Path]::GetExtension($tep).ToLowerInvariant()]
        if ($kieu) { $tl.ContentType = $kieu }
      }
    }
    $tl.ContentLength64 = $byte.Length
    if ($NguCanh.Request.HttpMethod -ne 'HEAD') { $tl.OutputStream.Write($byte, 0, $byte.Length) }
  } catch {
    # Trình duyệt ngắt kết nối giữa chừng thì bỏ qua.
  } finally {
    try { $tl.Close() } catch { }
  }
}
