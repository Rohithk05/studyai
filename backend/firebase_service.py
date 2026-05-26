import os
import json
import uuid
from datetime import datetime

# Try to use Firebase, fallback to local JSON storage
try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    FIREBASE_AVAILABLE = True
except ImportError:
    FIREBASE_AVAILABLE = False

class FirebaseService:
    def __init__(self):
        self.use_firebase = False
        self.local_db = {}
        self._load_local_db()

        if FIREBASE_AVAILABLE:
            try:
                cred_path = os.environ.get("FIREBASE_CREDENTIALS", "firebase_credentials.json")
                if os.path.exists(cred_path) and not firebase_admin._apps:
                    cred = credentials.Certificate(cred_path)
                    firebase_admin.initialize_app(cred)
                    self.db = firestore.client()
                    self.use_firebase = True
                    print("✅ Firebase connected")
                else:
                    print("⚠️  Firebase credentials not found, using local storage")
            except Exception as e:
                print(f"⚠️  Firebase init failed: {e}, using local storage")
        else:
            print("⚠️  firebase-admin not installed, using local storage")

    def _load_local_db(self):
        db_path = "local_db.json"
        if os.path.exists(db_path):
            with open(db_path, 'r') as f:
                self.local_db = json.load(f)
        else:
            self.local_db = {
                "materials": {}, "quizzes": {}, "flashcards": {},
                "schedules": {}, "progress": {}, "summaries": {},
                "quiz_results": {}
            }

    def _save_local_db(self):
        with open("local_db.json", 'w') as f:
            json.dump(self.local_db, f, indent=2, default=str)

    def _gen_id(self):
        return str(uuid.uuid4())[:8]

    def save_material(self, user_id, filename, content, subject):
        material_id = self._gen_id()
        data = {
            "material_id": material_id,
            "user_id": user_id,
            "filename": filename,
            "content": content,
            "subject": subject,
            "created_at": datetime.now().isoformat(),
            "word_count": len(content.split())
        }
        if self.use_firebase:
            self.db.collection("materials").document(material_id).set(data)
        else:
            self.local_db["materials"][material_id] = data
            self._save_local_db()
        return material_id

    def get_material(self, material_id):
        if self.use_firebase:
            doc = self.db.collection("materials").document(material_id).get()
            return doc.to_dict() if doc.exists else None
        else:
            return self.local_db["materials"].get(material_id)

    def save_summary(self, user_id, material_id, summary):
        summary_id = self._gen_id()
        data = {
            "summary_id": summary_id,
            "user_id": user_id,
            "material_id": material_id,
            "summary": summary,
            "created_at": datetime.now().isoformat()
        }
        if self.use_firebase:
            self.db.collection("summaries").document(summary_id).set(data)
        else:
            self.local_db["summaries"][summary_id] = data
            self._save_local_db()
        return summary_id

    def save_flashcards(self, user_id, material_id, flashcards):
        flashcard_id = self._gen_id()
        data = {
            "flashcard_id": flashcard_id,
            "user_id": user_id,
            "material_id": material_id,
            "flashcards": flashcards,
            "count": len(flashcards),
            "created_at": datetime.now().isoformat()
        }
        if self.use_firebase:
            self.db.collection("flashcards").document(flashcard_id).set(data)
        else:
            self.local_db["flashcards"][flashcard_id] = data
            self._save_local_db()
        return flashcard_id

    def save_quiz(self, user_id, material_id, questions):
        quiz_id = self._gen_id()
        data = {
            "quiz_id": quiz_id,
            "user_id": user_id,
            "material_id": material_id,
            "questions": questions,
            "created_at": datetime.now().isoformat()
        }
        if self.use_firebase:
            self.db.collection("quizzes").document(quiz_id).set(data)
        else:
            self.local_db["quizzes"][quiz_id] = data
            self._save_local_db()
        return quiz_id

    def save_quiz_result(self, user_id, quiz_id, score, total, percentage, wrong_topics):
        result_id = self._gen_id()
        data = {
            "result_id": result_id,
            "user_id": user_id,
            "quiz_id": quiz_id,
            "score": score,
            "total": total,
            "percentage": percentage,
            "wrong_topics": wrong_topics,
            "created_at": datetime.now().isoformat()
        }
        if self.use_firebase:
            self.db.collection("quiz_results").document(result_id).set(data)
        else:
            if "quiz_results" not in self.local_db:
                self.local_db["quiz_results"] = {}
            self.local_db["quiz_results"][result_id] = data
            self._save_local_db()
        return result_id

    def update_progress(self, user_id, percentage, wrong_topics):
        if self.use_firebase:
            ref = self.db.collection("progress").document(user_id)
            doc = ref.get()
            if doc.exists:
                existing = doc.to_dict()
                scores = existing.get("scores", [])
                scores.append(percentage)
                all_weak = list(set(existing.get("weak_topics", []) + wrong_topics))
                ref.update({
                    "scores": scores,
                    "average_score": sum(scores) / len(scores),
                    "weak_topics": all_weak[:10],
                    "last_updated": datetime.now().isoformat()
                })
            else:
                ref.set({
                    "user_id": user_id,
                    "scores": [percentage],
                    "average_score": percentage,
                    "weak_topics": wrong_topics[:10],
                    "completed_tasks": 0,
                    "last_updated": datetime.now().isoformat()
                })
        else:
            if "progress" not in self.local_db:
                self.local_db["progress"] = {}
            existing = self.local_db["progress"].get(user_id, {"scores": [], "weak_topics": [], "completed_tasks": 0})
            scores = existing.get("scores", [])
            scores.append(percentage)
            all_weak = list(set(existing.get("weak_topics", []) + wrong_topics))
            self.local_db["progress"][user_id] = {
                "user_id": user_id,
                "scores": scores[-20:],
                "average_score": round(sum(scores) / len(scores), 1),
                "weak_topics": all_weak[:10],
                "completed_tasks": existing.get("completed_tasks", 0),
                "last_updated": datetime.now().isoformat()
            }
            self._save_local_db()

    def get_progress(self, user_id):
        if self.use_firebase:
            doc = self.db.collection("progress").document(user_id).get()
            return doc.to_dict() if doc.exists else {}
        else:
            return self.local_db.get("progress", {}).get(user_id, {
                "scores": [], "average_score": 0, "weak_topics": [], "completed_tasks": 0
            })

    def get_quiz_history(self, user_id):
        results = []
        if self.use_firebase:
            docs = self.db.collection("quiz_results").where("user_id", "==", user_id).limit(20).get()
            results = [doc.to_dict() for doc in docs]
        else:
            for r in self.local_db.get("quiz_results", {}).values():
                if r.get("user_id") == user_id:
                    results.append(r)
        return sorted(results, key=lambda x: x.get("created_at", ""), reverse=True)[:20]

    def get_user_materials(self, user_id):
        materials = []
        if self.use_firebase:
            docs = self.db.collection("materials").where("user_id", "==", user_id).get()
            materials = [doc.to_dict() for doc in docs]
        else:
            for m in self.local_db.get("materials", {}).values():
                if m.get("user_id") == user_id:
                    mat = dict(m)
                    mat.pop("content", None)
                    materials.append(mat)
        return materials

    def get_user_flashcards(self, user_id):
        sets = []
        if self.use_firebase:
            docs = self.db.collection("flashcards").where("user_id", "==", user_id).get()
            sets = [doc.to_dict() for doc in docs]
        else:
            for f in self.local_db.get("flashcards", {}).values():
                if f.get("user_id") == user_id:
                    sets.append(f)
        return sets

    def save_schedule(self, user_id, material_id, schedule):
        schedule_id = self._gen_id()
        data = {
            "schedule_id": schedule_id,
            "user_id": user_id,
            "material_id": material_id,
            "schedule": schedule,
            "created_at": datetime.now().isoformat()
        }
        if self.use_firebase:
            self.db.collection("schedules").document(schedule_id).set(data)
        else:
            self.local_db["schedules"][schedule_id] = data
            self._save_local_db()
        return schedule_id
