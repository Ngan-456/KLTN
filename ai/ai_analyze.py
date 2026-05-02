import argparse
import json
import sys
from .pipeline.analyze import analyze

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="Analyze error text with AI pipeline and return JSON.")
    parser.add_argument("--text", required=True, help="Error text to analyze")

    args = parser.parse_args()
    result = analyze(args.text)
    print(json.dumps(result, ensure_ascii=False), flush=True)
