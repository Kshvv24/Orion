
$dir   = "d:\acadly 2.0\Acadly\Frontend"
$files = Get-ChildItem $dir -Filter "*.html"

# Encodings
$win1252 = [System.Text.Encoding]::GetEncoding(1252)
$utf8    = New-Object System.Text.UTF8Encoding($false)   # UTF-8 without BOM

$fixed = 0
$skipped = 0

foreach ($file in $files) {
  # Read raw bytes first
  $rawBytes = [System.IO.File]::ReadAllBytes($file.FullName)
  
  # Decode as UTF-8 to get the current string (which has mojibake for emoji files)
  $text = $utf8.GetString($rawBytes)
  
  # Detect mojibake: U+00F0 (ð) appears at start of corrupted 4-byte emoji sequences
  # Also U+00C3 appears in corrupted 2-byte UTF-8 sequences
  $needsFix = $false
  foreach ($ch in $text.ToCharArray()) {
    $code = [int]$ch
    if ($code -eq 0x00F0 -or $code -eq 0x00C3 -or $code -eq 0x00C2) {
      $needsFix = $true
      break
    }
  }
  
  if ($needsFix) {
    # Re-encode the mojibake string as Windows-1252 bytes → original UTF-8 bytes
    $originalBytes = $win1252.GetBytes($text)
    # Write those original bytes directly (they are valid UTF-8 with emoji)
    [System.IO.File]::WriteAllBytes($file.FullName, $originalBytes)
    Write-Host "FIXED: $($file.Name)"
    $fixed++
  } else {
    Write-Host "OK:    $($file.Name)"
    $skipped++
  }
}

Write-Host ""
Write-Host "Fixed: $fixed | Already OK: $skipped"
