def build_suggestion(error_type: str, text: str, confidence: float = 0.0):
    """
    Hybrid Suggestion Engine

    - confidence >= 0.7 → gợi ý cụ thể (actionable, có hướng fix rõ ràng)
    - confidence < 0.7 → cảnh báo (tránh đưa sai giải pháp)

    Có phân tích keyword + pattern từ log để tăng độ "thông minh"
    """

    text_lower = text.lower()

    # =========================
    # 🔍 KEYWORD EXTRACTION
    # =========================
    keywords = set()

    if "click" in text_lower:
        keywords.add("click")

    if "url" in text_lower or "navigation" in text_lower:
        keywords.add("url")

    if "selector" in text_lower or "locator" in text_lower:
        keywords.add("selector")

    if "timeout" in text_lower:
        keywords.add("timeout")

    if "not found" in text_lower:
        keywords.add("not_found")

    if "strict mode violation" in text_lower:
        keywords.add("multiple")

    if "received" in text_lower and "expected" in text_lower:
        keywords.add("mismatch")

    if "hidden" in text_lower:
        keywords.add("hidden")

    if "visible" in text_lower:
        keywords.add("visible")

    if "disabled" in text_lower:
        keywords.add("disabled")

    # =========================
    # 🎯 HIGH CONFIDENCE
    # =========================
    if confidence >= 0.7:

        # -------- TIMEOUT --------
        if error_type == "timeout_error":
            if "click" in keywords:
                return "Timeout khi click → đảm bảo element sẵn sàng trước khi click: await page.waitForSelector(selector, { state: 'visible' }); await page.click(selector);"

            if "selector" in keywords:
                return "Timeout selector → element có thể chưa render → dùng await page.locator(selector).waitFor({ timeout: 10000 });"

            return "Timeout tổng quát → tăng timeout hoặc kiểm tra network/API chậm: expect(locator).toBeVisible({ timeout: 10000 });"


        # -------- SELECTOR --------
        if error_type == "selector_error":
            if "multiple" in keywords:
                return "Selector trả về nhiều phần tử → cần định danh duy nhất bằng .first(), .nth() hoặc filter({ hasText })"

            if "not_found" in keywords:
                return "Không tìm thấy element → kiểm tra selector hoặc chờ render bằng waitForSelector()"

            return "Selector không ổn định → nên dùng getByRole(), getByTestId() thay vì CSS thuần"


        # -------- ASSERTION --------
        if error_type == "assertion_error":
            if "mismatch" in keywords:
                return "Expected ≠ Actual → kiểm tra dữ liệu backend hoặc UI binding, dùng console.log(actual) để debug"

            if "url" in keywords:
                return "Assertion URL sai → kiểm tra navigation flow hoặc thiếu await khi chuyển trang"

            return "Assertion thất bại → kiểm tra lại expected value hoặc logic test"


        # -------- NAVIGATION --------
        if error_type == "navigation_error":
            return "Không chuyển trang → có thể thiếu await click hoặc redirect chưa xảy ra → dùng await page.waitForURL()"


        # -------- VISIBILITY --------
        if error_type == "visibility_error":
            if "hidden" in keywords:
                return "Element đang hidden → kiểm tra điều kiện hiển thị hoặc animation chưa hoàn tất"

            if "visible" in keywords and "multiple" in keywords:
                return "Nhiều element match selector → gây lỗi strict mode → cần refine selector"

            return "Lỗi visibility → kiểm tra UI state hoặc timing render"


        # -------- STATE --------
        if error_type == "state_error":
            if "disabled" in keywords:
                return "Element bị disabled → kiểm tra điều kiện enable (form validation, state)"

            return "State không hợp lệ → kiểm tra logic enable/disable hoặc data input"


        return "Lỗi chưa xác định rõ → cần debug step-by-step và xem log chi tiết"


    # =========================
    # ⚠️ LOW CONFIDENCE
    # =========================
    else:

        if error_type == "timeout_error":
            return "⚠️ Có dấu hiệu timeout → có thể do element chưa render hoặc mạng chậm"

        if error_type == "selector_error":
            return "⚠️ Có thể selector không chính xác hoặc UI đã thay đổi"

        if error_type == "assertion_error":
            return "⚠️ Kết quả không khớp mong đợi → cần kiểm tra lại dữ liệu hoặc logic test"

        if error_type == "navigation_error":
            return "⚠️ Có thể chưa xảy ra navigation → cần kiểm tra flow chuyển trang"

        if error_type == "visibility_error":
            return "⚠️ Element có thể chưa hiển thị đúng thời điểm"

        if error_type == "state_error":
            return "⚠️ Trạng thái element không đúng → cần kiểm tra điều kiện UI"

        return "⚠️ Không đủ độ tin cậy để đưa ra gợi ý cụ thể → cần kiểm tra thủ công"