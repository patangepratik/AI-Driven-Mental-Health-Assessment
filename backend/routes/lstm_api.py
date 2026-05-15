"""
LSTM Future Mood Prediction API – Emotional Digital Twin
  POST /api/lstm/store    – Store daily mood data for LSTM training
  GET  /api/lstm/predict  – Predict future mood using LSTM patterns
  GET  /api/lstm/history  – Get user's stored emotional data
  GET  /api/lstm/insights – Get pattern insights

Uses a lightweight LSTM simulation for environments where TensorFlow is unavailable,
with full TensorFlow LSTM when available.
"""
import os, sqlite3, json, random
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import numpy as np

lstm_bp = Blueprint("lstm", __name__)

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "mindguard.db")

# ─── Try importing TensorFlow (optional) ───────────────────────────────────────
try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential, load_model
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "model", "lstm_mood_model.keras")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_lstm_tables():
    """Initialize LSTM-specific database tables."""
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS emotional_twin_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            date TEXT,
            mood_score REAL,
            mood_label TEXT,
            symptoms TEXT,
            prediction TEXT,
            phq9_score INTEGER DEFAULT 0,
            gad7_score INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
        CREATE TABLE IF NOT EXISTS lstm_predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            prediction_date TEXT,
            predicted_mood REAL,
            predicted_label TEXT,
            stress_probability REAL,
            confidence REAL,
            message TEXT,
            suggestions TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)
    conn.commit()
    conn.close()


# Initialize tables when module loads
try:
    init_lstm_tables()
except Exception:
    pass


# ─── Mood Label Encoder ─────────────────────────────────────────────────────────
MOOD_SCALE = {
    "Thriving": 9.0, "Good": 7.5, "Neutral": 5.0, "Low": 3.0, "Struggling": 1.5,
    "Normal": 8.0, "Anxiety": 4.0, "Depression": 2.0, "Stress": 3.5
}

STRESS_LABELS = ["Stress", "Anxiety", "Depression"]

PREDICTION_LABELS = ["Normal", "Anxiety", "Stress", "Depression"]


def score_to_label(score: float) -> str:
    if score >= 8.0:   return "Thriving"
    elif score >= 6.5: return "Good"
    elif score >= 4.5: return "Neutral"
    elif score >= 3.0: return "Low"
    else:              return "Struggling"


def label_to_score(label: str) -> float:
    return MOOD_SCALE.get(label, 5.0)


# ─── Lightweight LSTM Simulation (when TensorFlow not available) ─────────────
def _simulate_lstm_prediction(history: list) -> dict:
    """
    Pattern-based LSTM simulation using weighted moving average
    with trend detection. Provides realistic predictions without TensorFlow.
    """
    if not history:
        return _default_prediction()

    scores = [h["mood_score"] for h in history]
    recent = scores[-7:] if len(scores) >= 7 else scores

    # Weighted moving average (recent days weight more)
    weights = [0.5 ** (len(recent) - i - 1) for i in range(len(recent))]
    total_w = sum(weights)
    weighted_avg = sum(s * w for s, w in zip(recent, weights)) / total_w

    # Trend detection
    if len(recent) >= 3:
        trend = (recent[-1] - recent[-3]) / 3.0
    else:
        trend = 0.0

    # Volatility
    if len(recent) >= 2:
        diffs = [abs(recent[i] - recent[i-1]) for i in range(1, len(recent))]
        volatility = sum(diffs) / len(diffs)
    else:
        volatility = 0.0

    # Predict next day
    predicted = weighted_avg + (trend * 0.5)
    predicted = max(1.0, min(10.0, predicted))

    # Add slight regression to mean
    predicted = predicted * 0.85 + 5.0 * 0.15

    # Stress probability based on score and trend
    stress_prob = max(0.0, min(1.0, (1 - (predicted / 10.0)) * 0.8 + (volatility / 10.0) * 0.2))

    # Confidence based on data points
    confidence = min(0.95, 0.4 + len(scores) * 0.05)

    predicted_label = score_to_label(predicted)

    # Generate contextual message
    tomorrow = (datetime.now() + timedelta(days=1)).strftime("%A")
    messages = _generate_prediction_message(predicted, stress_prob, trend, tomorrow)

    return {
        "predicted_mood_score": round(predicted, 1),
        "predicted_label": predicted_label,
        "stress_probability": round(stress_prob * 100, 1),
        "confidence": round(confidence * 100, 1),
        "prediction_for": tomorrow,
        "trend": "improving" if trend > 0.2 else ("declining" if trend < -0.2 else "stable"),
        "volatility": round(volatility, 2),
        "data_points_used": len(scores),
        "message": messages["main"],
        "suggestions": messages["suggestions"],
        "next_7_days": _predict_7_days(predicted, trend, volatility)
    }


