#!/bin/bash
# Reset SUT HW04: dừng 3 server cũ, seed lại DB, chạy backend + web + admin.
# database.js tự DROP + seed lại toàn bộ bảng khi backend khởi động (xóa lockout,
# user test, category rác; giỏ hàng nằm trong RAM nên cũng sạch).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SUT="$ROOT/eshop-sut"
LOG_DIR="$ROOT/logs"
mkdir -p "$LOG_DIR"

kill_port() {
  local port=$1 pids
  pids=$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$pids" ]; then
    kill $pids 2>/dev/null || true
    sleep 0.5
    pids=$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null || true)
    [ -n "$pids" ] && kill -9 $pids 2>/dev/null || true
  fi
}

for port in 3000 5173 5174; do
  kill_port "$port"
done

for app in backend frontend-web frontend-admin; do
  [ -d "$SUT/$app/node_modules" ] || (cd "$SUT/$app" && npm ci --silent)
done

cd "$SUT/backend"
setsid nohup node server.js > "$LOG_DIR/backend.log" 2>&1 &

cd "$SUT/frontend-web"
setsid nohup npx vite --host 127.0.0.1 --port 5173 --strictPort > "$LOG_DIR/web.log" 2>&1 &

cd "$SUT/frontend-admin"
setsid nohup npx vite --host 127.0.0.1 --port 5174 --strictPort > "$LOG_DIR/admin.log" 2>&1 &

# Chờ UI lên (backend check riêng bên dưới để chắc DB đã seed xong).
wait_url() {
  local url=$1 name=$2
  for _ in $(seq 60); do
    curl -sf "$url" >/dev/null 2>&1 && return 0
    sleep 0.5
  done
  echo "LỖI: $name không lên sau 30 giây, xem $LOG_DIR" >&2
  return 1
}

wait_url "http://127.0.0.1:5173/" "frontend-web" || exit 1
wait_url "http://127.0.0.1:5174/" "frontend-admin" || exit 1

# Seed xong khi /api/products trả đủ 5 sản phẩm seed.
for _ in $(seq 60); do
  if node -e 'fetch("http://127.0.0.1:3000/api/products").then(r=>r.json()).then(d=>process.exit(d.length>=5?0:1)).catch(()=>process.exit(1))'; then
    break
  fi
  sleep 0.5
done
node -e 'fetch("http://127.0.0.1:3000/api/products").then(r=>r.json()).then(d=>process.exit(d.length>=5?0:1)).catch(()=>process.exit(1))' \
  || { echo "LỖI: backend chưa seed xong, xem $LOG_DIR/backend.log" >&2; exit 1; }

echo "SUT reset xong: backend :3000, web :5173, admin :5174 (seed 3 category, 2 user, 5 product)."
