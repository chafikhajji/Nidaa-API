import requests

BASE_URL = "http://localhost:8000/v1"

def test_api():
    # 1. Login
    print("Testing Login...")
    payload = {"username": "curator_sarah", "password": "secret"}
    response = requests.post(f"{BASE_URL}/auth/token", data=payload)
    if response.status_code != 200:
        print(f"Login failed: {response.text}")
        return
    
    token = response.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    print("Login successful.")

    # 2. Test Protected Endpoint: POST /mosques
    print("\nTesting Protected Endpoint (POST /mosques)...")
    new_mosque = {
        "id": "test_mosque",
        "name": "Test Mosque",
        "city": "Tunis",
        "region": "Tunis Center",
        "location": {"lat": 36.8, "lng": 10.1},
        "year_built": "2024",
        "architectural_style": "Modern",
        "is_active": True,
        "description": "A test mosque for API validation",
        "visiting_info": {
            "is_open_to_public": True,
            "rules": ["No photography"],
            "best_time_to_visit": "Afternoon"
        }
    }
    response = requests.post(f"{BASE_URL}/mosques", json=new_mosque, headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")

    # 3. Test Unauthorized Access
    print("\nTesting Unauthorized Access (POST /mosques with tourist token)...")
    payload = {"username": "tourist_tom", "password": "secret"}
    response = requests.post(f"{BASE_URL}/auth/token", data=payload)
    tourist_token = response.json().get("access_token")
    tourist_headers = {"Authorization": f"Bearer {tourist_token}"}
    
    response = requests.post(f"{BASE_URL}/mosques", json=new_mosque, headers=tourist_headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")

if __name__ == "__main__":
    test_api()
