#!/bin/sh
# Restart the production server on a fixed port, killing whatever holds it.
PORT="${1:-3111}"
if command -v taskkill >/dev/null 2>&1; then
  PID=$(netstat -ano 2>/dev/null | grep ":$PORT .*LISTENING" | head -1 | awk '{print $NF}')
  [ -n "$PID" ] && taskkill //PID "$PID" //F >/dev/null 2>&1 && sleep 1
elif command -v lsof >/dev/null 2>&1; then
  PID=$(lsof -ti "tcp:$PORT" -sTCP:LISTEN 2>/dev/null)
  [ -n "$PID" ] && kill $PID && sleep 1
elif command -v fuser >/dev/null 2>&1; then
  fuser -k "$PORT/tcp" >/dev/null 2>&1 && sleep 1
fi
rm -f /tmp/next.log
(npx next start -p "$PORT" > /tmp/next.log 2>&1 &)
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:$PORT/" 2>/dev/null)
  [ "$code" = "200" ] && echo "server up on $PORT after ${i}s" && exit 0
  sleep 1
done
echo "server failed to start"; tail -20 /tmp/next.log; exit 1
