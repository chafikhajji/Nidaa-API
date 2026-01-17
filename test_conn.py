import httpx
import asyncio

async def test_connectivity():
    print("Testing connection to google.com...")
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get("https://google.com")
            print(f"Google: {resp.status_code}")
    except Exception as e:
        print(f"Google failed: {e}")

    print("\nTesting connection to api.aladhan.com...")
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            resp = await client.get("https://api.aladhan.com/v1/timings?latitude=36.8169&longitude=10.1708&method=3&date=01-01-2026")
            print(f"Aladhan: {resp.status_code}")
            print(resp.text[:200])
    except Exception as e:
        print(f"Aladhan failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_connectivity())
