@echo off
REM ---------------------------------------------------------------
REM  Personal Blog (full stack) - start backend and frontend together
REM  Opens two terminal windows: myblog-server (3001) + myblog-vue (5173)
REM ---------------------------------------------------------------
setlocal
set "ROOT=%~dp0"

if not exist "%ROOT%myblog-server\node_modules" (
  echo Installing backend dependencies, please wait...
  pushd "%ROOT%myblog-server"
  call npm install --registry=https://registry.npmjs.org
  popd
)

if not exist "%ROOT%myblog-vue\node_modules" (
  echo Installing frontend dependencies, please wait...
  pushd "%ROOT%myblog-vue"
  call npm install
  popd
)

echo Starting backend on http://127.0.0.1:3001 ...
start "myblog-server" /D "%ROOT%myblog-server" cmd /k "npm start"

echo Starting frontend on http://localhost:5173 ...
start "myblog-vue" /D "%ROOT%myblog-vue" cmd /k "npm run dev -- --open"

endlocal
