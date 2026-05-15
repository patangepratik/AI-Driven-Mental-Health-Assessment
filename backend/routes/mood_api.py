"""
Mood & Assessment API
  POST /api/mood         – Save mood entry
  GET  /api/mood/history – Get user mood history  
  POST /api/assessment/save – Save assessment result
  GET  /api/assessment/history – Get user assessments
"""
import os, sqlite3, json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

mood_bp = Blueprint("mood", __name__)

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "mindguard.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@mood_bp.route("/api/mood", methods=["POST"])
@jwt_required()
def save_mood():
    user_id = get_jwt_identity()
    data = request.get_json(force=True)
    score = data.get("mood_score", 5)
    label = data.get("mood_label", "Neutral")
    notes = data.get("notes", "")

    conn = get_db()
    conn.execute(
        "INSERT INTO mood_history (user_id, mood_score, mood_label, notes) VALUES (?,?,?,?)",
        (user_id, score, label, notes)
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "Mood saved!", "mood_score": score, "mood_label": label}), 201


@mood_bp.route("/api/mood/history", methods=["GET"])
@jwt_required()
def mood_history():
    user_id = get_jwt_identity()
    limit = int(request.args.get("limit", 30))
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM mood_history WHERE user_id=? ORDER BY created_at DESC LIMIT ?",
        (user_id, limit)
    ).fetchall()
    conn.close()
    return jsonify({"history": [dict(r) for r in rows]})


@mood_bp.route("/api/assessment/save", methods=["POST"])
@jwt_required()
def save_assessment():
    user_id = get_jwt_identity()
    data = request.get_json(force=True)
    conn = get_db()
    conn.execute(
        """INSERT INTO assessments 
           (user_id, type, score, severity, prediction, symptoms, coping_tips)
           VALUES (?,?,?,?,?,?,?)""",
        (
            user_id,
            data.get("type", ""),
            data.get("score", 0),
            data.get("severity", ""),
            data.get("prediction", ""),
            json.dumps(data.get("symptoms", [])),
            json.dumps(data.get("coping_tips", []))
        )
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "Assessment saved!"}), 201


@mood_bp.route("/api/assessment/history", methods=["GET"])
@jwt_required()
def assessment_history():
    user_id = get_jwt_identity()
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM assessments WHERE user_id=? ORDER BY created_at DESC LIMIT 20",
        (user_id,)
    ).fetchall()
    conn.close()
    results = []
    for r in rows:
        d = dict(r)
        d["symptoms"] = json.loads(d.get("symptoms") or "[]")
        d["coping_tips"] = json.loads(d.get("coping_tips") or "[]")
        results.append(d)
    return jsonify({"assessments": results})


@mood_bp.route("/api/dashboard/stats", methods=["GET"])
@jwt_required()
def dashboard_stats():
    user_id = get_jwt_identity()
    conn = get_db()
    total_assessments = conn.execute(
        "SELECT COUNT(*) as c FROM assessments WHERE user_id=?", (user_id,)
    ).fetchone()["c"]
    latest = conn.execute(
        "SELECT * FROM assessments WHERE user_id=? ORDER BY created_at DESC LIMIT 1",
        (user_id,)
    ).fetchone()
    avg_mood = conn.execute(
        "SELECT AVG(mood_score) as avg FROM mood_history WHERE user_id=?", (user_id,)
    ).fetchone()["avg"]
    recent_moods = conn.execute(
        "SELECT mood_score, mood_label, created_at FROM mood_history WHERE user_id=? ORDER BY created_at DESC LIMIT 7",
        (user_id,)
    ).fetchall()
    conn.close()

    return jsonify({
        "total_assessments": total_assessments,
        "latest_assessment": dict(latest) if latest else None,
        "average_mood": round(avg_mood, 1) if avg_mood else None,
        "recent_moods": [dict(r) for r in recent_moods]
    })
