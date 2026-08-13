#!/bin/bash
# Start the Briefly backend and frontend together.
# The frontend (port 5173) is the exposed preview port and proxies /api to the backend.

set -e

if [ ! -d backend/node_modules ]; then
  (cd backend && npm install)
fi
if [ ! -d frontend/node_modules ]; then
  (cd frontend && npm install)
fi

# Seed the database on first run if empty
if [ ! -f backend/data/db.json ]; then
  (cd backend && npm run seed)
fi

# Start backend in background
(cd backend && npm start) &
BACKEND_PID=$!

# Start frontend (exposed preview port)
(cd frontend && npm run dev) &
FRONTEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

wait
