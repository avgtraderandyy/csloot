#!/bin/bash

# CS Reskin Backend Startup Script
echo "🚀 Starting CS Reskin Backend Server..."

# Check if virtual environment exists
if [ ! -d "backend/venv" ]; then
    echo "📦 Creating virtual environment..."
    cd backend
    python3 -m venv venv
    cd ..
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source backend/venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
cd backend
pip install -r requirements.txt

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp ../env.example .env
    echo "✅ .env file created. Please update the values as needed."
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Test database connection (optional)
echo "🗄️  Testing database connection..."
python3 -c "
from app.database import engine
try:
    with engine.connect() as conn:
        print('✅ Database connection successful')
except Exception as e:
    print(f'⚠️  Database connection failed: {e}')
    print('📝 Running without database - some features will be limited')
    print('💡 To enable full features, start PostgreSQL:')
    print('   docker run --name postgres -e POSTGRES_DB=csreskin -e POSTGRES_USER=user -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15')
"

# Start the server
echo "🛡️  Starting server..."
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --log-level info
