"""
NLP-based chatbot for mental health support.
Uses NLTK for tokenization and pattern matching with intent recognition.
"""
import random
import re
import nltk
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer

# Download required NLTK data
for pkg in ["punkt", "wordnet", "stopwords", "punkt_tab"]:
    try:
        nltk.download(pkg, quiet=True)
    except Exception:
        pass

lemmatizer = WordNetLemmatizer()

# ─────────────────────────────────────────────────────────
# Intent Patterns & Responses
# ─────────────────────────────────────────────────────────
INTENTS = [
    {
        "tag": "greeting",
        "patterns": ["hello", "hi", "hey", "good morning", "good evening", "howdy", "greetings", "sup", "what's up"],
        "responses": [
            "Hello! I'm MindGuard, your mental health companion. How are you feeling today? 💙",
            "Hi there! I'm here to support you. How can I help you today?",
            "Hey! I'm glad you're here. What's on your mind today?"
        ]
    },
    {
        "tag": "farewell",
        "patterns": ["bye", "goodbye", "see you", "take care", "later", "quit", "exit"],
        "responses": [
            "Take care of yourself! Remember, it's okay to ask for help. 💙",
            "Goodbye! You're doing great. Come back anytime you need support.",
            "See you soon! Remember to be kind to yourself today. 🌟"
        ]
    },
    {
        "tag": "depression",
        "patterns": ["depressed", "depression", "sad", "hopeless", "worthless", "empty", "no point",
                     "nothing matters", "dark thoughts", "feel nothing", "crying all the time",
                     "don't want to get out of bed", "no motivation", "suicidal"],
        "responses": [
            "I hear you, and I want you to know your feelings are valid. Depression is real and treatable. 💙 Have you considered speaking to a mental health professional? I can help you find one.",
            "It takes courage to share how you feel. You're not alone in this. Depression affects millions of people, and help is available. Would you like some coping strategies?",
            "I'm really sorry you're feeling this way. These feelings can feel overwhelming, but they can get better with support. Let's talk about what might help you right now."
        ]
    },
    {
        "tag": "anxiety",
        "patterns": ["anxious", "anxiety", "panic", "worried", "fear", "nervous", "racing heart",
                     "can't breathe", "overthinking", "stress", "tense", "restless", "panic attack",
                     "heart pounding", "shaking", "sweating"],
        "responses": [
            "Anxiety can feel really overwhelming. Try this: breathe in for 4 counts, hold for 4, breathe out for 4. Repeat 3 times. 🌬️ This activates your parasympathetic nervous system.",
            "I understand how difficult anxiety can be. You're safe right now. Let's focus on grounding: name 5 things you can see, 4 you can touch, 3 you can hear. 🌿",
            "Anxiety is your brain trying to protect you, even if it doesn't feel helpful. Would you like to try some calming techniques together?"
        ]
    },
    {
        "tag": "stress",
        "patterns": ["stressed", "stress", "overwhelmed", "too much", "can't cope", "burned out",
                     "exhausted", "pressure", "deadline", "work stress", "no time", "tired of everything"],
        "responses": [
            "Managing stress is so important. Try breaking tasks into smaller steps — just focus on ONE thing at a time. You've got this! 💪",
            "When we're overwhelmed, everything feels urgent. Let's slow down: what's the single most important thing you need to handle today?",
            "Stress signals that you care, but your wellbeing matters most. Try a 5-minute break — walk, stretch, or just breathe slowly. Small resets help."
        ]
    },
    {
        "tag": "insomnia",
        "patterns": ["can't sleep", "insomnia", "sleepless", "awake at night", "no sleep",
                     "keep waking up", "sleep problems", "night terrors", "nightmares"],
        "responses": [
            "Sleep troubles can worsen mental health. Try a consistent bedtime, no screens 1 hour before bed, and a cool, dark room. 🌙",
            "A sleep journal can help identify patterns. Also try progressive muscle relaxation — tense and release each muscle group from toes to head before sleeping.",
            "Difficulty sleeping is common with anxiety and depression. Have you tried the 4-7-8 breathing technique? Inhale 4s, hold 7s, exhale 8s."
        ]
    },
    {
        "tag": "coping",
        "patterns": ["how to cope", "coping strategies", "help me", "what can i do", "tips",
                     "advice", "suggestions", "feeling better", "improve", "manage"],
        "responses": [
            "Here are some evidence-based coping strategies: 🌿\n1. **Exercise** – Even a 10-min walk helps\n2. **Journaling** – Write your thoughts daily\n3. **Mindfulness** – 5 min of focused breathing\n4. **Social connection** – Talk to someone you trust\n5. **Sleep hygiene** – Keep a regular sleep schedule",
            "Try the STOP technique: **S**top what you're doing, **T**ake a breath, **O**bserve your thoughts and feelings, **P**roceed mindfully. It's a powerful reset!",
            "Remember: healing isn't linear. Small steps count. Try to do ONE positive thing for your mental health today — a walk, a call to a friend, or just drinking enough water. 💙"
        ]
    },
    {
        "tag": "professional_help",
        "patterns": ["therapist", "psychiatrist", "doctor", "professional help", "counselor",
                     "see someone", "get help", "find a doctor", "recommend", "treatment"],
        "responses": [
            "Seeking professional help is one of the bravest things you can do! 🌟 You can visit our **Doctors** page to find qualified mental health professionals near you.",
            "A mental health professional can provide personalized treatment. Our app has a list of psychiatrists, psychologists, and therapists — check the Doctors section!",
            "Therapy and medication can both be highly effective. I recommend visiting our Doctors page to find a specialist who suits your needs."
        ]
    },
    {
        "tag": "self_care",
        "patterns": ["self care", "wellness", "healthy habits", "exercise", "meditation",
                     "yoga", "healthy lifestyle", "diet", "nutrition", "routine"],
        "responses": [
            "Self-care is essential! 🌟 Try: morning sunlight, regular meals, 30 min of movement, limiting caffeine after 2 PM, and 7-9 hours of sleep.",
            "Building a self-care routine takes time. Start small — pick ONE habit to add this week. Consistency beats intensity every time!",
            "Mindfulness meditation has strong evidence for reducing anxiety and depression. Apps like Headspace or just 5 minutes of quiet breathing can help."
        ]
    },
    {
        "tag": "emergency",
        "patterns": ["want to die", "kill myself", "end my life", "suicide", "hurt myself",
                     "self harm", "cutting", "no reason to live"],
        "responses": [
            "⚠️ I'm very concerned about you right now. Please reach out for immediate help:\n\n📞 **iCall (India):** 9152987821\n📞 **Vandrevala Foundation:** 1860-2662-345\n📞 **iCall:** 022-25521111\n\nYou matter, and this feeling CAN get better. Please call now. 💙",
            "⚠️ Your life has value. Please contact a crisis helpline immediately:\n\n📞 **NIMHANS:** 080-46110007\n📞 **iCall:** 9152987821\n\nAre you safe right now? Please reach out to someone you trust."
        ]
    },
    {
        "tag": "thanks",
        "patterns": ["thank you", "thanks", "thank", "helpful", "great", "awesome", "good job"],
        "responses": [
            "You're welcome! I'm always here for you. 💙 Remember, every step toward wellness counts.",
            "I'm glad I could help! Take care of yourself — you deserve it. 🌟",
            "Anytime! Don't hesitate to come back whenever you need support. 💙"
        ]
    },
    {
        "tag": "about",
        "patterns": ["who are you", "what are you", "what is mindguard", "about you", "your name"],
        "responses": [
            "I'm MindGuard 🧠💙 — your AI-powered mental health companion. I can help you understand your emotions, suggest coping strategies, answer mental health questions, and connect you with professionals.",
            "I'm an AI chatbot designed to support your mental wellness journey. I'm not a replacement for professional help, but I'm here 24/7 to listen and guide you."
        ]
    },
    {
        "tag": "assessment",
        "patterns": ["test", "assessment", "quiz", "phq", "gad", "depression test", "anxiety test",
                     "mood test", "check my mood", "evaluate"],
        "responses": [
            "You can take our assessments from the navigation menu! We have:\n📋 **PHQ-9** – Depression screening\n📋 **GAD-7** – Anxiety screening\n😊 **Mood Test** – Quick emotional check-in\n\nEach takes only 2-3 minutes!",
            "Our assessment tools are clinically validated. Head to the Assessment section to take the PHQ-9 or GAD-7 test. Your results are private and help our AI give you better recommendations."
        ]
    },
    {
        "tag": "default",
        "patterns": [],
        "responses": [
            "I'm here to help with mental health support. Could you tell me more about how you're feeling? 💙",
            "I want to make sure I understand you. Are you feeling anxious, stressed, or low? Tell me more.",
            "Thank you for sharing. I'm listening — what's been on your mind lately?"
        ]
    }
]


