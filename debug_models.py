import json
from pathlib import Path
from app.models import Mosque
from app.utils import load_data

try:
    print("Loading mosques.json...")
    data = load_data("mosques.json")
    print(f"Loaded {len(data)} records.")
    
    print("Validating records...")
    for i, item in enumerate(data):
        try:
            Mosque(**item)
            print(f"Record {i} valid.")
        except Exception as e:
            print(f"Record {i} INVALID: {e}")
            
except Exception as e:
    print(f"Fatal error: {e}")
