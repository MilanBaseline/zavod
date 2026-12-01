# Rebuilds the static sites in versions/v2 and versions/v3 from the current src,
# with the hero replaced by <donor-video-hero> (versions/<v>/video-hero.js).
# Files that only exist in a version (video-hero.js, hero clips, section-colors.*) are kept.
# Run from the repo root:  powershell -File scripts/build-video-hero-versions.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$out = Join-Path $root 'dist-video-hero'
if (Test-Path $out) { Remove-Item -Recurse -Force $out }

$env:VITE_VIDEO_HERO = '1'
try {
  npx tsc -b
  if ($LASTEXITCODE) { throw 'tsc failed' }
  npx vite build --outDir $out --emptyOutDir
  if ($LASTEXITCODE) { throw 'vite build failed' }
} finally {
  Remove-Item Env:VITE_VIDEO_HERO
}

$html = [IO.File]::ReadAllText((Join-Path $out 'index.html'))
# video-hero.js must define the custom element before the app renders
$html = $html -replace '(<script type="module")', "<script defer src=`"./video-hero.js`"></script>`n    `$1"

foreach ($v in 'v2', 'v3') {
  $dir = Join-Path $root "versions/$v"
  # drop the previous app bundle, keep every other file
  Get-ChildItem (Join-Path $dir 'assets') -Filter 'index-*' | Remove-Item -Force
  Get-ChildItem $out -Exclude 'index.html' | Copy-Item -Destination $dir -Recurse -Force
  $page = $html
  if ($v -eq 'v3') {
    $page = $page -replace '</head>', "  <link rel=`"stylesheet`" href=`"./section-colors.css`"><script defer src=`"./section-colors.js`"></script>`n  </head>"
  }
  [IO.File]::WriteAllText((Join-Path $dir 'index.html'), $page, (New-Object Text.UTF8Encoding $false))
  Write-Host "Updated versions/$v"
}

Remove-Item -Recurse -Force $out
