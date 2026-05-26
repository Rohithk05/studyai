import os
import json
import re
from groq import Groq

import groq as groq_lib

class GroqService:
    def __init__(self):
        api_key = os.environ.get("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY not set. Check your backend/.env file.")
        self.client = groq_lib.Groq(api_key=api_key)
        self.model = "llama-3.3-70b-versatile"

    
    def _chat(self, system_prompt, user_prompt, max_tokens=2000):
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            max_tokens=max_tokens,
            temperature=0.7
        )
        return response.choices[0].message.content
    

    def _extract_json(self, text):
        """Extract JSON from response text"""
        # Try to find JSON array or object
        patterns = [
            r'\[[\s\S]*\]',
            r'\{[\s\S]*\}'
        ]
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                try:
                    return json.loads(match.group())
                except:
                    continue
        return None

    def generate_summary(self, content):
        system = """You are an expert educational summarizer. Create clear, concise summaries 
        that help students understand and remember key concepts. Format your response as structured 
        markdown with sections, bullet points, and key terms highlighted."""

        user = f"""Please analyze this study material and create a comprehensive summary:

{content[:4000]}

Your summary should include:
1. **Main Topic Overview** (2-3 sentences)
2. **Key Concepts** (bullet points)
3. **Important Definitions** (term: definition format)
4. **Core Principles** (numbered list)
5. **Quick Revision Points** (5-7 bullet points for last-minute review)

Keep it concise but complete. Use simple, clear language."""

        return self._chat(system, user, max_tokens=1500)

    def generate_flashcards(self, content, count=10):
        system = """You are an expert at creating educational flashcards. 
        Return ONLY a valid JSON array with no extra text or markdown."""

        user = f"""Create exactly {count} flashcards from this study material:

{content[:3500]}

Return ONLY a JSON array in this exact format:
[
  {{
    "id": 1,
    "front": "Question or term here",
    "back": "Answer or definition here",
    "topic": "Topic category",
    "difficulty": "easy|medium|hard"
  }}
]

Make flashcards that test important concepts, definitions, and key facts."""

        response = self._chat(system, user, max_tokens=2000)
        flashcards = self._extract_json(response)

        if not flashcards or not isinstance(flashcards, list):
            # Fallback flashcards
            flashcards = [
                {"id": 1, "front": "What is the main topic of this material?",
                 "back": "Please re-upload your material for better results.",
                 "topic": "General", "difficulty": "easy"}
            ]
        return flashcards

    def generate_quiz(self, content, num_questions=10, quiz_type='mcq'):
        system = """You are an expert quiz generator for students. 
        Return ONLY a valid JSON array with no extra text or markdown."""

        if quiz_type == 'mcq':
            user = f"""Create exactly {num_questions} multiple choice questions from this study material:

{content[:3500]}

Return ONLY a JSON array in this exact format:
[
  {{
    "id": 1,
    "type": "mcq",
    "question": "Question text here?",
    "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
    "correct_answer": "A) Option 1",
    "explanation": "Brief explanation of why this is correct",
    "topic": "Topic name",
    "difficulty": "easy|medium|hard"
  }}
]

Make questions that test understanding, not just memorization."""
        elif quiz_type == 'truefalse':
            user = f"""Create exactly {num_questions} true/false questions from this study material:

{content[:3500]}

Return ONLY a JSON array in this exact format:
[
  {{
    "id": 1,
    "type": "truefalse",
    "question": "Statement to evaluate",
    "options": ["True", "False"],
    "correct_answer": "True",
    "explanation": "Brief explanation",
    "topic": "Topic name",
    "difficulty": "easy|medium|hard"
  }}
]"""
        else:  # short answer
            user = f"""Create exactly {num_questions} short answer questions from this study material:

{content[:3500]}

Return ONLY a JSON array in this exact format:
[
  {{
    "id": 1,
    "type": "shortanswer",
    "question": "Question text here?",
    "options": [],
    "correct_answer": "Expected answer",
    "explanation": "Detailed explanation",
    "topic": "Topic name",
    "difficulty": "easy|medium|hard"
  }}
]"""

        response = self._chat(system, user, max_tokens=2500)
        questions = self._extract_json(response)

        if not questions or not isinstance(questions, list):
            questions = [
                {
                    "id": 1, "type": "mcq",
                    "question": "What is the main subject of the uploaded material?",
                    "options": ["A) Science", "B) Mathematics", "C) As described in material", "D) History"],
                    "correct_answer": "C) As described in material",
                    "explanation": "Based on your uploaded content.",
                    "topic": "General", "difficulty": "easy"
                }
            ]
        return questions

    def generate_schedule(self, content, weak_topics=None, exam_date=''):
        system = """You are an expert study planner. Create personalized, actionable study schedules. 
        Return ONLY a valid JSON array with no extra text or markdown."""

        weak_str = ", ".join(weak_topics) if weak_topics else "None identified yet"

        user = f"""Create a 7-day study schedule based on this material:

Content preview: {content[:1500]}
Weak topics: {weak_str}
Exam date: {exam_date if exam_date else 'Not specified'}

Return ONLY a JSON array in this exact format:
[
  {{
    "day": 1,
    "day_name": "Monday",
    "date_label": "Day 1",
    "tasks": [
      {{
        "time": "9:00 AM - 10:00 AM",
        "activity": "Activity description",
        "type": "study|quiz|revision|break",
        "priority": "high|medium|low"
      }}
    ],
    "focus_topic": "Main topic for the day",
    "goal": "What to achieve today",
    "tip": "Study tip for the day"
  }}
]

Make the schedule realistic with 4-6 tasks per day, including breaks."""

        response = self._chat(system, user, max_tokens=2500)
        schedule = self._extract_json(response)

        if not schedule or not isinstance(schedule, list):
            # Generate a basic fallback schedule
            schedule = self._generate_fallback_schedule()

        return schedule

    def _generate_fallback_schedule(self):
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        schedule = []
        activities = [
            "Read through uploaded material", "Create concept maps",
            "Review flashcards", "Take practice quiz",
            "Revise weak topics", "Mock test", "Final revision"
        ]
        for i, day in enumerate(days):
            schedule.append({
                "day": i + 1,
                "day_name": day,
                "date_label": f"Day {i + 1}",
                "tasks": [
                    {"time": "9:00 AM - 10:30 AM", "activity": activities[i],
                     "type": "study", "priority": "high"},
                    {"time": "10:45 AM - 11:45 AM", "activity": "Review flashcards",
                     "type": "revision", "priority": "medium"},
                    {"time": "2:00 PM - 3:00 PM", "activity": "Practice questions",
                     "type": "quiz", "priority": "high"}
                ],
                "focus_topic": f"Topic {i + 1}",
                "goal": f"Complete {activities[i].lower()}",
                "tip": "Take short breaks every 45 minutes for better retention."
            })
        return schedule
