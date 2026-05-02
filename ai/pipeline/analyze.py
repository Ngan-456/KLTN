from ml.predict import predict
from suggestion_engine import build_suggestion

CONFIDENCE_THRESHOLD = 0.7

def heuristic_fallback(text):
    text = text.lower()

    # Playwright error text thường chèn "Timeout: 5000ms" cho mọi expect locator,
    # nên không dùng "timeout" đơn thuần để phân loại.
    if "timeout exceeded" in text or "timed out" in text:
        return "timeout_error"

    if "expect(" in text or "tobevisible" in text or "tobehidden" in text or "tohaveurl" in text:
        return "assertion_error"

    if "element(s) not found" in text or "waitforselector" in text or "getby" in text:
        return "selector_error"

    if "locator" in text or "selector" in text:
        return "selector_error"

    return None

def analyze(text):
    ml = predict(text)
    confidence = ml.get("confidence", 0.0)
    result = ml.get("label", "unknown")
    source = "ml"

    if confidence < CONFIDENCE_THRESHOLD:
        fallback = heuristic_fallback(text)
        if fallback:
            result = fallback
            source = "heuristic"

    suggestion = build_suggestion(result, text, confidence)

    return {
        "result": result,
        "confidence": confidence,
        "source": source,
        "suggestion": suggestion
    }