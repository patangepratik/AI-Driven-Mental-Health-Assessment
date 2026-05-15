"""
Prediction API – POST /api/predict
Runs symptoms + PHQ-9/GAD-7 scores through the ML model.
Uses lazy loading so the server starts instantly regardless of sklearn load time.
Now includes Emotional Intelligence Layer with personalized motivational messages.
"""
import os
import joblib
import numpy as np
import random
from flask import Blueprint, request, jsonify

prediction_bp = Blueprint("prediction", __name__)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "model")

# Lazy-loaded globals (loaded on first predict request)
_model = _le = _rf = _lr = _feature_cols = None
_models_loaded = False

def _load_models():
    global _model, _le, _rf, _lr, _feature_cols, _models_loaded
    if _models_loaded:
        return
    def _load(name):
        path = os.path.join(MODEL_DIR, name)
        return joblib.load(path) if os.path.exists(path) else None
    _model        = _load("mental_health_model.pkl")
    _le           = _load("label_encoder.pkl")
    _rf           = _load("random_forest_model.pkl")
    _lr           = _load("logistic_model.pkl")
    _feature_cols = _load("feature_cols.pkl")
    _models_loaded = True

SYMPTOM_COLS = [
    "sadness", "insomnia", "fatigue", "overthinking", "panic_attacks",
    "mood_swings", "irritability", "hopelessness", "concentration_issues",
    "social_withdrawal", "appetite_changes", "worthlessness",
    "loss_of_interest", "restlessness", "palpitations", "sweating",
    "trembling", "shortness_of_breath", "dizziness", "muscle_tension",
    "avoidance", "nightmares", "low_self_esteem", "emotional_numbness",
    "suicidal_thoughts"
]

SEVERITY_MAP = {
    "Depression": {
        "thresholds": [5, 10, 15, 20],
        "levels": ["Minimal", "Mild", "Moderate", "Moderately Severe", "Severe"],
        "key": "phq9_score"
    },
    "Anxiety": {
        "thresholds": [5, 10, 15],
        "levels": ["Minimal", "Mild", "Moderate", "Severe"],
        "key": "gad7_score"
    },
    "Stress": {
        "thresholds": [7, 14],
        "levels": ["Mild", "Moderate", "High"],
        "key": "phq9_score"
    },
    "Normal": {
        "thresholds": [],
        "levels": ["Healthy"],
        "key": "phq9_score"
    }
}

COPING_TIPS = {
    "Depression": [
        "Establish a daily routine with small achievable goals.",
        "Exercise for at least 30 minutes – it releases mood-lifting endorphins.",
        "Connect with supportive friends or family.",
        "Consider speaking to a therapist or psychiatrist.",
        "Limit alcohol and caffeine.",
        "Practice gratitude – write 3 things you're thankful for each day."
    ],
    "Anxiety": [
        "Practice deep breathing: 4-7-8 technique.",
        "Try progressive muscle relaxation.",
        "Limit caffeine and sugar intake.",
        "Engage in regular physical activity.",
        "Challenge anxious thoughts – ask 'Is this thought realistic?'",
        "Consider Cognitive Behavioural Therapy (CBT)."
    ],
    "Stress": [
        "Break tasks into smaller, manageable chunks.",
        "Take regular short breaks during work.",
        "Practice mindfulness or meditation for 10 minutes daily.",
        "Talk to someone you trust about your stress.",
        "Prioritize sleep – aim for 7-9 hours.",
        "Limit screen time before bed."
    ],
    "Normal": [
        "Keep up your healthy habits!",
        "Continue regular exercise and social connections.",
        "Practice preventive mental wellness – meditate or journal weekly.",
        "Check in with how you're feeling regularly."
    ]
}

