import json
from pathlib import Path
from typing import List, Dict, Any

# Points to the root data directory relative to this file
# app/core/utils.py -> ../../data
BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"

def load_data(filename: str) -> List[Dict[str, Any]]:
    """Loads JSON data from the data directory."""
    # Ensure filename doesn't already contain 'data/' to avoid duplication
    filename = filename.replace("data/", "").replace("data\\", "")
    file_path = DATA_DIR / filename

        
    if not file_path.exists():
         raise FileNotFoundError(f"Data file not found: {file_path}")
    
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)
