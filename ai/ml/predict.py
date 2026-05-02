import os
import joblib
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model = joblib.load(os.path.join(BASE_DIR, "model.pkl"))
vectorizer = joblib.load(os.path.join(BASE_DIR, "vectorizer.pkl"))

def predict(text):
    if not text:
        return {
            "label": "unknown",
            "confidence": 0.0
        }

    X = vectorizer.transform([text])

    probs = model.predict_proba(X)[0]
    classes = model.classes_

    idx = int(np.argmax(probs))

    return {
        "label": str(classes[idx]),
        "confidence": float(probs[idx])
    }