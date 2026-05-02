import os
import time
import json
import subprocess
from pathlib import Path

def should_retrain():
    """
    Kiểm tra xem có cần retrain model không
    - So sánh timestamp của model.pkl vs dataset
    - Nếu dataset mới hơn → cần retrain
    """
    model_path = "src/ml/model.pkl"
    dataset_path = "dataset/normalized_logs.json"
    
    # Nếu không có model → cần train
    if not os.path.exists(model_path):
        return True, "Model not found"
    
    # Nếu không có dataset → không train
    if not os.path.exists(dataset_path):
        return False, "No dataset"
    
    # So sánh timestamp
    model_time = os.path.getmtime(model_path)
    dataset_time = os.path.getmtime(dataset_path)
    
    if dataset_time > model_time:
        return True, f"Dataset updated {dataset_time - model_time:.0f}s ago"
    
    return False, "Model is up-to-date"

def auto_retrain():
    """
    Tự động retrain model nếu cần thiết
    """
    need_retrain, reason = should_retrain()
    
    if not need_retrain:
        print(f"⏭️  Skipping retrain: {reason}")
        return
    
    print(f"🔄 Retraining model: {reason}")
    
    # Kiểm tra xem dataset có đủ dữ liệu không
    try:
        with open("dataset/normalized_logs.json", "r", encoding="utf-8") as f:
            logs = json.load(f)
        
        if len(logs) < 5:
            print(f"⚠️  Dataset too small ({len(logs)} samples), skipping retrain")
            return
        
        print(f"📊 Training on {len(logs)} samples...")
        
    except Exception as e:
        print(f"⚠️  Cannot read dataset: {e}")
        return
    
    # Chạy training
    try:
        result = subprocess.run(
            ["python", "src/ml/train.py"],
            capture_output=True,
            text=True,
            timeout=60
        )
        
        if result.returncode == 0:
            print("✅ Model retrained successfully")
        else:
            print(f"⚠️  Retrain warning: {result.stderr}")
    
    except subprocess.TimeoutExpired:
        print("⚠️  Retrain timeout")
    except Exception as e:
        print(f"⚠️  Retrain failed: {e}")

if __name__ == "__main__":
    auto_retrain()
