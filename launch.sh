#!/bin/bash

echo "🚀 Launching NetworkSec Pro - DDoS Detection Platform"
echo "=================================================="

# Check if we're in the right directory
if [ ! -f "app.py" ]; then
    echo "❌ Error: Please run this script from the NetworkProject directory"
    exit 1
fi

echo "🔧 Starting FastAPI Backend..."
# Start backend in background
source netenv/bin/activate && python app.py &
BACKEND_PID=$!

echo "⏳ Waiting for backend to start..."
sleep 5

echo "🎨 Starting React Frontend..."
# Start frontend in background
cd frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ NetworkSec Pro is starting up!"
echo "📍 FastAPI Backend: http://localhost:8000"
echo "📍 React Frontend: http://localhost:5173"
echo ""
echo "🛑 To stop both servers, run: kill $BACKEND_PID $FRONTEND_PID"
echo "   Or press Ctrl+C and then run: pkill -f 'python app.py' && pkill -f 'npm run dev'"

# Wait for user input to keep script running
echo "Press Enter to stop all servers..."
read

# Clean shutdown
echo "🛑 Stopping servers..."
kill $BACKEND_PID 2>/dev/null
kill $FRONTEND_PID 2>/dev/null
echo "✅ All servers stopped"
