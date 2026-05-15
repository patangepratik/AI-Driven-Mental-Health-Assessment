"""
MindGuard Backend – Main Flask Application
Run:  python app.py
API base: http://localhost:5000
"""
import os, sys
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

load_dotenv()

# ─── Ensure routes & siblings are importable ──────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

app = Flask(__name__)

# ─── Config ───────────────────────────────────────────────
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET", "mindguard-super-secret-key-2024")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = False   # tokens don't expire for demo

# ─── Extensions ───────────────────────────────────────────
CORS(app, resources={r"/api/*": {"origins": "*"}})
jwt = JWTManager(app)

# ─── Register Blueprints ──────────────────────────────────
from routes.auth_api       import auth_bp, init_db
from routes.prediction_api import prediction_bp
from routes.chatbot_api    import chatbot_bp
from routes.voice_api      import voice_bp
from routes.doctors_api    import doctors_bp
from routes.mood_api       import mood_bp
from routes.lstm_api       import lstm_bp

app.register_blueprint(auth_bp)
app.register_blueprint(prediction_bp)
app.register_blueprint(chatbot_bp)
app.register_blueprint(voice_bp)
app.register_blueprint(doctors_bp)
app.register_blueprint(mood_bp)
app.register_blueprint(lstm_bp)

# ─── Initialize Database ──────────────────────────────────
with app.app_context():
    init_db()

# ─── Health Check ─────────────────────────────────────────
@app.route("/api/health")
def health():
    return {"status": "ok", "service": "MindGuard API", "version": "2.0.0"}

# ─── Datasets endpoint ────────────────────────────────────
import csv

@app.route("/api/symptoms")
def get_symptoms():
    path = os.path.join(BASE_DIR, "dataset", "symptoms.csv")
    symptoms = []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            symptoms.append(row)
    return {"symptoms": symptoms}

@app.route("/api/questions")
def get_questions():
    path = os.path.join(BASE_DIR, "dataset", "questions.csv")
    questions = []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            questions.append(row)
    return {"questions": questions}


if __name__ == "__main__":
    print("🧠 MindGuard API v2.0 starting on http://localhost:5000")
    print("📋 Endpoints:")
    print("   POST /api/register")
    print("   POST /api/login")
    print("   GET  /api/symptoms")
    print("   GET  /api/questions")
    print("   POST /api/predict  (with Emotional Intelligence Layer)")
    print("   POST /api/chatbot")
    print("   POST /api/voice/tts")
    print("   GET  /api/doctors")
    print("   POST /api/mood")
    print("   GET  /api/mood/history")
    print("   GET  /api/dashboard/stats")
    print("   POST /api/lstm/store  (Digital Twin)")
    print("   GET  /api/lstm/predict (Future Mood Prediction)")
    print("   GET  /api/lstm/history")
    print("   GET  /api/lstm/insights")
    app.run(debug=True, host="0.0.0.0", port=5000)
