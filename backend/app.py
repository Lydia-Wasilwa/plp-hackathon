from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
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
        db.create_all()   # ✅ ensures tables are created in quizai_db
    app.run(debug=True, host='0.0.0.0', port=5000)



# from flask import Flask, request, jsonify
# from flask_cors import CORS
# from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
# from config import Config
# from models import db
# from routes import auth_bp, quiz_bp, payment_bp

# app = Flask(__name__)
# app.config.from_object(Config)

# # Initialize extensions
# db.init_app(app)
# jwt = JWTManager(app)
# CORS(app)

# # Register blueprints
# app.register_blueprint(auth_bp, url_prefix='/api/auth')
# app.register_blueprint(quiz_bp, url_prefix='/api/quizzes')
# app.register_blueprint(payment_bp, url_prefix='/api/payments')

# @app.route('/api/health')
# def health_check():
#     return jsonify({'status': 'healthy', 'message': 'QuizAI Pro API is running'})

# if __name__ == '__main__':
#     with app.app_context():
#         db.create_all()
#     app.run(debug=True, host='0.0.0.0', port=5000)
