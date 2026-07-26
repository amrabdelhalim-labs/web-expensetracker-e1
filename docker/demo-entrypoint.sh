#!/usr/bin/env bash
set -euo pipefail

# This fixed fallback is intentionally limited to the empty, disposable demo.
# Production deployments must always provide their own strong JWT_SECRET.
export JWT_SECRET="${JWT_SECRET:-offline-demo-only-not-for-production-use}"

mongo_pid=""
app_pid=""

shutdown() {
  trap - TERM INT EXIT

  if [[ -n "${app_pid}" ]] && kill -0 "${app_pid}" 2>/dev/null; then
    kill -TERM "${app_pid}"
  fi

  if [[ -n "${mongo_pid}" ]] && kill -0 "${mongo_pid}" 2>/dev/null; then
    kill -TERM "${mongo_pid}"
  fi

  wait "${app_pid}" "${mongo_pid}" 2>/dev/null || true
}

trap shutdown TERM INT EXIT

gosu mongodb mongod \
  --bind_ip 127.0.0.1 \
  --dbpath /data/db \
  --port 27017 \
  --quiet &
mongo_pid=$!

for attempt in {1..60}; do
  if mongosh --quiet --host 127.0.0.1 --port 27017 \
    --eval "quit(db.adminCommand('ping').ok ? 0 : 1)" >/dev/null 2>&1; then
    break
  fi

  if ! kill -0 "${mongo_pid}" 2>/dev/null; then
    echo "MongoDB stopped before becoming ready." >&2
    exit 1
  fi

  if [[ "${attempt}" -eq 60 ]]; then
    echo "MongoDB did not become ready within 60 seconds." >&2
    exit 1
  fi

  sleep 1
done

gosu mongodb npm start -- --hostname 0.0.0.0 --port "${PORT}" &
app_pid=$!

set +e
wait -n "${mongo_pid}" "${app_pid}"
status=$?
set -e

echo "A demo service exited with status ${status}; shutting down." >&2
exit "${status}"
