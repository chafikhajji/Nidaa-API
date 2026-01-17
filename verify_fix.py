
import sys
import os
from pathlib import Path
from fastapi.testclient import TestClient
import json

# Add project root to path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app
from app.core.utils import load_data

client = TestClient(app)

def test_data_path_fix():
    print(">>> Testing Data Path Fix...")
    try:
        data = load_data("mosques.json")
        print(f"SUCCESS: Loaded {len(data)} mosques.")
    except Exception as e:
        print(f"FAILURE: Could not load data. Error: {e}")
        exit(1)

def test_prayer_times():
    print("\n>>> Testing Prayer Times Endpoint...")
    # Mocking external call isn't easy here without extra libs, 
    # but we can check if it returns valid JSON or 502 (handled) not 404/500 crash.
    response = client.get("/v1/external/prayertimes?lat=36.8&lng=10.1")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        if "timings" in data and "date" in data:
            print("SUCCESS: Valid format received.")
        else:
            print(f"FAILURE: Invalid format: {data.keys()}")
    elif response.status_code == 502:
        print("WARNING: External API failed/offline (Expected behavior if no internet).")
        print(response.json())
    else:
        print(f"FAILURE: Unexpected status {response.status_code}")
        print(response.text)

def test_soundscape_geojson():
    print("\n>>> Testing Soundscape GeoJSON...")
    response = client.get("/v1/analytics/soundscape")
    if response.status_code != 200:
        print(f"FAILURE: Status {response.status_code}")
        print(response.text)
        return

    data = response.json()
    if data.get("type") != "FeatureCollection":
        print("FAILURE: Not a FeatureCollection")
        return
    
    features = data.get("features", [])
    print(f"Loaded {len(features)} features.")
    
    if len(features) > 0:
        props = features[0]["properties"]
        required_keys = ["mosque_id", "name", "city", "recordings_count", "recordings_density"]
        missing = [k for k in required_keys if k not in props]
        if missing:
             print(f"FAILURE: Missing properties {missing}")
        else:
             print("SUCCESS: Properties contract met.")
             print(f"Example Prop: {props}")

if __name__ == "__main__":
    test_data_path_fix()
    test_prayer_times()
    test_soundscape_geojson()
