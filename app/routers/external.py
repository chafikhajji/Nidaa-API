from fastapi import APIRouter, HTTPException, Query
import httpx
from typing import Dict, Any

router = APIRouter(prefix="/external", tags=["External APIs"])

import os
from datetime import date as date_obj

ALADHAN_API_URL = "https://api.aladhan.com/v1/timings"
OSRM_ROUTE_URL = "https://router.project-osrm.org/route/v1/walking"

@router.get("/prayertimes")
async def get_prayer_times(lat: float, lng: float, date: str = None):
    """
    Proxies AlAdhan API to get prayer times.
    Configurable via ALADHAN_METHOD env var (default=3).
    """
    try:
        method = os.environ.get("ALADHAN_METHOD", "3")
        target_date = date if date else date_obj.today().strftime("%d-%m-%Y")
        
        # AlAdhan URL format: /timings/{date}?
        url = f"{ALADHAN_API_URL}/{target_date}?latitude={lat}&longitude={lng}&method={method}"
            
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10)
            if response.status_code != 200:
                 raise HTTPException(status_code=502, detail="External API failed")
            
            data = response.json()
            timings = data.get("data", {}).get("timings", {})
            
            return {
                "city": "Unknown", # API doesn't return city name in timings endpoint easily without geocoding
                "date": target_date,
                "timings": timings
            }
    except Exception as e:
        # Graceful fallback so frontend doesn't crash
        raise HTTPException(status_code=502, detail=f"Failed to fetch prayer times: {str(e)}")

@router.get("/route")
async def get_route(from_loc: str, to_loc: str):
    """
    Proxies OSRM API for walking routes between two coordinates.
    Format for from_loc/to_loc: "lng,lat"
    """
    try:
        url = f"{OSRM_ROUTE_URL}/{from_loc};{to_loc}?overview=full&geometries=geojson"
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if not data.get("routes"):
                return {"error": "No route found"}
                
            return data["routes"][0]
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch route: {str(e)}")
