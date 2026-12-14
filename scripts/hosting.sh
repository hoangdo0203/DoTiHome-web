#!/usr/bin/env bash
# Chạy DoTiHome trên hosting dùng chung không có mục quản lý Node.js
# (LiteSpeed/Apache chuyển truy cập vào Node qua .htaccess).
#
#   bash scripts/hosting.sh start     bật website
#   bash scripts/hosting.sh stop      tắt website
#   bash scripts/hosting.sh restart   khởi động lại
#   bash scripts/hosting.sh status    xem website có đang chạy
#   bash scripts/hosting.sh ensure    bật lại nếu bị tắt (dùng cho Cron)
#   bash scripts/hosting.sh deploy    lấy code mới từ GitHub, build và khởi động lại
#
# Với PGlite (không đặt DATABASE_URL), chỉ một tiến trình được mở database:
# luôn tắt website trước khi chạy npm run db:setup.
set -u
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-38517}"
DATA_DIR="$APP_DIR/.data"
LOG="$DATA_DIR/server.log"
PIDFILE="$DATA_DIR/server.pid"
mkdir -p "$DATA_DIR"

export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1091
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" >/dev/null 2>&1
command -v node >/dev/null || { echo "Không tìm thấy Node.js. Cài bằng nvm trước."; exit 1; }

running() { curl -s -o /dev/null --max-time 10 "http://127.0.0.1:$PORT/robots.txt"; }

start() {
  if running; then echo "Website đang chạy ở cổng $PORT"; return 0; fi
  [ -f "$APP_DIR/.next/BUILD_ID" ] || { echo "Chưa build. Chạy: npm run build:webpack"; exit 1; }
  cd "$APP_DIR" || exit 1
  [ -f "$LOG" ] && [ "$(wc -c <"$LOG")" -gt 5000000 ] && mv "$LOG" "$LOG.1"
  RAYON_NUM_THREADS=2 UV_THREADPOOL_SIZE=4 VIPS_CONCURRENCY=2 NODE_ENV=production HOST=127.0.0.1 PORT="$PORT" nohup node server.js >>"$LOG" 2>&1 &
  echo $! >"$PIDFILE"
  for _ in $(seq 1 30); do
    sleep 1
    if running; then echo "Đã bật website ở cổng $PORT"; return 0; fi
  done
  echo "Website chưa lên sau 30 giây. Xem lỗi: tail -50 $LOG"; exit 1
}

stop() {
  if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    kill "$(cat "$PIDFILE")"; sleep 2
  fi
  rm -f "$PIDFILE"
  echo "Đã tắt website"
}

case "${1:-}" in
  start) start ;;
  stop) stop ;;
  restart) stop; start ;;
  status) if running; then echo "Đang chạy ở cổng $PORT"; else echo "Đang tắt"; fi ;;
  ensure) running || start >>"$LOG" 2>&1 ;;
  deploy)
    cd "$APP_DIR" || exit 1
    git checkout -- package-lock.json && git pull --ff-only && npm install --include=dev --no-audit --no-fund && npm run build:webpack && stop && npm run db:setup && start ;;
  *) sed -n 2,10p "$0" ;;
esac
