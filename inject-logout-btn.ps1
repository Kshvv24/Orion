
# Inject logout button + auth.js into all pages that have acadly-theme.css nav
# The logout button is added AFTER the existing theme toggle button inside the nav

$dir  = "d:\acadly 2.0\Acadly\Frontend"
$utf8 = New-Object System.Text.UTF8Encoding($false)

# The logout button HTML to inject
$logoutBtn = @'
<button class="acadly-logout-btn" onclick="(function(){try{['acadly-access-token','acadly-refresh-token','acadly-user','acadly-authenticated','acadly-user-id'].forEach(function(k){localStorage.removeItem(k);});}catch(e){}window.location.href='Login.html';})()">&#x2192; Logout</button>
'@.Trim()

# Pages to update (all themed pages that have the acadly-nav)
$pages = @(
  "3d-lab.html","3d-upload.html","audiobook.html","blog-editor.html","blogs.html",
  "contact.html","library.html","mind-map.html","practicallab.html","practicelab.html",
  "roadmap.html","timetable.html","upload.html","video-upload.html"
)

$done = 0
foreach ($page in $pages) {
  $path = Join-Path $dir $page
  if (-not (Test-Path $path)) { Write-Host "MISSING: $page"; continue }

  $text = $utf8.GetString([System.IO.File]::ReadAllBytes($path))

  if ($text -match 'acadly-logout-btn') { Write-Host "ALREADY: $page"; continue }

  # Find the theme toggle button and append logout button after the </nav> closing
  # Strategy: inject just before </nav>
  if ($text -match '</nav>') {
    $text = $text -replace '(</nav>)', "  $logoutBtn`n`$1"
    [System.IO.File]::WriteAllBytes($path, $utf8.GetBytes($text))
    Write-Host "LOGOUT BTN: $page"
    $done++
  } else {
    Write-Host "NO NAV: $page"
  }
}

Write-Host ""
Write-Host "Done. Logout button injected into $done pages."
