@echo off
title Push to GitHub and Deploy Live
echo ========================================================
echo   Push Gate and Mesh Software to GitHub Pages
echo ========================================================
echo.
set /p REPO_URL="Enter your GitHub Repository URL (e.g. https://github.com/YourUsername/dar-ul-taqwa-pos.git): "
if "%REPO_URL%"=="" (
    echo No URL entered. Exiting.
    pause
    exit
)

echo.
echo Adding remote origin...
git remote remove origin 2>nul
git remote add origin %REPO_URL%

echo.
echo Pushing code to GitHub main branch...
git push -u origin main

echo.
echo ========================================================
echo  Code uploaded to GitHub successfully!
echo.
echo  To make it live on internet (GitHub Pages):
echo  1. Go to your GitHub repository in browser
echo  2. Click on "Settings" -> "Pages" (on left menu)
echo  3. Under "Build and deployment" -> Source: select "Deploy from a branch"
echo  4. Branch: select "main" and folder "/ (root)", then click Save
echo  5. In 1-2 minutes, your website will be live worldwide!
echo ========================================================
echo.
pause
