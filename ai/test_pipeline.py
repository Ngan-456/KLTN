from pipeline.analyze import analyze

tests = [
    "expect(received).toBe(expected) failed",
    "locator not found error",
    "TimeoutError: page.click failed after 3000ms",
]

for t in tests:
    result = analyze(t)
    print("\nINPUT:", t)
    print("OUTPUT:", result)