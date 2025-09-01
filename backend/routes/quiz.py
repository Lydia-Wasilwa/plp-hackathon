from flask import Blueprint, jsonify

quiz_bp = Blueprint("quiz", __name__)

@quiz_bp.route("/list", methods=["GET"])
def list_quizzes():
    return jsonify([
        {"id": 1, "title": "Math Quiz"},
        {"id": 2, "title": "Science Quiz"}
    ])
