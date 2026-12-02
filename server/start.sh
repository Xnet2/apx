#!/bin/bash
adb start-server
( while true; do adb connect 127.0.0.1:5555 >/dev/null 2>&1; sleep 10; done ) &
node /opt/panel/server.js &
cd /opt/ws-scrcpy/dist && exec npm start
