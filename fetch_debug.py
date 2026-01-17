
import urllib.request
import urllib.error

url = "http://localhost:8000/v1/analytics/soundscape"
try:
    response = urllib.request.urlopen(url)
    print(f"Status: {response.getcode()}")
    print(response.read().decode())
except urllib.error.HTTPError as e:
    print(f"HTTPError: {e.code}")
    print(e.read().decode())
except Exception as e:
    print(f"Error: {e}")
