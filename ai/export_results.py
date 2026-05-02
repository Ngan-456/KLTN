import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

import json
from ai.pipeline.analyze import analyze

def run_batch(input_file, output_file):
    with open(input_file, "r", encoding="utf-8") as f:
        logs = json.load(f)

    results = []

    for log in logs:
        res = analyze(log["clean_text"])
        results.append({
           "error_type": res.get("result", "unknown"),
"confidence": res.get("confidence", 0.0),
"source": res.get("source", "unknown"),
"suggestion": res.get("suggestion", "")
        })

    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    # Keep legacy report file for compatibility
    with open("results/reports.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print("DONE:", len(results))
    print("Saved: results/ai_analysis.json and results/reports.json")


# 👇 ADD CÁI NÀY
if __name__ == "__main__":
    run_batch(
        "results/ai_analysis_normalized.json",
        "results/ai_analysis.json"
    )