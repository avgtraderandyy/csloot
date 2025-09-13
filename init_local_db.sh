#!/bin/bash

# Local Database Initialization Script for CS Reskin
# This script sets up PostgreSQL locally and initializes the database

echo "🚀 CS Reskin - Local Database Setup"
echo "==================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Start PostgreSQL container
echo "🐘 Starting PostgreSQL container..."
docker run --name cs-reskin-postgres \
    -e POSTGRES_DB=csreskin \
    -e POSTGRES_USER=user \
    -e POSTGRES_PASSWORD=password \
    -p 5432:5432 \
    -d postgres:15

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to start..."
sleep 10

# Check if container is running
if ! docker ps | grep cs-reskin-postgres > /dev/null; then
    echo "❌ Failed to start PostgreSQL container"
    exit 1
fi

echo "✅ PostgreSQL container started successfully"

# Set environment variables
export DATABASE_URL="postgresql://user:password@localhost:5432/csreskin"

# Install Python dependencies
echo "📦 Installing Python dependencies..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run database initialization
echo "🗄️  Initializing database..."
python init_database.py

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Local database setup complete!"
    echo ""
    echo "📊 Your local database now has:"
    echo "   - Users table with wallet_address, id, credits, inventory_value"
    echo "   - Transactions table for tracking all wallet activity"
    echo "   - Spins table for tracking all game spins and results"
    echo "   - Sample data for testing"
    echo ""
    echo "🔗 Database connection: postgresql://user:password@localhost:5432/csreskin"
    echo ""
    echo "🚀 Next steps:"
    echo "   1. Run: ./start_backend.sh"
    echo "   2. Run: ./start_frontend.sh"
    echo "   3. Open: http://localhost:3000"
else
    echo "❌ Database initialization failed"
    exit 1
fi
