
# Fix encoding on the specific pages that still have corrupted emoji
$pages = @(
  "signin.html",
  "dashboard_v2.html",
  "audiobook.html",
  "flashcards.html",
  "flashcardupload.html",
  "mind-map.html"
)

$dir     = "d:\acadly 2.0\Acadly\Frontend"
$win1252 = [System.Text.Encoding]::GetEncoding(1252)
$utf8    = New-Object System.Text.UTF8Encoding($false)

foreach ($page in $pages) {
  $path  = Join-Path $dir $page
  $bytes = [System.IO.File]::ReadAllBytes($path)
  $text  = $utf8.GetString($bytes)

  # Detect U+00E2 (â) = sign of UTF-8 double-encoding
  $needsFix = $false
  foreach ($ch in $text.ToCharArray()) {
    $code = [int]$ch
    if ($code -eq 0x00E2 -or $code -eq 0x00F0 -or $code -eq 0x00C3) {
      $needsFix = $true
      break
    }
  }

  if ($needsFix) {
    $originalBytes = $win1252.GetBytes($text)
    [System.IO.File]::WriteAllBytes($path, $originalBytes)
    Write-Host "FIXED: $page"
  } else {
    Write-Host "OK:    $page (no corruption found)"
  }
}

Write-Host ""
Write-Host "Done."
