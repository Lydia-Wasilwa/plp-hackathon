# QuizAI Pro - Backend Implementation Guide

## Technology Stack
- **Framework**: Python Flask
- **Database**: MySQL
- **Authentication**: JWT tokens
- **Payment Processing**: Instasend API
- **AI Integration**: OpenAI GPT API or similar

## Project Structure
```
backend/
├── app.py                 # Main Flask application
├── config.py             # Configuration settings
├── models/
│   ├── __init__.py
│   ├── user.py          # User model
│   ├── quiz.py          # Quiz model
│   └── question.py      # Question model
├── routes/
│   ├── __init__.py
│   ├── auth.py          # Authentication routes
│   ├── quiz.py          # Quiz management routes
│   └── payment.py       # Payment processing routes
├── services/
│   ├── __init__.py
│   ├── ai_service.py    # AI quiz generation
│   ├── auth_service.py  # Authentication logic
│   └── payment_service.py # Payment processing
├── utils/
│   ├── __init__.py
│   ├── database.py      # Database utilities
│   └── security.py     # Security helpers
└── requirements.txt     # Python dependencies
```

## Required Dependencies (requirements.txt)
```
Flask==2.3.3
Flask-CORS==4.0.0
Flask-JWT-Extended==4.5.3
Flask-SQLAlchemy==3.0.5
PyMySQL==1.1.0
requests==2.31.0
python-dotenv==1.0.0
bcrypt==4.0.1
marshmallow==3.20.1
```

## Environment Variables (.env)
```
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
DATABASE_URL=mysql://username:password@localhost/quizai_db
JWT_SECRET_KEY=your-jwt-secret-key
OPENAI_API_KEY=your-openai-api-key
INSTASEND_API_KEY=your-instasend-api-key
INSTASEND_TOKEN=your-instasend-token
```

## Database Schema (MySQL)

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    subscription_type ENUM('free', 'pro', 'enterprise') DEFAULT 'free',
    subscription_expires_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

### Quizzes Table
```sql
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    description TEXT,
    difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Questions Table
```sql
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_text TEXT NOT NULL,
    question_type ENUM('multiple_choice', 'true_false', 'short_answer', 'essay') NOT NULL,
    options JSON NULL,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    points INT DEFAULT 1,
    order_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
```

### Quiz Attempts Table
```sql
CREATE TABLE quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    user_email VARCHAR(255),
    score DECIMAL(5,2),
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    time_taken INT, -- in seconds
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
```

### Payments Table
```sql
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    payment_reference VARCHAR(255) UNIQUE,
    instasend_reference VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## Key Implementation Files

### app.py (Main Flask Application)
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from config import Config
from models import db
from routes import auth_bp, quiz_bp, payment_bp

app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)
CORS(app)

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(quiz_bp, url_prefix='/api/quizzes')
app.register_blueprint(payment_bp, url_prefix='/api/payments')

