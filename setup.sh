#!/bin/bash
echo "================================================"
echo "  StudyAI - Setup Script (macOS/Linux)"
echo "================================================"
echo ""

echo "[1/4] Setting up Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate

echo "[2/4] Installing Python dependencies..."
pip install -r requirements.txt

echo "[3/4] Setting up environment files..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created backend/.env - Please add your GROQ_API_KEY!"
else
    echo ".env already exists."
fi

cd ../frontend

echo "[4/4] Installing Node.js dependencies..."
npm install

if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created frontend/.env"
fi

echo ""
echo "================================================"
echo "  Setup Complete!"
echo "================================================"
echo ""
echo "NEXT STEPS:"
echo "1. Edit backend/.env and add your GROQ_API_KEY"
echo "2. Terminal 1 - Start backend:"
echo "   cd backend && source venv/bin/activate && python app.py"
echo ""
echo "3. Terminal 2 - Start frontend:"
echo "   cd frontend && npm start"
echo ""
echo "4. Open http://localhost:3000 in your browser"
