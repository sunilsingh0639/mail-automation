@echo off
setlocal
cd /d "%~dp0"
set "SERVER=root@200.234.45.234"
set "BASE=/var/www/careermailer"
set "ID="
for /f %%i in ('powershell -NoProfile -Command "[guid]::NewGuid().ToString('N')"') do set "ID=%%i"
if not defined ID goto failed
set "OUT=%TEMP%\careermailer-frontend-%ID%"
findstr /X /C:"VITE_API_BASE_URL=/api" .env.production >nul || goto failed
echo Building frontend...
call npm run build -- --outDir "%OUT%"
if errorlevel 1 goto failed
if not exist "%OUT%\index.html" goto failed
echo Uploading staging release...
ssh %SERVER% "mkdir %BASE%/frontend-stage-%ID%"
if errorlevel 1 goto failed
scp -r "%OUT%\*" %SERVER%:%BASE%/frontend-stage-%ID%/
if errorlevel 1 goto failed
echo Activating release...
ssh %SERVER% "flock -n %BASE%/.frontend-deploy.lock bash -c 'set -eu; base=/var/www/careermailer; stage=$base/frontend-stage-%ID%; live=$base/frontend; backup=$base/backups/frontend-%ID%; test -s $stage/index.html; test -d $live; test ! -e $backup; find $stage -type d -exec chmod 755 {} +; find $stage -type f -exec chmod 644 {} +;   if ! mv $live $backup; then exit 1; fi; if ! mv $stage $live; then mv $backup $live; exit 1; fi; ok=0; if true; then for i in $(seq 1 20); do if curl -fsS --resolve tatatech.tech:443:127.0.0.1 https://tatatech.tech/ -o /dev/null; then ok=1; break; fi; sleep 2; done; fi; if [ $ok = 0 ]; then mv $live $stage; mv $backup $live; exit 1; fi; echo Deployment-successful'"
if errorlevel 1 goto failed
echo Deployment successful: https://tatatech.tech
pause
exit /b 0
:failed
echo Deployment failed. Check logs and staging release before retrying.
pause
exit /b 1
