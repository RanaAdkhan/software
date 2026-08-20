@echo off
title Push Ahmad Workshop to GitHub and Deploy Live
echo ========================================================
echo   Ahmad Workshop - GitHub Push & Live Deploy
echo   احمد ورک شاپ (کہروڑپکا ضلع لودھراں) - لائیو گٹ ہب ڈپلائی
echo ========================================================
echo.
echo Remote Repository: https://github.com/RanaAdkhan/software.git
echo.
echo Pushing latest code to GitHub (main branch)...
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo  [SUCCESS] Code uploaded to GitHub successfully!
    echo ========================================================
    echo.
    echo  Ab Live Website chalane k liye:
    echo  1. Browser me open karein: https://github.com/RanaAdkhan/software/settings/pages
    echo  2. "Build and deployment" me "Deploy from a branch" select karein
    echo  3. Branch me "main" aur "/ (root)" select kr k SAVE pr click karein.
    echo.
    echo  Aapki Live Website ka link ye hoga:
    echo  👉 https://ranaadkhan.github.io/software/
    echo ========================================================
) else (
    echo.
    echo ========================================================
    echo  [NOTICE] Agar browser me login ka popup aye to GitHub sign in / authorize karein.
    echo ========================================================
)

echo.
pause
