import openai
import json
from config import Config

class AIService:
    def __init__(self):
        openai.api_key = Config.OPENAI_API_KEY
    
    def generate_quiz(self, title, subject, question_count, difficulty, description):
        try:
            prompt = f"""
            Generate a {difficulty} level quiz about {subject} with {question_count} questions.
            Title: {title}
            Description: {description}
            
            Format the response as JSON with this structure:
            {{
                "questions": [
                    {{
                        "type": "multiple_choice",
                        "question": "Question text",
                        "options": ["A", "B", "C", "D"],
                        "correct_answer": 0,
                        "explanation": "Why this answer is correct"
                    }}
                ]
            }}
            
            Ensure questions are educational, accurate, and appropriate for the difficulty level.
            """
            
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=2000,
                temperature=0.7
            )
            
            content = response.choices[0].message.content
            quiz_data = json.loads(content)
            
            return quiz_data
            
        except Exception as e:
            raise Exception(f"AI generation failed: {str(e)}")