def _predict_7_days(start_score: float, trend: float, volatility: float) -> list:
    """Predict mood scores for the next 7 days."""
    predictions = []
    score = start_score
    for i in range(7):
        day_trend = trend * (0.9 ** i)  # Trend fades over time
        noise = random.uniform(-volatility * 0.3, volatility * 0.3)
        score = score + day_trend * 0.3 + noise
        score = max(1.0, min(10.0, score))
        score = score * 0.9 + 5.0 * 0.1  # Regression to mean
        date = (datetime.now() + timedelta(days=i+1)).strftime("%Y-%m-%d")
        predictions.append({
            "date": date,
            "day": (datetime.now() + timedelta(days=i+1)).strftime("%a"),
            "predicted_score": round(score, 1),
            "predicted_label": score_to_label(score)
        })
    return predictions


def _generate_prediction_message(score: float, stress_prob: float, trend: float, tomorrow: str) -> dict:
    """Generate warm, empathetic prediction messages."""
    if score >= 7.5:
        main = f"🌟 Great news! You're likely to feel wonderful on {tomorrow}. Keep up those positive habits!"
        suggestions = [
            "Maintain your current routines — they're working! 🌿",
            "Share your positive energy with someone you love 💙",
            "Maybe try something new and exciting tomorrow! 🎯"
        ]
    elif score >= 5.5:
        main = f"😊 Your {tomorrow} looks balanced and okay. Some good moments await you!"
        suggestions = [
            "Start your morning with 5 minutes of gratitude journaling 📓",
            "A short walk in nature can boost your mood significantly 🌳",
            "Connect with a friend — even a quick message helps! 💬"
        ]
    elif score >= 4.0:
        if stress_prob > 0.5:
            main = f"⚠️ You may feel stressed on {tomorrow}. Let's prepare with calming strategies today!"
        else:
            main = f"💙 You might experience some emotional lows on {tomorrow}. That's okay — we can prepare!"
        suggestions = [
            "Try the 4-4-4 breathing exercise tonight before sleep 🧘",
            "Avoid overcommitting tomorrow — protect your energy 🛡️",
            "Listen to calming music to center yourself 🎵",
            "Reach out to someone you trust if things feel heavy 🤗"
        ]
    else:
        main = f"💜 {tomorrow} might be challenging, but you've handled hard days before. You've got this!"
        suggestions = [
            "Plan one small, kind thing for yourself tomorrow 🌸",
            "Our AI chatbot is here 24/7 if you need to talk 💬",
            "Gentle exercise like a short walk can shift your mood ⬆️",
            "Remember: every storm passes. This will too 🌈",
            "Consider reaching out to a counselor this week 🏥"
        ]

    if trend > 0.3:
        main += " Your trend is improving — keep going! 📈"
    elif trend < -0.3:
        main += " I see your mood has been dipping — let's turn that around! 💪"

    return {"main": main, "suggestions": suggestions}


def _default_prediction() -> dict:
    tomorrow = (datetime.now() + timedelta(days=1)).strftime("%A")
    return {
        "predicted_mood_score": 5.5,
        "predicted_label": "Neutral",
        "stress_probability": 30.0,
        "confidence": 20.0,
        "prediction_for": tomorrow,
        "trend": "stable",
        "volatility": 0.0,
        "data_points_used": 0,
        "message": f"🌅 Not enough data yet to predict {tomorrow}. Start logging daily to unlock your Emotional Digital Twin!",
        "suggestions": [
            "Log your mood daily to enable future predictions 📊",
            "Take the full assessment for better insights 🧠",
            "The more data, the smarter your predictions get! 🤖"
        ],
        "next_7_days": []
    }


