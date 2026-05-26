# 🧠 StudyAI — Smart AI Study Companion

An AI-powered full-stack study platform that converts your notes and PDFs into summaries, flashcards, quizzes, and personalized study schedules.

---

## 🗂 Project Structure

```
studyai/
├── backend/               # Python Flask API
│   ├── app.py             # Main Flask application
│   ├── groq_service.py    # Groq AI (Llama 3.3 70B) integration
│   ├── firebase_service.py # Firebase / local storage
│   ├── requirements.txt
│   └── .env.example
├── frontend/              # React.js application
│   ├── src/
│   │   ├── pages/         # All page components
│   │   ├── context/       # Global state (AppContext)
│   │   └── utils/         # API helpers
│   ├── public/
│   ├── package.json
│   └── .env.example
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

- **Node.js** v18+ → https://nodejs.org
- **Python** 3.9+ → https://python.org
- **pip** (comes with Python)

---

## 🔑 API Keys Required

### 1. Groq API Key (REQUIRED)
Used to power all AI features (summary, flashcards, quiz, schedule).

1. Go to → https://console.groq.com
2. Sign up / Log in
3. Click **"API Keys"** → **"Create API Key"**
4. Copy the key (starts with `gsk_...`)

### 2. Firebase (OPTIONAL — app works without it)
If you want persistent cloud storage across sessions:

1. Go to → https://console.firebase.google.com
2. Create a new project
3. Go to **Project Settings → Service Accounts**
4. Click **"Generate New Private Key"** → download the JSON file
5. Rename it to `firebase_credentials.json` and place it in the `backend/` folder

> **Without Firebase:** The app uses a local `local_db.json` file automatically. All features still work!

---

## 🚀 Setup Instructions

### Step 1 — Clone / Extract the project

If you downloaded a zip, extract it. Then open a terminal in the `studyai/` folder.

---

### Step 2 — Set up the Backend

```bash
cd backend
```

**Create and activate a virtual environment (recommended):**

On Windows:
```bash
python -m venv venv
venv\Scripts\activate
```

On macOS / Linux:
```bash
python3 -m venv venv
source venv/bin/activate
```

**Install dependencies:**
```bash
pip install -r requirements.txt
```

**Configure environment variables:**
```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Now open `.env` and add your Groq API key:
```
GROQ_API_KEY=gsk_your_actual_key_here
FIREBASE_CREDENTIALS=firebase_credentials.json
FLASK_ENV=development
FLASK_DEBUG=True
```

**Start the backend:**
```bash
python app.py
```

You should see:
```
⚠️  Firebase credentials not found, using local storage
 * Running on http://127.0.0.1:5000
```

> The backend runs on **port 5000**

---

### Step 3 — Set up the Frontend

Open a **new terminal window** and go to the frontend folder:

```bash
cd frontend
```

**Configure environment:**
```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

The `.env` file contains:
```
REACT_APP_API_URL=http://localhost:5000/api
```

**Install dependencies:**
```bash
npm install
```

**Start the frontend:**
```bash
npm start
```

The app will open automatically at → **http://localhost:3000**

---

## 🎮 How to Use the App

### Full Workflow:

1. **Upload** → Go to **Upload** page → Upload a PDF, DOCX, or paste text
2. **Summary** → Go to **Summary** page → Click "Generate Summary"
3. **Flashcards** → Go to **Flashcards** page → Choose count → Generate
4. **Quiz** → Go to **Quiz** page → Choose type & count → Start Quiz → Submit
5. **Schedule** → Go to **Schedule** page → Click "Generate 7-Day Schedule"
6. **Dashboard** → View all your scores, trends, and weak topics

---

## 📡 Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check if backend is running |
| POST | `/api/upload-material` | Upload file or text |
| POST | `/api/generate-summary` | Generate AI summary |
| POST | `/api/generate-flashcards` | Generate flashcards |
| POST | `/api/generate-quiz` | Generate quiz questions |
| POST | `/api/submit-quiz` | Submit quiz and get score |
| POST | `/api/get-schedule` | Generate study schedule |
| GET | `/api/get-progress` | Get user progress |
| GET | `/api/get-flashcards` | Get saved flashcard sets |

---

## 🛠 Troubleshooting

### "CORS error" in browser
- Make sure the **backend is running** on port 5000
- Check that your `.env` in frontend has `REACT_APP_API_URL=http://localhost:5000/api`

### "Module not found" errors in backend
```bash
pip install -r requirements.txt --upgrade
```

### Groq API errors
- Verify your API key in `backend/.env`
- Check your Groq usage limits at https://console.groq.com

### Port already in use
- Backend (change port): edit `app.py` last line: `app.run(port=5001)`
- Frontend (change port): set `PORT=3001` in `frontend/.env`

### PDF extraction issues
- Make sure the PDF is not password-protected
- Scanned PDFs (images) may not extract text properly

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router, Chart.js |
| Backend | Python Flask, Flask-CORS |
| AI Engine | Groq API — Llama 3.3 70B Versatile |
| Database | Firebase Firestore (or local JSON fallback) |
| PDF Parsing | PyPDF2 |
| DOCX Parsing | python-docx |

---

## 🚀 Production Deployment

### Backend (e.g. Render, Railway, Heroku)
```bash
gunicorn app:app
```
Set environment variables `GROQ_API_KEY` and `FIREBASE_CREDENTIALS` in your hosting dashboard.

### Frontend (e.g. Vercel, Netlify)
```bash
npm run build
```
Upload the `build/` folder. Set `REACT_APP_API_URL` to your deployed backend URL.

---

## ✨ Features

- 📤 Upload PDFs, DOCX, TXT files or paste text directly
- 📋 AI-generated structured summaries with key concepts
- 🃏 Interactive flip flashcards with difficulty levels
- 📝 MCQ, True/False, and Short Answer quizzes
- 📅 Personalized 7-day study schedules with task tracking
- 📊 Performance dashboard with score trends and weak topic analysis
- 🔄 All data persists across sessions (Firebase or local storage)

---

## 📝 License

This project is for educational purposes. Feel free to modify and extend it.
