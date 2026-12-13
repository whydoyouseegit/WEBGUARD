$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$bin = '.work/node_modules/@embedded-postgres/windows-x64/native/bin'
if (!(Test-Path "$bin/pg_ctl.exe")) {
  npm install --prefix .work @embedded-postgres/windows-x64@17.12.0-beta.19 --no-audit --no-fund
}
if (!(Test-Path .work/data/PG_VERSION)) {
  if (Test-Path .env.local) { throw 'Existing .env.local. Use your existing DB or back up this file first.' }
  $pw = node -p "require('crypto').randomBytes(32).toString('hex')"
  $secret = node -p "require('crypto').randomBytes(32).toString('hex')"
  $pw | Set-Content -Encoding ascii .work/pg.pass
  try {
    & "$bin/initdb.exe" -D .work/data -U webguard -A scram-sha-256 --pwfile=.work/pg.pass -E UTF8 --locale=C
    if ($LASTEXITCODE) {throw 'initdb failed'}
    "DATABASE_URL=postgresql://webguard:$pw@127.0.0.1:55462/postgres`nSESSION_SECRET=$secret`nAPP_ORIGIN=http://127.0.0.1:3000`nLAB_MODE=loopback" | Set-Content -Encoding ascii .env.local
  } finally { Remove-Item -LiteralPath .work/pg.pass }
}
& "$bin/pg_ctl.exe" status -D .work/data
if ($LASTEXITCODE) { & "$bin/pg_ctl.exe" start -D .work/data -o "-h 127.0.0.1 -p 55462" -l .work/postgres.log }
