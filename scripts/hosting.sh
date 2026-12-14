#!/usr/bin/env bash
# Chạy DoTiHome trên hosting dùng chung không có mục quản lý Node.js
# (LiteSpeed/Apache chuyển truy cập vào Node qua .htaccess).
#
#   bash scripts/hosting.sh start     bật website
#   bash scripts/hosting.sh stop      tắt hẳn website (mọi tiến trình)
#   bash scripts/hosting.sh restart   khởi động lại
#   bash scripts/hosting.sh status    xem website có đang chạy
#   bash scripts/hosting.sh ensure    bật lại nếu bị tắt (dùng cho Cron)
#   bash scripts/hosting.sh deploy    lấy code mới từ GitHub, build và khởi động lại
#   bash scripts/hosting.sh setup-db  tắt website, cập nhật database / mật khẩu admin, bật lại
#   bash scripts/hosting.sh backup    sao lưu database vào .data/backups (giữ 7 bản)
#
# Với PGlite (không đặt DATABASE_URL), chỉ một tiến trình được mở database:
# phải tắt hẳn website trước khi chạy npm run db:setup. Lệnh deploy và setup-db tự làm việc này
# và tạm khóa Cron (ensure) để Cron không bật website giữa chừng.
set -u
APP_DIR="$(cd "$(dirname "$0")/.." && pwd -P)"
PORT="${PORT:-38517}"
DATA_DIR="$APP_DIR/.data"
LOG="$DATA_DIR/server.log"
PIDFILE="$DATA_DIR/server.pid"
LOCK="$DATA_DIR/deploy.lock"
mkdir -p "$DATA_DIR"

export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1091
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" >/dev/null 2>&1
command -v node >/dev/null || { echo "Không tìm thấy Node.js. Cài bằng nvm trước."; exit 1; }

running() { curl -s -o /dev/null --max-time 10 "http://127.0.0.1:$PORT/robots.txt"; }

# Mọi tiến trình website của thư mục này: lệnh có "server.js" (hoặc tên "next-server" mà Next đặt)
# và đang chạy trong APP_DIR. Kiểm tra thư mục để không đụng tới chương trình Node khác của tài khoản.
server_pids() {
  local pid found=1
  for pid in $(pgrep -u "$(id -u)" -f "server\.js|next-server"); do
    if [ "$(readlink "/proc/$pid/cwd" 2>/dev/null)" = "$APP_DIR" ]; then
      echo "$pid"
      found=0
    fi
  done
  return $found
}

start() {
  if running; then echo "Website đang chạy ở cổng $PORT"; return 0; fi
  if server_pids >/dev/null; then
    echo "Có tiến trình website đang khởi động hoặc bị treo. Chạy: bash scripts/hosting.sh restart"
    return 1
  fi
  [ -f "$APP_DIR/.next/BUILD_ID" ] || { echo "Chưa build. Chạy: npm run build:webpack"; return 1; }
  cd "$APP_DIR" || return 1
  [ -f "$LOG" ] && [ "$(wc -c <"$LOG")" -gt 5000000 ] && mv "$LOG" "$LOG.1"
  RAYON_NUM_THREADS=2 UV_THREADPOOL_SIZE=4 VIPS_CONCURRENCY=2 NODE_ENV=production HOST=127.0.0.1 PORT="$PORT" \
    nohup node "$APP_DIR/server.js" >>"$LOG" 2>&1 &
  echo $! >"$PIDFILE"
  for _ in $(seq 1 60); do
    sleep 1
    if running; then echo "Đã bật website ở cổng $PORT"; return 0; fi
  done
  echo "Website chưa lên sau 60 giây. Xem lỗi: tail -50 $LOG"
  return 1
}

# Tắt hẳn mọi tiến trình website và chờ chúng thoát, để database được nhả ra.
stop() {
  local pids
  pids=$(server_pids)
  if [ -n "$pids" ]; then
    # shellcheck disable=SC2086
    kill $pids 2>/dev/null
    for _ in $(seq 1 20); do
      server_pids >/dev/null || break
      sleep 1
    done
    pids=$(server_pids)
    # shellcheck disable=SC2086
    [ -n "$pids" ] && kill -9 $pids 2>/dev/null && sleep 1
  fi
  rm -f "$PIDFILE"
  echo "Đã tắt website"
}

# Sao lưu database khi website đã tắt (bản chép lúc tắt là bản an toàn); giữ 7 bản gần nhất.
backup() {
  [ -d "$DATA_DIR/pglite" ] || return 0
  server_pids >/dev/null && { echo "Website còn chạy, không sao lưu được"; return 1; }
  mkdir -p "$DATA_DIR/backups"
  local dest
  dest="$DATA_DIR/backups/pglite-$(date +%Y%m%d-%H%M%S)"
  cp -a "$DATA_DIR/pglite" "$dest" && echo "Đã sao lưu database vào $dest"
  # shellcheck disable=SC2012
  ls -1d "$DATA_DIR"/backups/pglite-* 2>/dev/null | sort | head -n -7 | xargs -r rm -rf
}

lock() {
  touch "$LOCK"
  trap 'rm -f "$LOCK"' EXIT
}

case "${1:-}" in
  start) start ;;
  stop) stop ;;
  restart) stop; start ;;
  status) if running; then echo "Đang chạy ở cổng $PORT"; else echo "Đang tắt"; fi ;;
  ensure)
    # Đang deploy thì không tự bật; khóa cũ hơn 60 phút coi như bị bỏ lại và bỏ qua.
    if [ -f "$LOCK" ] && [ -n "$(find "$LOCK" -mmin -60 2>/dev/null)" ]; then exit 0; fi
    running || start >>"$LOG" 2>&1
    ;;
  deploy)
    cd "$APP_DIR" || exit 1
    lock
    git checkout -- package-lock.json &&
      git pull --ff-only &&
      npm install --include=dev --no-audit --no-fund &&
      npm run build:webpack || exit 1
    stop
    backup
    if ! npm run db:setup; then
      echo "Cập nhật database bị lỗi. Bật lại website với dữ liệu hiện có…"
      start
      exit 1
    fi
    start
    ;;
  setup-db)
    cd "$APP_DIR" || exit 1
    lock
    stop
    backup
    npm run db:setup
    start
    ;;
  backup)
    # Tắt website khoảng vài giây để chép database, rồi bật lại.
    cd "$APP_DIR" || exit 1
    lock
    stop
    backup
    start
    ;;
  *) sed -n 2,16p "$0" ;;
esac
