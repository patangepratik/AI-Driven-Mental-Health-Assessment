"""
Doctors API – GET /api/doctors?condition=Depression
Returns doctor recommendations filtered by condition.
"""
import os, csv
from flask import Blueprint, request, jsonify

doctors_bp = Blueprint("doctors", __name__)

DOCTORS_CSV = os.path.join(os.path.dirname(__file__), "..", "dataset", "doctors.csv")


def load_doctors():
    doctors = []
    try:
        with open(DOCTORS_CSV, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                doctors.append(dict(row))
    except FileNotFoundError:
        pass
    return doctors


@doctors_bp.route("/api/doctors", methods=["GET"])
def get_doctors():
    """
    Query params:
      condition  – Depression | Anxiety | Stress | Normal (optional)
      location   – city name substring (optional)
    """
    condition = request.args.get("condition", "").strip()
    location  = request.args.get("location", "").strip().lower()

    doctors = load_doctors()

    if condition:
        # Include doctors matching condition OR "Normal" (general wellness)
        filtered = [d for d in doctors if
                    d.get("condition", "").lower() == condition.lower()
                    or d.get("condition", "").lower() == "normal"]
    else:
        filtered = doctors

    if location:
        filtered = [d for d in filtered if location in d.get("location", "").lower()]

    return jsonify({"doctors": filtered, "count": len(filtered)})
