@echo off
setlocal
cd /d "%~dp0"

where php >nul 2>nul
if errorlevel 1 (
  echo.
  echo No se encontro PHP en el PATH de Windows.
  echo Instala PHP ^(php.net^) o arranca el sitio desde XAMPP / Laragon,
  echo y despues abre en el navegador:  http://127.0.0.1:8099/admin/
  echo.
  pause
  exit /b 1
)

echo Iniciando el sitio de Emblemas 3D en http://127.0.0.1:8099/
echo (cierra esa ventana para detener el servidor)
start "Emblemas 3D - servidor local" cmd /k "php -S 127.0.0.1:8099 -t ."
ping -n 3 127.0.0.1 >nul
start "" "http://127.0.0.1:8099/admin/"
endlocal
