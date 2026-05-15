"""
Voice API
  POST /api/voice/stt  – audio file → text
  POST /api/voice/tts  – text → base64 MP3 audio
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from flask import Blueprint, request, jsonify
from voice.text_to_speech import text_to_speech

voice_bp = Blueprint("voice", __name__)

# Try importing STT (needs pyaudio / portaudio which may not be installed)
try:
    from voice.speech_to_text import transcribe_audio_file
    STT_AVAILABLE = True
except ImportError:
    STT_AVAILABLE = False


@voice_bp.route("/api/voice/tts", methods=["POST"])
def tts():
    """
    Input:  { "text": "How are you feeling today?", "lang": "en" }
    Output: { "audio_base64": "...", "format": "mp3", "success": true }
    """
    data = request.get_json(force=True)
    text = data.get("text", "").strip()
    lang = data.get("lang", "en")

    if not text:
        return jsonify({"error": "Text is required"}), 400

    result = text_to_speech(text, lang=lang)
    return jsonify(result)


@voice_bp.route("/api/voice/stt", methods=["POST"])
def stt():
    """
    Input:  multipart/form-data with 'audio' file (.wav)
    Output: { "text": "...", "success": true }
    """
    if not STT_AVAILABLE:
        return jsonify({"success": False, "error": "STT not available on server. Use Web Speech API on frontend."}), 501

    if "audio" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    audio_file = request.files["audio"]
    audio_bytes = audio_file.read()
    result = transcribe_audio_file(audio_bytes)
    return jsonify(result)
