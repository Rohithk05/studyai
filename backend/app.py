from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import re
# ADD these two lines at the top, after all imports
from dotenv import load_dotenv
load_dotenv()
from groq_service import GroqService
from firebase_service import FirebaseService
import PyPDF2
import docx
import io
import base64


app = Flask(__name__)
CORS(app)

groq = GroqService()
firebase = FirebaseService()

def extract_text_from_file(file_data, filename, mimetype):
    """Extract text from uploaded files"""
    try:
        if mimetype == 'application/pdf' or filename.endswith('.pdf'):
            reader = PyPDF2.PdfReader(io.BytesIO(file_data))
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        elif mimetype in ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'] or filename.endswith('.docx'):
            doc = docx.Document(io.BytesIO(file_data))
            text = "\n".join([para.text for para in doc.paragraphs])
            return text
        elif mimetype == 'text/plain' or filename.endswith('.txt'):
            return file_data.decode('utf-8', errors='ignore')
        else:
            return file_data.decode('utf-8', errors='ignore')
    except Exception as e:
        return f"Error extracting text: {str(e)}"

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "message": "StudyAI API is running"})

@app.route('/api/upload-material', methods=['POST'])
def upload_material():
    try:
        user_id = request.form.get('user_id', 'anonymous')
        subject = request.form.get('subject', 'General')
        content = ""
        filename = "text_input"

        if 'file' in request.files:
            file = request.files['file']
            filename = file.filename
            file_data = file.read()
            content = extract_text_from_file(file_data, filename, file.mimetype)
        elif 'text' in request.form:
            content = request.form.get('text', '')
            filename = "pasted_notes.txt"

        if not content or len(content.strip()) < 10:
            return jsonify({"error": "No valid content found"}), 400

        material_id = firebase.save_material(user_id, filename, content, subject)
        word_count = len(content.split())

        return jsonify({
            "success": True,
            "material_id": material_id,
            "filename": filename,
            "word_count": word_count,
            "preview": content[:300] + "..." if len(content) > 300 else content
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-summary', methods=['POST'])
def generate_summary():
    try:
        data = request.get_json()
        material_id = data.get('material_id')
        user_id = data.get('user_id', 'anonymous')

        material = firebase.get_material(material_id)
        if not material:
            return jsonify({"error": "Material not found"}), 404

        content = material.get('content', '')
        summary = groq.generate_summary(content)

        firebase.save_summary(user_id, material_id, summary)

        return jsonify({"success": True, "summary": summary, "material_id": material_id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-flashcards', methods=['POST'])
def generate_flashcards():
    try:
        data = request.get_json()
        material_id = data.get('material_id')
        user_id = data.get('user_id', 'anonymous')
        count = data.get('count', 10)

        material = firebase.get_material(material_id)
        if not material:
            return jsonify({"error": "Material not found"}), 404

        content = material.get('content', '')
        flashcards = groq.generate_flashcards(content, count)

        flashcard_id = firebase.save_flashcards(user_id, material_id, flashcards)

        return jsonify({
            "success": True,
            "flashcard_id": flashcard_id,
            "flashcards": flashcards,
            "count": len(flashcards)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-quiz', methods=['POST'])
def generate_quiz():
    try:
        data = request.get_json()
        material_id = data.get('material_id')
        user_id = data.get('user_id', 'anonymous')
        num_questions = data.get('num_questions', 10)
        quiz_type = data.get('quiz_type', 'mcq')

        material = firebase.get_material(material_id)
        if not material:
            return jsonify({"error": "Material not found"}), 404

        content = material.get('content', '')
        questions = groq.generate_quiz(content, num_questions, quiz_type)

        quiz_id = firebase.save_quiz(user_id, material_id, questions)

        return jsonify({
            "success": True,
            "quiz_id": quiz_id,
            "questions": questions,
            "count": len(questions)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/submit-quiz', methods=['POST'])
def submit_quiz():
    try:
        data = request.get_json()
        quiz_id = data.get('quiz_id')
        user_id = data.get('user_id', 'anonymous')
        answers = data.get('answers', {})
        questions = data.get('questions', [])

        score = 0
        total = len(questions)
        results = []
        wrong_topics = []

        for i, q in enumerate(questions):
            user_ans = answers.get(str(i), "")
            correct_ans = q.get('correct_answer', '')
            is_correct = str(user_ans).strip().lower() == str(correct_ans).strip().lower()
            if is_correct:
                score += 1
            else:
                wrong_topics.append(q.get('topic', q.get('question', '')[:50]))
            results.append({
                "question": q.get('question', ''),
                "user_answer": user_ans,
                "correct_answer": correct_ans,
                "is_correct": is_correct,
                "explanation": q.get('explanation', '')
            })

        percentage = round((score / total) * 100, 1) if total > 0 else 0

        firebase.save_quiz_result(user_id, quiz_id, score, total, percentage, wrong_topics)
        firebase.update_progress(user_id, percentage, wrong_topics)

        return jsonify({
            "success": True,
            "score": score,
            "total": total,
            "percentage": percentage,
            "results": results,
            "wrong_topics": wrong_topics
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/get-schedule', methods=['POST'])
def get_schedule():
    try:
        data = request.get_json()
        user_id = data.get('user_id', 'anonymous')
        material_id = data.get('material_id')
        exam_date = data.get('exam_date', '')
        weak_topics = data.get('weak_topics', [])

        material = firebase.get_material(material_id)
        content = material.get('content', '') if material else ''

        schedule = groq.generate_schedule(content, weak_topics, exam_date)
        firebase.save_schedule(user_id, material_id, schedule)

        return jsonify({"success": True, "schedule": schedule})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/get-progress', methods=['GET'])
def get_progress():
    try:
        user_id = request.args.get('user_id', 'anonymous')
        progress = firebase.get_progress(user_id)
        quiz_history = firebase.get_quiz_history(user_id)
        materials = firebase.get_user_materials(user_id)

        return jsonify({
            "success": True,
            "progress": progress,
            "quiz_history": quiz_history,
            "materials_count": len(materials),
            "materials": materials
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/get-flashcards', methods=['GET'])
def get_flashcards():
    try:
        user_id = request.args.get('user_id', 'anonymous')
        flashcard_sets = firebase.get_user_flashcards(user_id)
        return jsonify({"success": True, "flashcard_sets": flashcard_sets})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