# ─── TensorFlow LSTM Model (when available) ─────────────────────────────────
def _build_lstm_model(seq_len: int = 7, features: int = 1):
    """Build a simple LSTM model for mood prediction."""
    model = Sequential([
        LSTM(64, input_shape=(seq_len, features), return_sequences=True),
        Dropout(0.2),
        LSTM(32, return_sequences=False),
        Dropout(0.2),
        Dense(16, activation='relu'),
        Dense(1, activation='sigmoid')
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model


def _train_lstm(user_data: list) -> dict:
    """Train LSTM model on user's historical data."""
    if not TF_AVAILABLE or len(user_data) < 14:
        return _simulate_lstm_prediction(user_data)

    try:
        scores = np.array([d["mood_score"] for d in user_data]) / 10.0
        SEQ_LEN = 7

        X, y = [], []
        for i in range(len(scores) - SEQ_LEN):
            X.append(scores[i:i+SEQ_LEN].reshape(SEQ_LEN, 1))
            y.append(scores[i+SEQ_LEN])

        if len(X) < 3:
            return _simulate_lstm_prediction(user_data)

        X, y = np.array(X), np.array(y)
        model = _build_lstm_model(SEQ_LEN)
        model.fit(X, y, epochs=30, batch_size=1, verbose=0)
        model.save(MODEL_PATH)

        last_seq = scores[-SEQ_LEN:].reshape(1, SEQ_LEN, 1)
        predicted_norm = float(model.predict(last_seq, verbose=0)[0][0])
        predicted = predicted_norm * 10.0

        trend = float(scores[-1] - scores[-3]) if len(scores) >= 3 else 0.0
        stress_prob = max(0.0, min(1.0, 1.0 - predicted_norm))
        confidence = min(0.95, 0.5 + len(user_data) * 0.02)

        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%A")
        messages = _generate_prediction_message(predicted, stress_prob, trend, tomorrow)

        return {
            "predicted_mood_score": round(predicted, 1),
            "predicted_label": score_to_label(predicted),
            "stress_probability": round(stress_prob * 100, 1),
            "confidence": round(confidence * 100, 1),
            "prediction_for": tomorrow,
            "trend": "improving" if trend > 0.02 else ("declining" if trend < -0.02 else "stable"),
            "data_points_used": len(user_data),
            "message": messages["main"],
            "suggestions": messages["suggestions"],
            "next_7_days": _predict_7_days(predicted, trend * 10, 0.5),
            "model_type": "LSTM (TensorFlow)"
        }
    except Exception as e:
        return _simulate_lstm_prediction(user_data)


# ─── API Routes ──────────────────────────────────────────────────────────────

@lstm_bp.route("/api/lstm/store", methods=["POST"])
@jwt_required()
def store_emotional_data():
    """Store daily emotional data for the Digital Twin."""
    user_id = get_jwt_identity()
    data = request.get_json(force=True)

    today = datetime.now().strftime("%Y-%m-%d")
    mood_score = float(data.get("mood_score", 5.0))
    mood_label = data.get("mood_label", "Neutral")
    symptoms = json.dumps(data.get("symptoms", []))
    prediction = data.get("prediction", "Normal")
    phq9 = int(data.get("phq9_score", 0))
    gad7 = int(data.get("gad7_score", 0))

    conn = get_db()
    # Upsert: one entry per day per user
    existing = conn.execute(
        "SELECT id FROM emotional_twin_data WHERE user_id=? AND date=?",
        (user_id, today)
    ).fetchone()

    if existing:
        conn.execute(
            """UPDATE emotional_twin_data SET mood_score=?, mood_label=?, symptoms=?,
               prediction=?, phq9_score=?, gad7_score=? WHERE id=?""",
            (mood_score, mood_label, symptoms, prediction, phq9, gad7, existing["id"])
        )
    else:
        conn.execute(
            """INSERT INTO emotional_twin_data
               (user_id, date, mood_score, mood_label, symptoms, prediction, phq9_score, gad7_score)
               VALUES (?,?,?,?,?,?,?,?)""",
            (user_id, today, mood_score, mood_label, symptoms, prediction, phq9, gad7)
        )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Emotional data stored! Your Digital Twin is learning 🤖",
        "date": today,
        "mood_score": mood_score
    }), 201


