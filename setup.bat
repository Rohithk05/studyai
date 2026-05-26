@echo off
echo ================================================
echo   StudyAI - Setup Script (Windows)
echo ================================================
echo.

echo [1/4] Setting up Python virtual environment...
cd backend
python -m venv venv
call venv\Scripts\activate

echo [2/4] Installing Python dependencies...
pip install -r requirements.txt

echo [3/4] Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo Created backend\.env - Please add your GROQ_API_KEY!
) else (
    echo .env already exists.
)

cd ..\frontend

echo [4/4] Installing Node.js dependencies...
npm install

if not exist .env (
    copy .env.example .env
    echo Created frontend\.env
)

echo.
echo ================================================
echo   Setup Complete!
echo ================================================
echo.
echo NEXT STEPS:
echo 1. Edit backend\.env and add your GROQ_API_KEY
echo 2. Run: start_backend.bat  (in one terminal)
echo 3. Run: start_frontend.bat (in another terminal)
echo 4. Open http://localhost:3000 in your browser
echo.
pause
