import urllib.request
import urllib.error
import json

url = "http://localhost:8000/v1/mosques/"

try:
    print(f"Fetching {url}...")
    with urllib.request.urlopen(url) as response:
        print(f"Status: {response.status}")
        data = response.read()
        print("Data received:")
        print(data.decode("utf-8")[:500]) # Print first 500 chars

except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code} {e.reason}")
    print(e.read().decode("utf-8"))
except urllib.error.URLError as e:
    print(f"URL Error: {e.reason}")
except Exception as e:
    print(f"Error: {e}")
