import json
from datetime import datetime
import os

def generate_html_report():
    """
    Tạo HTML report từ results/ai_analysis.json hoặc results/reports.json
    để tester dễ xem lỗi + gợi ý xử lý
    """
    
    json_path = None
    if os.path.exists("results/ai_analysis.json"):
        json_path = "results/ai_analysis.json"
    elif os.path.exists("results/reports.json"):
        json_path = "results/reports.json"

    if not json_path:
        print("⚠️ No AI JSON report found, skipping HTML generation")
        return

    with open(json_path, "r", encoding="utf-8") as f:
        results = json.load(f)
    
    # Tính thống kê
    total = len(results)
    by_source = {}
    by_error = {}
    
    for r in results:
        # Thống kê by source
        source = r.get("source", "unknown")
        by_source[source] = by_source.get(source, 0) + 1
        
        # Thống kê by error type
        error_type = r.get("error_type", "unknown")
        by_error[error_type] = by_error.get(error_type, 0) + 1
    
    # Tạo HTML
    html = f"""
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Error Analysis Report</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }}
        .header {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }}
        .header h1 {{
            font-size: 2.5em;
            margin-bottom: 10px;
        }}
        .header p {{
            font-size: 1.1em;
            opacity: 0.9;
        }}
        .stats {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }}
        .stat-card {{
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }}
        .stat-card h3 {{
            color: #667eea;
            font-size: 2em;
            margin: 10px 0;
        }}
        .stat-card p {{
            color: #666;
            font-size: 0.95em;
        }}
        .content {{
            padding: 30px;
        }}
        .section {{
            margin-bottom: 40px;
        }}
        .section h2 {{
            color: #333;
            border-bottom: 3px solid #667eea;
            padding-bottom: 10px;
            margin-bottom: 20px;
            font-size: 1.5em;
        }}
        .chart {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }}
        .chart-item {{
            background: #f8f9fa;
            padding: 15px;
            border-radius: 6px;
            border-left: 4px solid #667eea;
        }}
        .chart-item strong {{
            color: #333;
        }}
        .bar {{
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
            height: 25px;
            border-radius: 3px;
            margin-top: 8px;
            display: flex;
            align-items: center;
            padding-left: 10px;
            color: white;
            font-weight: bold;
            font-size: 0.9em;
        }}
        .results-table {{
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }}
        .results-table thead {{
            background: #667eea;
            color: white;
        }}
        .results-table th {{
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }}
        .results-table td {{
            padding: 12px 15px;
            border-bottom: 1px solid #eee;
        }}
        .results-table tbody tr:hover {{
            background: #f8f9fa;
        }}
        .badge {{
            display: inline-block;
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 500;
        }}
        .badge-ml {{
            background: #e3f2fd;
            color: #1976d2;
        }}
        .badge-heuristic {{
            background: #f3e5f5;
            color: #7b1fa2;
        }}
        .error-type {{
            color: #d32f2f;
            font-weight: 600;
        }}
        .suggestion {{
            color: #388e3c;
            font-size: 0.95em;
            padding: 8px;
            background: #f1f8e9;
            border-radius: 4px;
            margin-top: 5px;
        }}
        .confidence {{
            font-weight: 600;
        }}
        .confidence.high {{
            color: #388e3c;
        }}
        .confidence.medium {{
            color: #f57f17;
        }}
        .confidence.low {{
            color: #d32f2f;
        }}
        .footer {{
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #999;
            border-top: 1px solid #eee;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 AI Error Analysis Report</h1>
            <p>Tester Report - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <p>Tổng lỗi phân tích</p>
                <h3>{total}</h3>
            </div>
            <div class="stat-card">
                <p>ML Predictions</p>
                <h3>{by_source.get('ml', 0)}</h3>
            </div>
            <div class="stat-card">
                <p>Heuristic Fallback</p>
                <h3>{by_source.get('heuristic', 0)}</h3>
            </div>
        </div>
        
        <div class="content">
            <div class="section">
                <h2>📊 Phân tích theo loại lỗi</h2>
                <div class="chart">
    """
    
    max_count = max(by_error.values()) if by_error else 1
    for error_type, count in sorted(by_error.items(), key=lambda x: x[1], reverse=True):
        percentage = (count / total * 100) if total > 0 else 0
        bar_width = (count / max_count * 100) if max_count > 0 else 0
        html += f"""
                    <div class="chart-item">
                        <strong>{error_type}</strong>
                        <div class="bar" style="width: {bar_width}%">{count} ({percentage:.1f}%)</div>
                    </div>
        """
    
    html += """
                </div>
            </div>
            
            <div class="section">
                <h2>📋 Chi tiết từng lỗi</h2>
                <table class="results-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Loại lỗi</th>
                            <th>Độ tin cậy</th>
                            <th>Nguồn</th>
                            <th>Gợi ý khắc phục</th>
                        </tr>
                    </thead>
                    <tbody>
    """
    
    for idx, result in enumerate(results, 1):
        error_type = result.get("error_type", "unknown")
        confidence = result.get("confidence", 0.0)
        source = result.get("source", "unknown")
        suggestion = result.get("suggestion", "")
        
        # Xác định mức confidence
        if confidence >= 0.7:
            conf_class = "high"
        elif confidence >= 0.4:
            conf_class = "medium"
        else:
            conf_class = "low"
        
        # Xác định badge
        if source == "ml":
            badge = '<span class="badge badge-ml">ML</span>'
        else:
            badge = '<span class="badge badge-heuristic">Heuristic</span>'
        
        html += f"""
                        <tr>
                            <td>{idx}</td>
                            <td><span class="error-type">{error_type}</span></td>
                            <td><span class="confidence {conf_class}">{confidence:.1%}</span></td>
                            <td>{badge}</td>
                            <td><div class="suggestion">{suggestion}</div></td>
                        </tr>
        """
    
    html += """
                    </tbody>
                </table>
            </div>
        </div>
        
        <div class="footer">
            <p>Generated by AI Error Analysis Engine | Report Date: """ + datetime.now().strftime('%Y-%m-%d %H:%M:%S') + """</p>
        </div>
    </div>
</body>
</html>
    """
    
    # Lưu HTML
    output_path = "results/ai-analysis-report.html"
    os.makedirs("results", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(html)
    
    print(f"✅ HTML Report saved: {output_path}")

if __name__ == "__main__":
    generate_html_report()
