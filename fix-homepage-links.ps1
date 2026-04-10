
# Remove Login.html?next= wrapping from all Homepage links
# Replace href="Login.html?next=X"  →  href="X"
# Replace onclick="window.location.href='Login.html?next=X'" → onclick="window.location.href='X'"

$path = "d:\acadly 2.0\Acadly\Frontend\Homepage.html"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$text = $utf8.GetString([System.IO.File]::ReadAllBytes($path))

# Pattern 1: href="Login.html?next=somepage.html"
$text = $text -replace 'href="Login\.html\?next=([^"]+)"', 'href="$1"'

# Pattern 2: onclick="window.location.href='Login.html?next=somepage.html'"
$text = $text -replace "onclick=""window\.location\.href='Login\.html\?next=([^']+)'""", 'onclick="window.location.href=''$1''"'

# Pattern 3: href='Login.html?next=somepage.html' (single quotes)
$text = $text -replace "href='Login\.html\?next=([^']+)'", "href='`$1'"

[System.IO.File]::WriteAllBytes($path, $utf8.GetBytes($text))
Write-Host "Homepage.html links updated."

# Verify no Login.html?next= refs remain (except inside JS logic)
$remaining = [regex]::Matches($text, 'Login\.html\?next=').Count
Write-Host "Remaining 'Login.html?next=' refs: $remaining"
