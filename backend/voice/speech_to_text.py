"""
Speech-to-Text using Google's Web Speech API via SpeechRecognition library.
Supports audio file upload (.wav, .mp3 via pydub) and microphone input.
"""
import io
import speech_recognition as sr


def transcribe_audio_file(audio_bytes: bytes, audio_format: str = "wav") -> dict:
    """
    Convert audio bytes to text.
    
    Args:
        audio_bytes: Raw audio data
        audio_format: 'wav' or 'webm' etc.
    Returns:
        dict with 'text' and 'success' keys
    """
    recognizer = sr.Recognizer()
    try:
        audio_file = io.BytesIO(audio_bytes)
        with sr.AudioFile(audio_file) as source:
            recognizer.adjust_for_ambient_noise(source, duration=0.3)
            audio_data = recognizer.record(source)
        text = recognizer.recognize_google(audio_data, language="en-IN")
        return {"success": True, "text": text}
    except sr.UnknownValueError:
        return {"success": False, "text": "", "error": "Could not understand audio. Please speak clearly."}
    except sr.RequestError as e:
        return {"success": False, "text": "", "error": f"Speech service error: {e}"}
    except Exception as e:
        return {"success": False, "text": "", "error": str(e)}


def transcribe_from_microphone(duration: int = 5) -> dict:
    """Record from microphone and transcribe (for testing)."""
    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        recognizer.adjust_for_ambient_noise(source)
        try:
            audio = recognizer.listen(source, timeout=duration)
            text = recognizer.recognize_google(audio, language="en-IN")
            return {"success": True, "text": text}
        except sr.WaitTimeoutError:
            return {"success": False, "text": "", "error": "No speech detected."}
        except sr.UnknownValueError:
            return {"success": False, "text": "", "error": "Could not understand audio."}
        except Exception as e:
            return {"success": False, "text": "", "error": str(e)}


if __name__ == "__main__":
    print("STT module loaded. Use transcribe_audio_file() or transcribe_from_microphone().")
