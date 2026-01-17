
import sys
import os
from pathlib import Path

# Add project root to sys.path
root = Path(os.getcwd())
sys.path.append(str(root))

try:
    from app.core.utils import load_data
    print("Successfully imported load_data")
    
    mosques = load_data("mosques.json")
    print(f"Loaded {len(mosques)} mosques")
    
    adhan = load_data("adhan.json")
    print(f"Loaded {len(adhan)} adhan recordings")
    
    # Test a slice of logic from analytics.py
    for m in mosques:
        rec_count = len([a for a in adhan if a.get('mosque_id') == m['id']])
        mosque_recordings = [a for a in adhan if a.get('mosque_id') == m['id']]
        risk_level = "safe"
        if mosque_recordings:
            high_urgency = sum(1 for a in mosque_recordings if a.get('preservation', {}).get('urgency') == 'high')
            if high_urgency > 0:
                risk_level = "endangered"
            elif rec_count < 2:
                risk_level = "vulnerable"
        print(f"Mosque {m['id']}: {rec_count} recordings, risk: {risk_level}")

except Exception as e:
    import traceback
    traceback.print_exc()