def preprocess(text: str) -> list:
    """Tokenize and lemmatize input text."""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s']", "", text)
    tokens = word_tokenize(text)
    return [lemmatizer.lemmatize(t) for t in tokens]


def get_intent(user_input: str) -> dict:
    """Match user input to the best intent."""
    words = preprocess(user_input)
    best_intent = None
    best_score = 0

    for intent in INTENTS:
        if intent["tag"] == "default":
            continue
        score = 0
        for pattern_word in intent["patterns"]:
            pattern_tokens = preprocess(pattern_word)
            for pt in pattern_tokens:
                if pt in words:
                    score += 1
                # Substring matching for longer inputs
                for w in words:
                    if pt in w or w in pt:
                        score += 0.5
        if score > best_score:
            best_score = score
            best_intent = intent

    if best_score < 0.5:
        return next(i for i in INTENTS if i["tag"] == "default")
    return best_intent


def get_response(user_input: str) -> dict:
    """Get chatbot response for user input."""
    if not user_input or not user_input.strip():
        return {
            "response": "I'm here for you! Go ahead and tell me how you're feeling. 💙",
            "intent": "default"
        }

    intent = get_intent(user_input)
    response = random.choice(intent["responses"])
    return {
        "response": response,
        "intent": intent["tag"]
    }


# ─────────────────────────────────────────────────────────
# Quick test
# ─────────────────────────────────────────────────────────
if __name__ == "__main__":
    test_inputs = [
        "I feel so depressed and hopeless",
        "I'm having a panic attack",
        "I can't sleep at all",
        "How can I cope with stress?",
        "I want to die",
        "Hello there",
        "Thank you for helping me"
    ]
    for inp in test_inputs:
        result = get_response(inp)
        print(f"\nUser: {inp}")
        print(f"Bot [{result['intent']}]: {result['response'][:100]}...")
