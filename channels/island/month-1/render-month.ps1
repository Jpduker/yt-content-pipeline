# Tiny Worlds, Big Secrets · The Keeper's Island · MONTH 1 · render one week on THIS Windows PC's GPU (GTX 1650).
# Double-click render-month.bat (every week in order) or render-week-N.bat (one week): Shorts (1080x1920), then the chapter (1920x1080).
# ONE render at a time (a lock refuses a second window). Log: month-1\render.log.
# Finished videos (final\*.mp4 newer than timeline.json) are skipped, so you can stop and re-run any time. -Force re-renders everything.
param([string]$Weeks = "1", [int]$Fps = 30, [int]$Workers = 2, [string]$SS = "1", [string]$Only = "", [switch]$Force, [switch]$NoWait)
$ErrorActionPreference = "Continue"   # node/ffmpeg write progress to stderr; "Stop" would abort on it
$Month = $PSScriptRoot
$Root = (Resolve-Path "$Month\..\..\..").Path
$Lib = "$Root\tools\lemo-opuscar"
$Log = "$Month\render.log"
function Say($m) { $l = "$(Get-Date -Format HH:mm) $m"; Write-Host $l; Add-Content -Path $Log -Value $l }

# 0. One render at a time (2026-11-26: week 1 and week 2 were started together; 4 workers on the 4 GB GTX 1650 ran out of
#    GPU memory, and the second window replaced the engine folder under the first). The lock holds the PID of the running render.
$Lock = "$Month\render.lock"
if (Test-Path $Lock) {
  $other = (Get-Content $Lock -ErrorAction SilentlyContinue | Select-Object -First 1) -as [int]
  if ($other -and (Get-Process -Id $other -ErrorAction SilentlyContinue)) {
    Write-Host "Another month-1 render is already running (process $other). Let it finish, or close its window first. Nothing was started."
    if (-not $NoWait) { Read-Host "Press Enter to close" }; exit 1 }
}
Set-Content -Path $Lock -Value $PID

# 1. Tools: Node 20+ and ffmpeg (installs them with winget if missing; then re-run this script in a NEW window)
$missing = $false
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Say "Node.js missing -> installing (winget)"; winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements; $missing = $true }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Say "ffmpeg missing -> installing (winget)"; winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements; $missing = $true }
if ($missing) { Say "Installed tools. CLOSE this window and double-click the .bat again."; Read-Host "Press Enter to close"; exit }

# 2. Headless Chrome for the renderer (once) + our engine into the library
Set-Location $Lib
if (-not (Test-Path "$Lib\node_modules\three")) { Say "npm install (once)"; npm install --no-audit --no-fund }
Say "checking headless Chrome for playwright-core (downloads once, ~100 MB)"
cmd /c "node node_modules/playwright-core/cli.js install chromium-headless-shell 2>&1"
$Eng = "$Lib\styles\island-engine"
if (Test-Path $Eng) { Remove-Item $Eng -Recurse -Force }
Copy-Item "$Root\channels\island\engine" $Eng -Recurse
New-Item -ItemType Directory -Force "$Eng\fonts" | Out-Null
Copy-Item "$Root\library\fonts\cinzel-cormorant\*.ttf" "$Eng\fonts\"
Copy-Item "$Root\channels\island\engine\fonts.css" "$Eng\fonts\fonts.css"

# 3. GPU: Direct3D 11 through ANGLE (the GTX 1650). If a render says "software rendering", try: $env:LEMO_ANGLE="d3d11on12" or "gl"
if (-not $env:LEMO_ANGLE) { $env:LEMO_ANGLE = "d3d11" }
Say "start month-1 weeks $Weeks · $Fps fps · workers $Workers · ss=$SS · ANGLE=$env:LEMO_ANGLE"

# 4. Each week: its Shorts (day order), then its chapter: picture -> mux with its mix -> final\<folder>.mp4
#    (out\mix.wav is already mastered in the cloud to -14 LUFS with a fixed gain; no loudnorm here, it would ride the music back up)
function RenderOne($Dir, $Name, $Size, $W) {
  $vid = "$Dir\out\video.mp4"
  if (Test-Path $vid) { Remove-Item $vid -Force | Out-Null }   # never mistake an old picture for a new one
  Get-ChildItem "$Dir\out" -Directory -Filter ".video_segs-*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue | Out-Null
  cmd /c "node core/render/video.mjs ""$Dir"" --fps $Fps --workers $W --size $Size --q ss=$SS --out ""$vid"" > ""$Dir\out\render.log"" 2>&1" | Out-Null
  return [bool](Test-Path $vid)
}
$stop = $false; $fails = 0
try {
  foreach ($Week in ("$Weeks" -split '[ ,]+' | Where-Object { $_ })) {
    $WeekDir = "$Month\week-$Week"; if (-not (Test-Path $WeekDir)) { Say "week $Week not in this package yet: skipped"; continue }
    foreach ($set in @(@{ Dir = "$WeekDir\shorts"; Size = "1080x1920" }, @{ Dir = "$WeekDir\long"; Size = "1920x1080" })) {
      if ($stop) { break }
      if (-not (Test-Path $set.Dir)) { continue }
      $Size = $set.Size
      $dirs = Get-ChildItem $set.Dir -Directory | Where-Object { Test-Path "$($_.FullName)\timeline.json" } | Sort-Object Name
      if ($Only) { $dirs = $dirs | Where-Object { $_.Name -like "*$Only*" } }
      foreach ($d in $dirs) {
        $Dir = $d.FullName; $Name = $d.Name; $final = "$Dir\final\$Name.mp4"
        if ((-not $Force) -and (Test-Path $final) -and ((Get-Item $final).LastWriteTime -gt (Get-Item "$Dir\timeline.json").LastWriteTime)) { Say "$Name skip (done)"; continue }
        New-Item -ItemType Directory -Force "$Dir\out", "$Dir\final" | Out-Null
        $t0 = Get-Date; Say "$Name picture $Size... (progress: $Dir\out\render.log)"
        $ok = [bool](RenderOne $Dir $Name $Size $Workers | Select-Object -Last 1)
        if (-not $ok) {   # a GPU hiccup usually clears: one automatic retry after a pause
          Copy-Item "$Dir\out\render.log" "$Dir\out\render-fail-1.log" -Force
          Say "$Name render failed once (see out\render-fail-1.log): retrying in 20 s with 1 worker (half the GPU memory)"; Start-Sleep -Seconds 20
          $ok = [bool](RenderOne $Dir $Name $Size 1 | Select-Object -Last 1) }
        if (-not $ok) {
          Say "$Name RENDER-FAIL twice (see out\render.log)"; $fails++
          if ($fails -ge 2) { Say "two videos failed in a row: stopping everything. Restart the PC, then double-click the .bat again (finished videos are skipped)."; $stop = $true; break }
          continue }
        cmd /c "ffmpeg -v error -y -i ""$Dir\out\video.mp4"" -i ""$Dir\out\mix.wav"" -ar 48000 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ""$final"" 2>> ""$Dir\out\render.log"""
        $mins = [math]::Round(((Get-Date) - $t0).TotalMinutes, 1)
        $fails = 0; if (Test-Path $final) { Say "$Name OK in $mins min -> final\$Name.mp4" } else { Say "$Name MUX-FAIL" }
      }
    }
    if ($stop) { break }
    Say "WEEK $Week DONE"
  }
} finally { Remove-Item $Lock -Force -ErrorAction SilentlyContinue }
if (-not $NoWait) { Read-Host "Finished. Press Enter to close" }
