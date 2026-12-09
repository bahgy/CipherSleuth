#!/usr/bin/env bash
set -e

export PORT="${PORT:-7860}"
export WEB_WORKERS="${WEB_WORKERS:-2}"

service redis-server start || redis-server --daemonize yes

if command -v pg_ctlcluster >/dev/null 2>&1; then
  pg_ctlcluster 17 main start 2>/dev/null || pg_ctlcluster 16 main start 2>/dev/null || service postgresql start || true
else
  service postgresql start || true
fi

python -m aperisolve.utils.init_db || true

rq worker default --url "${REDIS_URL:-redis://localhost:6379/0}" >/tmp/rq-worker.log 2>&1 &

exec gunicorn -w "${WEB_WORKERS}" -b "0.0.0.0:${PORT}" \
  --access-logfile - \
  --error-logfile - \
  --log-level info \
  --capture-output \
  aperisolve.utils.wsgi:application
