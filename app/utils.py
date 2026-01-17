import json
from pathlib import Path
from typing import List, Dict, Any

# Points to the root data directory relative to this file
# app/utils.py -> ../data
DATA_DIR = Path(__file__).parent.parent / "data"

def load_data(filename: str) -> List[Dict[str, Any]]:
    """Loads JSON data from the data directory."""
    file_path = DATA_DIR / filename
    if not file_path.exists():
        raise FileNotFoundError(f"Data file not found: {file_path}")
    
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)
