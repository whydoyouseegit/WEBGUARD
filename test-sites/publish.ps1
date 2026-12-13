param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('low', 'high')]
  [string]$ProfileName,
  [switch]$Verify,
  [switch]$CheckOnly
)
$ErrorActionPreference = 'Stop'
$name = 'wbtest' + $ProfileName.ToLowerInvariant()
$site = Join-Path $PSScriptRoot $name
$cli = Join-Path $PSScriptRoot '../.work/vc-native/package/bin/vercel.exe'
if (-not (Test-Path -LiteralPath $cli)) { $cli = (Get-Command vercel -ErrorAction Stop).Source }
$targets = Join-Path $PSScriptRoot '.vercel/targets.json'
if (-not (Test-Path -LiteralPath $targets)) { throw 'Configure test-sites/.vercel/targets.json first. See test-sites/README.md.' }
$settings = Get-Content -LiteralPath $targets -Raw | ConvertFrom-Json
$team = $settings.team
if (-not $team -or -not $settings.orgId -or -not $settings.$name) { throw 'Incomplete deployment settings' }
$link = Join-Path $site '.vercel/project.json'
$proof = Join-Path $site 'public/.well-known/webguard.txt'
if (Test-Path -LiteralPath $proof) { throw 'Existing proof file found. Check it before publishing.' }
if (-not (Test-Path -LiteralPath $link)) {
  New-Item -ItemType Directory -Force -Path (Split-Path $link) | Out-Null
  @{projectId=$settings.$name; orgId=$settings.orgId; projectName=$name} |
    ConvertTo-Json | Set-Content -LiteralPath $link -Encoding ascii
}
$project = Get-Content -LiteralPath $link -Raw | ConvertFrom-Json
if ($project.projectId -ne $settings.$name -or $project.orgId -ne $settings.orgId) {
  throw 'Unexpected Vercel project'
}
function Publish-WebguardTestSite {
  & $cli deploy --cwd $site --prod --scope $team --yes | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Deployment failed for $name" }
}
if ($CheckOnly) {
  & $cli project inspect $name --scope $team --non-interactive
  if ($LASTEXITCODE -ne 0) { throw 'Project unavailable' }
  return
}
if (-not $Verify) {
  Publish-WebguardTestSite
  return
}
$token = (Read-Host "Paste the HTTPS file token from WEBGUARD for $name.daxynpao.com").Trim()
if ($token -cnotmatch '^webguard-verification=[a-f0-9]{64}$') { throw 'Invalid WEBGUARD token' }
New-Item -ItemType Directory -Force -Path (Split-Path $proof) | Out-Null
try {
  [IO.File]::WriteAllText($proof, $token, [Text.Encoding]::ASCII)
  Publish-WebguardTestSite
  $ready = $false
  # Production aliases can still serve the preceding deployment for several seconds.
  foreach ($attempt in 1..8) {
    Start-Sleep -Seconds 2
    try {
      $response = Invoke-WebRequest -UseBasicParsing -Uri "https://$name.daxynpao.com/.well-known/webguard.txt" -MaximumRedirection 0 -TimeoutSec 8
      if ($response.Content.Trim() -ceq $token) { $ready = $true; break }
    } catch {
      if ($attempt -eq 8) { throw }
    }
  }
  if (-not $ready) { throw 'Proof mismatch' }
  Read-Host 'Confirm in the same WEBGUARD browser session, then press Enter to remove the proof' | Out-Null
} finally {
  if (Test-Path -LiteralPath $proof) { Remove-Item -LiteralPath $proof }
  Publish-WebguardTestSite
}
