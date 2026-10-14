param (
    [string]$Message    = "",
    [switch]$Build,
    [switch]$SkipDoctor
)

$ESC = [char]27
function Write-Step { param($n, $text) Write-Host "${ESC}[36m[$n]${ESC}[0m $text" }
function Write-Ok   { param($text)     Write-Host "${ESC}[32m OK  $text${ESC}[0m" }
function Write-Fail { param($text)     Write-Host "${ESC}[31m FAIL $text${ESC}[0m"; exit 1 }
function Write-Info { param($text)     Write-Host "${ESC}[33m ->  $text${ESC}[0m" }

$ProjectDir = $PSScriptRoot
Set-Location $ProjectDir

$Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm"
if (-not $Message) { $Message = "OTA update - $Timestamp" }

Write-Host ""
Write-Host "${ESC}[35m========================================${ESC}[0m"
Write-Host "${ESC}[35m   Mubryx Customer App - Deploy${ESC}[0m"
Write-Host "${ESC}[35m========================================${ESC}[0m"
if ($Build) { $mode = "Full Build (git push + AAB + OTA)" } else { $mode = "OTA Update (git push + EAS update)" }
Write-Info "Mode    : $mode"
Write-Info "Message : $Message"
Write-Host ""

# STEP 1: expo-doctor
if (-not $SkipDoctor) {
    Write-Step "1/5" "Running expo-doctor..."
    npx expo-doctor
    if ($LASTEXITCODE -ne 0) { Write-Fail "expo-doctor failed. Fix issues before deploying." }
    Write-Ok "Health check passed."
} else {
    Write-Info "Skipping expo-doctor (-SkipDoctor flag set)."
}

# STEP 2: Ensure expo-updates
Write-Step "2/5" "Checking expo-updates..."
$pkgRaw = Get-Content "$ProjectDir\package.json" -Raw | ConvertFrom-Json
$hasPkg = $pkgRaw.dependencies."expo-updates"
if (-not $hasPkg) {
    Write-Info "Installing expo-updates..."
    npx expo install expo-updates
    if ($LASTEXITCODE -ne 0) { Write-Fail "Failed to install expo-updates." }
    Write-Ok "expo-updates installed."
} else {
    Write-Ok "expo-updates present: $hasPkg"
}

# STEP 3: Git add, commit, push
Write-Step "3/5" "Git status..."
$gitStatus = git status --short
if ($gitStatus) {
    Write-Info "Changes detected - committing..."
    git add -A
    git commit -m $Message
    if ($LASTEXITCODE -ne 0) { Write-Fail "git commit failed." }
    Write-Ok "Committed: $Message"
} else {
    Write-Ok "Nothing to commit - working tree clean."
}
Write-Info "Pushing to remote..."
git push
if ($LASTEXITCODE -ne 0) { Write-Fail "git push failed." }
Write-Ok "Pushed to remote."

# STEP 4: EAS OTA Update
Write-Step "4/5" "Publishing OTA update..."
Write-Info "Installed apps receive this on next launch."
eas update --channel production --message $Message --environment production
if ($LASTEXITCODE -ne 0) { Write-Fail "eas update failed." }
Write-Ok "OTA update published! Users get it on next app open."

# STEP 5: Full AAB Build (optional)
if ($Build) {
    Write-Step "5/5" "Triggering EAS production AAB build..."
    Write-Info "Build runs on Expo cloud. Track at: https://expo.dev/projects"
    eas build --platform android --profile production --non-interactive
    if ($LASTEXITCODE -ne 0) { Write-Fail "eas build failed." }
    Write-Ok "Build submitted! Check EAS dashboard for the AAB."
} else {
    Write-Info "OTA only. Run with -Build to also generate an AAB."
}

Write-Host ""
Write-Host "${ESC}[32m========================================${ESC}[0m"
Write-Host "${ESC}[32m   Deploy Complete!${ESC}[0m"
Write-Host "${ESC}[32m========================================${ESC}[0m"
Write-Host ""