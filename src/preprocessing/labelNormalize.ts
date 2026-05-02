export function normalizeLabel(label: string, cleanText: string): string {
  const text = cleanText.toLowerCase();
  const raw = (label || "").toLowerCase();

  const ALLOWED_LABELS = [
    "assertion_error",
    "selector_error",
    "navigation_error",
    "timeout_error",
    "visibility_error",
    "state_error",
    "auth_error",
  ];

  const LABEL_MAP: Record<string, string> = {
    selection_error: "selector_error",
    format_error: "assertion_error",
    length_error: "assertion_error",
    input_validation_error: "assertion_error",
  };

  //  2. ASSERTION 
  if (text.includes("expect(")) {
    if (text.includes("tohaveurl")) return "navigation_error";
    if (text.includes("tobevisible") || text.includes("tobehidden"))
      return "visibility_error";
    if (text.includes("tobeenabled") || text.includes("tobedisabled"))
      return "state_error";

    // ⚠️ nếu có "element not found" trong expect
    // if (text.includes("element(s) not found")) return "selector_error";

    return "assertion_error";
  }

  // 3. AUTH
  if (
    text.includes("unauthorized") ||
    text.includes("401") ||
    text.includes("forbidden") ||
    text.includes("login failed")
  ) {
    return "auth_error";
  }
  if (text.includes("waitforurl")) {
    return "navigation_error";
  }
  //  4. SELECTOR (ưu tiên cao hơn)
  if (
    text.includes("element(s) not found") ||
    text.includes("strict mode violation") ||
    text.includes("waitforselector") ||
    text.includes("locator.click") ||
    text.includes("getby") ||
    text.includes("waiting for locator") ||
    text.includes("locator(") ||
    text.includes("waiting for element")
  ) {
    return "selector_error";
  }

  // 5. Normalize raw label nếu hợp lệ
  if (raw && LABEL_MAP[raw]) return LABEL_MAP[raw];
  if (raw && ALLOWED_LABELS.includes(raw)) return raw;

  // 5. RAW fallback

  // 6. TIMEOUT fallback
  if (text.includes("test timeout") || text.includes("test timeout of")) {
    return "timeout_error";
  }
  return "other_error";
}
