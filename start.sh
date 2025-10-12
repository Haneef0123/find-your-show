#!/bin/bash

# Time-Fit TV Production Startup Orchestrator
# This script ensures the backend is ready before starting the frontend

set -e  # Exit on error

# Trap to clean up child processes on exit
cleanup() {
  echo "🛑 Shutting down services..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
  exit
}
trap cleanup SIGINT SIGTERM EXIT

echo "🚀 Starting Time-Fit TV deployment..."

# Start the FastAPI backend in the background
echo "📡 Starting FastAPI backend on port 8000..."
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait for backend to be healthy
echo "⏳ Waiting for backend to be ready..."
MAX_RETRIES=30
RETRY_COUNT=0
BACKEND_READY=false

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if curl -s -f http://127.0.0.1:8000/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy and ready!"
    BACKEND_READY=true
    break
  fi
  
  RETRY_COUNT=$((RETRY_COUNT + 1))
  echo "   Attempt $RETRY_COUNT/$MAX_RETRIES - Backend not ready yet, retrying in 1 second..."
  sleep 1
done

if [ "$BACKEND_READY" = false ]; then
  echo "❌ Backend failed to start after $MAX_RETRIES seconds"
  echo "💡 Check backend logs for errors. Common issues: missing secrets, database connection"
  kill $BACKEND_PID 2>/dev/null || true
  exit 1
fi

# Start the Next.js frontend
echo "🎨 Starting Next.js frontend on port 5000..."
cd frontend && npm start &
FRONTEND_PID=$!

echo "🎉 Both services are running!"
echo "   - Backend (FastAPI): http://0.0.0.0:8000"
echo "   - Frontend (Next.js): http://0.0.0.0:5000"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
