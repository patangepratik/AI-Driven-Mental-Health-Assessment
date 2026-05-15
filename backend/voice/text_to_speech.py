"""
Text-to-Speech using Google Text-to-Speech (gTTS).
Returns base64-encoded MP3 audio for API transmission.
"""
import io
import base64
from gtts import gTTS


def text_to_speech(text: str, lang: str = "en", slow: bool = False) -> dict:
    """
    Convert text to speech audio.

    Args:
        text: Text to synthesize
        lang: Language code (default 'en')
        slow: Slower speech for clarity
    Returns:
        dict with 'audio_base64' (MP3) and 'success'
    """
    try:
        tts = gTTS(text=text, lang=lang, slow=slow)
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        audio_base64 = base64.b64encode(audio_buffer.read()).decode("utf-8")
        return {
            "success": True,
            "audio_base64": audio_base64,
            "format": "mp3"
        }
    except Exception as e:
        return {"success": False, "audio_base64": None, "error": str(e)}


def save_audio_file(text: str, filepath: str, lang: str = "en") -> bool:
    """Save TTS audio to file (for testing)."""
    try:
        tts = gTTS(text=text, lang=lang)
        tts.save(filepath)
        return True
    except Exception:
        return False


if __name__ == "__main__":
    result = text_to_speech("Hello! I am your mental health companion.")
    if result["success"]:
        print(f"✅ TTS successful. Base64 length: {len(result['audio_base64'])}")
    else:
        print(f"❌ TTS failed: {result['error']}")
