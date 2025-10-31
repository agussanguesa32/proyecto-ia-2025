#!/bin/bash

# Travel Planner API - Quick Start Script

echo "======================================"
echo "Travel Planner API"
echo "======================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "✓ Virtual environment created"
    echo ""
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo "Installing dependencies..."
pip install -q -r requirements.txt

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed"
else
    echo "❌ Error installing dependencies"
    exit 1
fi

echo ""
echo "======================================"
echo "Starting API server..."
echo "======================================"
echo ""
echo "📚 Documentation: http://localhost:8000/docs"
echo "🔗 API Base URL: http://localhost:8000"
echo ""

# Start the server
python main.py
