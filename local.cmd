@echo off
set "PATH=%~dp0.tools\node_modules\node-win-x64\bin;%PATH%"
set "npm_config_cache=%~dp0.cache"
set "PLAYWRIGHT_BROWSERS_PATH=%~dp0.tools\browsers"
node "%~dp0.tools\node_modules\npm\bin\npm-cli.js" %*