@lstm_bp.route("/api/lstm/predict", methods=["GET"])
@jwt_required()
def predict_future_mood():
    """Predict future mood using LSTM model."""
    user_id = get_jwt_identity()

    conn = get_db()
    rows = conn.execute(
        """SELECT date, mood_score, mood_label, prediction, phq9_score, gad7_score
           FROM emotional_twin_data WHERE user_id=? ORDER BY date ASC LIMIT 60""",
        (user_id,)
    ).fetchall()
    conn.close()

    history = [dict(r) for r in rows]

    if TF_AVAILABLE and len(history) >= 14:
        result = _train_lstm(history)
        result["model_type"] = "LSTM (TensorFlow)"
    else:
        result = _simulate_lstm_prediction(history)
        result["model_type"] = "Pattern Analysis (LSTM Simulation)"

    # Store prediction
    try:
        conn = get_db()
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        conn.execute(
            """INSERT INTO lstm_predictions
               (user_id, prediction_date, predicted_mood, predicted_label,
                stress_probability, confidence, message, suggestions)
               VALUES (?,?,?,?,?,?,?,?)""",
            (
                user_id, tomorrow,
                result["predicted_mood_score"],
                result["predicted_label"],
                result["stress_probability"],
                result["confidence"],
                result["message"],
                json.dumps(result["suggestions"])
            )
        )
        conn.commit()
        conn.close()
    except Exception:
        pass

    return jsonify(result)


@lstm_bp.route("/api/lstm/history", methods=["GET"])
@jwt_required()
def lstm_history():
    """Get user's emotional twin data history."""
    user_id = get_jwt_identity()
    limit = int(request.args.get("limit", 30))

    conn = get_db()
    rows = conn.execute(
        """SELECT date, mood_score, mood_label, prediction, phq9_score, gad7_score, created_at
           FROM emotional_twin_data WHERE user_id=? ORDER BY date DESC LIMIT ?""",
        (user_id, limit)
    ).fetchall()
    conn.close()

    history = []
    for r in rows:
        d = dict(r)
        history.append(d)

    return jsonify({
        "history": history,
        "total_entries": len(history),
        "tf_available": TF_AVAILABLE
    })


@lstm_bp.route("/api/lstm/insights", methods=["GET"])
@jwt_required()
def lstm_insights():
    """Get pattern insights from emotional twin data."""
    user_id = get_jwt_identity()

    conn = get_db()
    rows = conn.execute(
        """SELECT date, mood_score, mood_label, prediction
           FROM emotional_twin_data WHERE user_id=? ORDER BY date ASC""",
        (user_id,)
    ).fetchall()
    conn.close()

    data = [dict(r) for r in rows]

    if not data:
        return jsonify({
            "insights": [],
            "message": "Start logging daily to unlock personalized insights! 🔮",
            "streak": 0,
            "best_day": None,
            "worst_day": None
        })

    scores = [d["mood_score"] for d in data]
    avg_score = sum(scores) / len(scores)
    best = max(data, key=lambda x: x["mood_score"])
    worst = min(data, key=lambda x: x["mood_score"])

    # Calculate streak
    streak = 0
    today = datetime.now().date()
    for i in range(len(data) - 1, -1, -1):
        entry_date = datetime.strptime(data[i]["date"], "%Y-%m-%d").date()
        expected = today - timedelta(days=streak)
        if entry_date == expected:
            streak += 1
        else:
            break

    # Trend over last 7 days
    recent = scores[-7:] if len(scores) >= 7 else scores
    trend_direction = "improving" if (recent[-1] > recent[0]) else ("declining" if recent[-1] < recent[0] else "stable")

    # Most common prediction
    from collections import Counter
    prediction_counts = Counter(d["prediction"] for d in data)
    most_common = prediction_counts.most_common(1)[0][0] if prediction_counts else "Normal"

    insights = []
    if avg_score >= 7:
        insights.append({"type": "positive", "text": f"Your average mood is {avg_score:.1f}/10 — you're thriving! 🌟"})
    elif avg_score >= 5:
        insights.append({"type": "neutral", "text": f"Your average mood is {avg_score:.1f}/10 — balanced and stable 😊"})
    else:
        insights.append({"type": "concern", "text": f"Your average mood is {avg_score:.1f}/10 — let's work on lifting this 💙"})

    if streak >= 7:
        insights.append({"type": "achievement", "text": f"🔥 {streak}-day streak! You're committed to your wellness!"})
    elif streak >= 3:
        insights.append({"type": "positive", "text": f"✨ {streak}-day check-in streak — keep it going!"})

    if trend_direction == "improving":
        insights.append({"type": "positive", "text": "📈 Your mood trend is improving over the past week!"})
    elif trend_direction == "declining":
        insights.append({"type": "concern", "text": "📉 Your mood has been declining — let's address this together."})

    return jsonify({
        "insights": insights,
        "streak": streak,
        "total_entries": len(data),
        "average_score": round(avg_score, 1),
        "trend": trend_direction,
        "best_day": best,
        "worst_day": worst,
        "most_common_state": most_common,
        "tf_available": TF_AVAILABLE
    })