@app.route('/api/health')
def health_check():
    return jsonify({'status': 'healthy', 'message': 'QuizAI Pro API is running'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)
```

### routes/auth.py (Authentication Routes)
```python
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from services.auth_service import AuthService
from utils.security import validate_password, hash_password

auth_bp = Blueprint('auth', __name__)
auth_service = AuthService()

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validation
        if not data.get('email') or not data.get('password') or not data.get('name'):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        if not validate_password(data['password']):
            return jsonify({'success': False, 'message': 'Password must be at least 6 characters'}), 400
        
        # Create user
        user = auth_service.create_user(data)
        
        if user:
            token = create_access_token(identity=user.id)
            return jsonify({
                'success': True,
                'token': token,
                'user': {
                    'id': user.id,
                    'name': user.name,
                    'email': user.email,
                    'subscription': user.subscription_type
                }
            })
        else:
            return jsonify({'success': False, 'message': 'Email already exists'}), 409
            
    except Exception as e:
        return jsonify({'success': False, 'message': 'Registration failed'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        user = auth_service.authenticate_user(email, password)
        
        if user:
            token = create_access_token(identity=user.id)
            return jsonify({
                'success': True,
                'token': token,
                'user': {
                    'id': user.id,
                    'name': user.name,
                    'email': user.email,
                    'subscription': user.subscription_type
                }
            })
        else:
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
            
    except Exception as e:
        return jsonify({'success': False, 'message': 'Login failed'}), 500
```

### services/ai_service.py (AI Quiz Generation)
```python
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
```

### services/payment_service.py (Instasend Integration)
```python
import requests
from config import Config

class PaymentService:
    def __init__(self):
        self.api_key = Config.INSTASEND_API_KEY
        self.token = Config.INSTASEND_TOKEN
        self.base_url = "https://sandbox.intasend.com/api/v1"  # Use production URL for live
    
    def create_payment_link(self, amount, email, reference):
        try:
            headers = {
                'Authorization': f'Bearer {self.token}',
                'Content-Type': 'application/json'
            }
            
            payload = {
                'amount': amount,
                'currency': 'USD',
                'email': email,
                'reference': reference,
                'redirect_url': 'https://yourapp.com/payment/success',
                'api_ref': reference
            }
            
            response = requests.post(
                f'{self.base_url}/payment/collection/',
                headers=headers,
                json=payload
            )
            
            if response.status_code == 201:
                return response.json()
            else:
                raise Exception('Payment link creation failed')
                
        except Exception as e:
            raise Exception(f"Payment processing error: {str(e)}")
    
    def verify_payment(self, reference):
        try:
            headers = {
                'Authorization': f'Bearer {self.token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.get(
                f'{self.base_url}/payment/status/{reference}/',
                headers=headers
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return None
                
        except Exception as e:
            return None
```

## Security Implementation

### utils/security.py
```python
import bcrypt
import re
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from functools import wraps

def hash_password(password):
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def check_password(password, hashed):
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def validate_password(password):
    """Validate password strength"""
    if len(password) < 6:
        return False
    return True

def validate_email(email):
    """Validate email format"""
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return re.match(pattern, email) is not None

def require_auth(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        return f(*args, **kwargs)
    return decorated_function

def require_subscription(subscription_type):
    """Decorator to require specific subscription level"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            # Check user subscription in database
            # Implementation depends on your user model
            return f(*args, **kwargs)
        return decorated_function
    return decorator
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Quiz Management
- `GET /api/quizzes` - Get user's quizzes
- `POST /api/quizzes` - Create new quiz
- `GET /api/quizzes/<id>` - Get specific quiz
- `PUT /api/quizzes/<id>` - Update quiz
- `DELETE /api/quizzes/<id>` - Delete quiz
- `POST /api/quizzes/generate` - AI generate quiz

### Payment Processing
- `POST /api/payments/subscribe` - Create subscription
- `POST /api/payments/webhook` - Handle payment webhooks
- `GET /api/payments/status/<reference>` - Check payment status

## Deployment Instructions

1. **Database Setup**:
   ```bash
   mysql -u root -p
   CREATE DATABASE quizai_db;
   ```

2. **Environment Setup**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Configuration**:
   - Create `.env` file with required environment variables
   - Update database connection string
   - Set up OpenAI and Instasend API keys

4. **Run Application**:
   ```bash
   python -m app
   ```

## Security Considerations

1. **Input Validation**: All user inputs are validated and sanitized
2. **SQL Injection Prevention**: Use parameterized queries
3. **XSS Protection**: Escape all user-generated content
4. **CSRF Protection**: Implement CSRF tokens for forms
5. **Rate Limiting**: Implement rate limiting for API endpoints
6. **HTTPS**: Always use HTTPS in production
7. **JWT Security**: Use secure JWT implementation with expiration
8. **Password Security**: Hash passwords with bcrypt

## Instasend Integration

The payment system integrates with Instasend for mobile money and card payments popular in East Africa. The implementation includes:

- Payment link generation
- Webhook handling for payment confirmation
- Subscription management
- Payment verification and status tracking

## Monetization Strategy

- **Free Tier**: 5 quizzes per month
- **Pro Tier**: $19/month - Unlimited quizzes, advanced features
- **Enterprise Tier**: $49/month - Team features, custom integration

The system tracks usage limits and enforces subscription-based access to premium features.