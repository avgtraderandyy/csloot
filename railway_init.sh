#!/bin/bash

# Railway Database Initialization Script for CS Reskin
# This script initializes the PostgreSQL database on Railway

echo "🚀 CS Reskin - Railway Database Initialization"
echo "=============================================="

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL environment variable not set"
    echo "💡 Make sure you have a PostgreSQL database connected to your Railway project"
    exit 1
fi

echo "📊 Database URL: ${DATABASE_URL%%@*}@[HIDDEN]"
echo ""

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install -r backend/requirements.txt

# Run database initialization
echo "🗄️  Initializing database..."
cd backend
python init_database.py

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database initialization complete!"
    echo ""
    echo "📊 Your database now has:"
    echo "   - Users table with wallet_address, id, credits, inventory_value"
    echo "   - Transactions table for tracking all wallet activity"
    echo "   - Sample data for testing"
    echo ""
    echo "🎮 Ready to start your CS Reskin game!"
else
    echo "❌ Database initialization failed"
    exit 1
fi
