@echo off
chcp 65001 >nul
echo Lexical Analyzer baslatiliyor...
echo.
echo Tarayicinizda su adresi acin:
echo http://localhost:8000
echo.
echo Sunucuyu durdurmak icin Ctrl+C basin
echo.
python -m http.server 8000