# ─── Emotional Intelligence Layer ──────────────────────────────────────────────
# Warm, personalized motivational messages (not clinical)
EMOTIONAL_MESSAGES = {
    "Depression": [
        {
            "headline": "Hey, you did something brave today ❤️",
            "body": "Taking this test shows incredible courage. Don't be sad — someone out there is waiting for your smile 😊 You are loved more than you know.",
            "affirmation": "You are stronger than your hardest day. 💙",
            "emoji": "🌸"
        },
        {
            "headline": "You matter so much 💜",
            "body": "Even on the darkest nights, stars still shine — and so do you. This feeling is temporary, but your value is permanent. Let's take one small step together today.",
            "affirmation": "Every sunrise is a new beginning. 🌅",
            "emoji": "🌟"
        },
        {
            "headline": "It's okay to not be okay 🤗",
            "body": "Your feelings are valid and real. But please remember: this is a chapter, not the whole story. You have people who care, and we're here for you right now.",
            "affirmation": "The bravest thing you can do is keep going. 🦋",
            "emoji": "💕"
        }
    ],
    "Anxiety": [
        {
            "headline": "Take a deep breath — you're safe right now 🌬️",
            "body": "Anxiety lies to us sometimes. The truth is: you've survived every hard moment so far — that's 100% success rate! Let's breathe together and take it one moment at a time.",
            "affirmation": "This moment will pass. You are safe. 🕊️",
            "emoji": "🌊"
        },
        {
            "headline": "Your mind is working overtime 💙",
            "body": "Anxiety means your brain is trying to protect you, even when it overdoes it. You're not broken — you're human. Let's calm that inner storm together 🌤️",
            "affirmation": "Peace is just a few breaths away. 🧘",
            "emoji": "☁️"
        }
    ],
    "Stress": [
        {
            "headline": "You're carrying so much — let's lighten the load 🌿",
            "body": "Stress means you care deeply. But even the strongest trees need rain AND sunshine. Give yourself permission to pause, breathe, and just BE for a moment. You deserve it.",
            "affirmation": "Rest is not giving up. Rest is recharging. ⚡",
            "emoji": "🌿"
        },
        {
            "headline": "Hey superstar, even heroes take breaks 🦸",
            "body": "You've been pushing so hard and we see that! It's time to be kind to yourself. Even 5 minutes of calm can shift everything. You're doing amazing — truly.",
            "affirmation": "You don't have to do it all today. 🌙",
            "emoji": "✨"
        }
    ],
    "Normal": [
        {
            "headline": "You're absolutely glowing today! 🌟",
            "body": "Your mental wellness is in great shape! Keep nurturing yourself — you're proof that consistent self-care works. Share your light with someone who needs it today 😊",
            "affirmation": "Keep being the wonderful human you are! 🌈",
            "emoji": "🎉"
        },
        {
            "headline": "Look at you thriving! 🌺",
            "body": "Healthy mind, happy life — and you're living proof! We're celebrating YOU today. Remember this feeling and know you can always come back to it.",
            "affirmation": "You are enough, exactly as you are. 💚",
            "emoji": "🌻"
        }
    ]
}

DAILY_REVISIT_MESSAGES = [
    "Come back tomorrow and I'll be here for you 🌅",
    "Your journey matters. Check in again tomorrow 💙",
    "Every day is a new chance to feel better. See you tomorrow 🌸",
    "Small steps every day lead to big changes. Come back tomorrow 🦋",
    "You showed up today — that's huge! See you tomorrow 🌟"
]


def get_emotional_message(label: str) -> dict:
    """Return a random warm, friendly emotional intelligence message."""
    msgs = EMOTIONAL_MESSAGES.get(label, EMOTIONAL_MESSAGES["Normal"])
    return random.choice(msgs)


def get_severity(label: str, phq9: int, gad7: int) -> str:
    info = SEVERITY_MAP.get(label, SEVERITY_MAP["Normal"])
    score = phq9 if info["key"] == "phq9_score" else gad7
    levels = info["levels"]
    thresholds = info["thresholds"]
    for i, thresh in enumerate(thresholds):
        if score < thresh:
            return levels[i]
    return levels[-1]


@prediction_bp.route("/api/predict", methods=["POST"])
def predict():
    """
    Input JSON:
    {
      "symptoms": ["sadness", "insomnia", ...],   # list of symptom names
      "phq9_score": 12,                            # int 0-27
      "gad7_score": 8,                             # int 0-21
    }
    """
    # Load models on first request
    try:
        _load_models()
    except Exception as e:
        return jsonify({"error": f"Model loading failed: {e}. Run train_model.py first."}), 503

    if _model is None or _le is None:
        return jsonify({"error": "Model not found. Please run backend/model/train_model.py first."}), 503

    data = request.get_json(force=True)
    selected_symptoms = data.get("symptoms", [])
    phq9_score = int(data.get("phq9_score", 0))
    gad7_score = int(data.get("gad7_score", 0))

    # Build feature vector
    feat = [1 if s in selected_symptoms else 0 for s in SYMPTOM_COLS]
    feat.append(phq9_score)
    feat.append(gad7_score)

    X = np.array([feat])

    # Primary prediction
    pred_enc   = _model.predict(X)[0]
    pred_label = _le.inverse_transform([pred_enc])[0]
    confidence = float(max(_model.predict_proba(X)[0]))

    # Both model predictions
    rf_label = _le.inverse_transform(_rf.predict(X))[0] if _rf else pred_label
    lr_label = _le.inverse_transform(_lr.predict(X))[0] if _lr else pred_label

    severity = get_severity(pred_label, phq9_score, gad7_score)
    coping   = COPING_TIPS.get(pred_label, [])

    # ─── Emotional Intelligence Layer ──────────────────────
    emotional_msg = get_emotional_message(pred_label)
    revisit_msg   = random.choice(DAILY_REVISIT_MESSAGES)

    return jsonify({
        "prediction":    pred_label,
        "confidence":    round(confidence * 100, 1),
        "severity":      severity,
        "phq9_score":    phq9_score,
        "gad7_score":    gad7_score,
        "symptoms_count": len(selected_symptoms),
        "coping_tips":   coping,
        "model_comparison": {
            "random_forest":       rf_label,
            "logistic_regression": lr_label
        },
        # New: Emotional Intelligence Layer
        "emotional_message": emotional_msg,
        "daily_revisit_message": revisit_msg
    })
