@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo RAIN requires Node.js 18 or newer.
  pause
  exit /b 1
)
set "PORT=3186"
set "HOST=127.0.0.1"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $url='http://127.0.0.1:3186/'; function Ready { try { $r=Invoke-RestMethod ($url+'index.html') -TimeoutSec 2; return ($r -is [string]) -and $r.Contains('SEVEN FLOATING HALLS') -and !$r.Contains('assets/scent-room/') } catch { return $false } }; if (!(Ready)) { $server=Start-Process -FilePath (Get-Command node).Source -ArgumentList 'server.js' -WorkingDirectory $PWD.Path -WindowStyle Hidden -PassThru; for ($i=0; $i -lt 20; $i++) { if (Ready) { break }; if ($server.HasExited) { break }; Start-Sleep -Milliseconds 200 } }; if (!(Ready)) { throw 'RAIN could not start on port 3186.' }; Start-Process ($url+'#rainTime')"
if errorlevel 1 pause
