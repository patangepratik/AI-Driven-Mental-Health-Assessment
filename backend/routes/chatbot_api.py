"""
Chatbot API – POST /api/chatbot
Accepts user message and returns NLP chatbot response.
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from flask import Blueprint, request, jsonify
from chatbot.chatbot import get_response

chatbot_bp = Blueprint("chatbot", __name__)


@chatbot_bp.route("/api/chatbot", methods=["POST"])
def chat():
    """
    Input:  { "message": "I feel anxious today" }
    Output: { "response": "...", "intent": "anxiety" }
    """
    data = request.get_json(force=True)
    user_msg = data.get("message", "").strip()

    if not user_msg:
        return jsonify({"error": "Message cannot be empty"}), 400

    result = get_response(user_msg)
    return jsonify(result)
