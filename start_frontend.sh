#!/bin/bash

# CS Reskin Frontend Startup Script
echo "🚀 Starting CS Reskin Frontend..."

# Check if node_modules exists
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Check if .env.local exists
if [ ! -f "frontend/.env.local" ]; then
    echo "📝 Creating .env.local file..."
    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
EOF
    echo "✅ .env.local file created."
fi

# Start the development server
echo "🎨 Starting Next.js development server..."
cd frontend
npm run dev
