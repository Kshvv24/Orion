
# Protected pages that need auth-guard.js injected
$protectedPages = @(
  "acadly_learning_path.html",
  "acadly_legal_hub.html",
  "ai-assistant.html",
  "audiobook.html",
  "blog-editor.html",
  "blogs.html",
  "dashboard-live.html",
  "dashboard_v2.html",
  "flashcards.html",
  "flashcardupload.html",
  "library.html",
  "mind-map.html",
  "practicallab.html",
  "practicelab.html",
  "roadmap.html",
  "timetable.html",
  "upload.html",
  "video-upload.html",
  "videoplayer-live.html",
  "3d-lab.html",
  "3d-upload.html"
)

$dir  = "d:\acadly 2.0\Acadly\Frontend"
$utf8 = New-Object System.Text.UTF8Encoding($false)

# The guard tag to inject — placed as first script inside <head>
$guardTag = '<script src="js/auth-guard.js"></script>'

$injected = 0
$skipped  = 0

foreach ($page in $protectedPages) {
  $path = Join-Path $dir $page
  if (-not (Test-Path $path)) { Write-Host "MISSING: $page"; continue }

  $text = $utf8.GetString([System.IO.File]::ReadAllBytes($path))

  # Skip if already injected
  if ($text -match 'auth-guard\.js') {
    Write-Host "ALREADY: $page"
    $skipped++
    continue
  }

  # Insert guard right after the opening <head> tag (or before </head> as fallback)
  if ($text -match '(?i)<head[^>]*>') {
    $text = $text -replace '(?i)(<head[^>]*>)', "`$1`n  $guardTag"
  } elseif ($text -match '(?i)</head>') {
    $text = $text -replace '(?i)(</head>)', "  $guardTag`n`$1"
  } else {
    Write-Host "NO-HEAD: $page (skipped)"
    continue
  }

  [System.IO.File]::WriteAllBytes($path, $utf8.GetBytes($text))
  Write-Host "GUARDED: $page"
  $injected++
}

Write-Host ""
Write-Host "Done. Injected: $injected | Already done: $skipped"
