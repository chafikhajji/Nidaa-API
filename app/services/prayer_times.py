import httpx
from datetime import datetime
from ..models import PrayerTimes

# Aladhan API endpoint
API_URL = "https://api.aladhan.com/v1/timings"

async def fetch_prayer_times(lat: float, lng: float) -> PrayerTimes:
    """
    Fetches real-time prayer times for a location using the Aladhan API.
    Returns a PrayerTimes object.
    """
    date_str = datetime.now().strftime("%d-%m-%Y")
    
    params = {
        "latitude": lat,
        "longitude": lng,
        "method": 3, # Muslim World League (standard for non-specific regions)
        "date": date_str
    }

    async with httpx.AsyncClient(follow_redirects=True) as client:
        try:
            response = await client.get(API_URL, params=params, timeout=5.0)
            response.raise_for_status()
            data = response.json()
            
            timings = data["data"]["timings"]
            
            # Map API response to our model
            # API returns HH:MM usually
            return PrayerTimes(
                fajr=timings["Fajr"],
                dhuhr=timings["Dhuhr"],
                asr=timings["Asr"],
                maghrib=timings["Maghrib"],
                isha=timings["Isha"]
            )
        except Exception as e:
            print(f"Error fetching prayer times: {e}")
            return None
