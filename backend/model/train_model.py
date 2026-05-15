# -*- coding: utf-8 -*-
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
"""
Generate synthetic mental health dataset and train ML models.
Saves models as PKL files ready for API use.
"""
import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
import joblib

# ─────────────────────────────────────────────────────────
# 1. Generate Synthetic Dataset
# ─────────────────────────────────────────────────────────
np.random.seed(42)
N = 800

symptom_cols = [
    "sadness", "insomnia", "fatigue", "overthinking", "panic_attacks",
    "mood_swings", "irritability", "hopelessness", "concentration_issues",
    "social_withdrawal", "appetite_changes", "worthlessness",
    "loss_of_interest", "restlessness", "palpitations",
    "sweating", "trembling", "shortness_of_breath", "dizziness",
    "muscle_tension", "avoidance", "nightmares", "low_self_esteem",
    "emotional_numbness", "suicidal_thoughts"
]

records = []

def make_record(label):
    r = {}
    if label == "Depression":
        for s in symptom_cols:
            if s in ["sadness","hopelessness","loss_of_interest","worthlessness",
                     "emotional_numbness","suicidal_thoughts","social_withdrawal",
                     "insomnia","fatigue","appetite_changes"]:
                r[s] = np.random.binomial(1, 0.78)
            else:
                r[s] = np.random.binomial(1, 0.18)
        r["phq9_score"] = np.random.randint(10, 27)
        r["gad7_score"] = np.random.randint(3, 12)
    elif label == "Anxiety":
        for s in symptom_cols:
            if s in ["panic_attacks","restlessness","palpitations","sweating",
                     "trembling","shortness_of_breath","dizziness","muscle_tension",
                     "avoidance","overthinking"]:
                r[s] = np.random.binomial(1, 0.80)
            else:
                r[s] = np.random.binomial(1, 0.15)
        r["phq9_score"] = np.random.randint(3, 12)
        r["gad7_score"] = np.random.randint(10, 21)
    elif label == "Stress":
        for s in symptom_cols:
            if s in ["irritability","concentration_issues","mood_swings",
                     "fatigue","insomnia","overthinking","muscle_tension","nightmares"]:
                r[s] = np.random.binomial(1, 0.70)
            else:
                r[s] = np.random.binomial(1, 0.20)
        r["phq9_score"] = np.random.randint(5, 15)
        r["gad7_score"] = np.random.randint(5, 14)
    else:  # Normal
        for s in symptom_cols:
            r[s] = np.random.binomial(1, 0.08)
        r["phq9_score"] = np.random.randint(0, 6)
        r["gad7_score"] = np.random.randint(0, 6)
    r["label"] = label
    return r

labels = ["Depression"] * 200 + ["Anxiety"] * 200 + ["Stress"] * 200 + ["Normal"] * 200
for lbl in labels:
    records.append(make_record(lbl))

df = pd.DataFrame(records)
df = df.sample(frac=1, random_state=42).reset_index(drop=True)

dataset_path = os.path.join(os.path.dirname(__file__), "..", "dataset", "mental_health_dataset.csv")
os.makedirs(os.path.dirname(dataset_path), exist_ok=True)
df.to_csv(dataset_path, index=False)
print(f"[OK] Dataset saved: {os.path.abspath(dataset_path)} ({len(df)} rows)")

# ─────────────────────────────────────────────────────────
# 2. Prepare Features & Labels
# ─────────────────────────────────────────────────────────
feature_cols = symptom_cols + ["phq9_score", "gad7_score"]
X = df[feature_cols].values
y = df["label"].values

le = LabelEncoder()
y_enc = le.fit_transform(y)

X_train, X_test, y_train, y_test = train_test_split(X, y_enc, test_size=0.2, random_state=42, stratify=y_enc)

# ─────────────────────────────────────────────────────────
# 3. Train Random Forest
# ─────────────────────────────────────────────────────────
rf = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=10)
rf.fit(X_train, y_train)
rf_preds = rf.predict(X_test)
rf_acc = accuracy_score(y_test, rf_preds)
print(f"\n[RF] Random Forest Accuracy: {rf_acc:.4f}")
print(classification_report(y_test, rf_preds, target_names=le.classes_))

# ─────────────────────────────────────────────────────────
# 4. Train Logistic Regression
# ─────────────────────────────────────────────────────────
lr = LogisticRegression(max_iter=1000, random_state=42)
lr.fit(X_train, y_train)
lr_preds = lr.predict(X_test)
lr_acc = accuracy_score(y_test, lr_preds)
print(f"\n[LR] Logistic Regression Accuracy: {lr_acc:.4f}")
print(classification_report(y_test, lr_preds, target_names=le.classes_))

# ─────────────────────────────────────────────────────────
# 5. Save Best Model
# ─────────────────────────────────────────────────────────
best_model = rf if rf_acc >= lr_acc else lr
best_name = "Random Forest" if rf_acc >= lr_acc else "Logistic Regression"
print(f"\n[BEST] Best Model: {best_name} (accuracy={max(rf_acc, lr_acc):.4f})")

model_dir = os.path.join(os.path.dirname(__file__))
os.makedirs(model_dir, exist_ok=True)

joblib.dump(best_model, os.path.join(model_dir, "mental_health_model.pkl"))
joblib.dump(lr, os.path.join(model_dir, "logistic_model.pkl"))
joblib.dump(rf, os.path.join(model_dir, "random_forest_model.pkl"))
joblib.dump(le, os.path.join(model_dir, "label_encoder.pkl"))
joblib.dump(feature_cols, os.path.join(model_dir, "feature_cols.pkl"))

print(f"[OK] Models saved in: {os.path.abspath(model_dir)}")
print("   mental_health_model.pkl (best)")
print("   logistic_model.pkl")
print("   random_forest_model.pkl")
print("   label_encoder.pkl")
print("   feature_cols.pkl")
