import joblib
from sklearn.metrics import classification_report
import json
import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model = joblib.load(os.path.join(BASE_DIR, "model.pkl"))
vectorizer = joblib.load(os.path.join(BASE_DIR, "vectorizer.pkl"))

with open(os.path.join(BASE_DIR, "../../dataset/normalized_logs.json"), "r", encoding="utf-8") as f:
    data = json.load(f)

df = pd.DataFrame(data)

X = vectorizer.transform(df["clean_text"])
y_true = df["error_type"]

y_pred = model.predict(X)

print(classification_report(y_true, y_pred))