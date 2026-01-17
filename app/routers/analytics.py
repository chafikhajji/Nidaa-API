from fastapi import APIRouter
from typing import Dict, Any, List
from app.core.utils import load_data
from app.models import Adhan, HeritageStatus

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/endangerment")
async def get_endangerment_analytics():
    """
    Returns calculated statistics on the endangerment status of the Adhan archive.
    """
    try:
        raw_mosques = load_data("mosques.json")
        raw_adhan = load_data("adhan.json")
        
        total = len(raw_adhan)
        if total == 0:
            return {"stats": "No data"}
            
        # Calculate statuses using simple logic on raw data
        status_counts = {
            "critical": 0,
            "endangered": 0,
            "vulnerable": 0,
            "safe": 0
        }
        
        # Simple heuristic based on preservation urgency
        for a in raw_adhan:
            urgency = a.get('preservation', {}).get('urgency', 'low')
            if urgency == 'high':
                status_counts["endangered"] += 1
            elif urgency == 'medium':
                status_counts["vulnerable"] += 1
            else:
                status_counts["safe"] += 1
                
        return {
            "total_recordings": total,
            "risk_breakdown": status_counts,
            "endangerment_percentage": round(((status_counts["critical"] + status_counts["endangered"]) / total) * 100, 1) if total > 0 else 0
        }
    except Exception as e:
        return {"error": str(e), "total_recordings": 0, "risk_breakdown": {"critical": 0, "endangered": 0, "vulnerable": 0, "safe": 0}, "endangerment_percentage": 0}

@router.get("/soundscape")
async def get_soundscape_geojson(city: str = None):
    """
    Returns a GeoJSON FeatureCollection of Mosques with recording density.
    """
    try:
        raw_mosques = load_data("mosques.json")
        raw_adhan = load_data("adhan.json")
        
        features = []
        
        for m in raw_mosques:
            # Count recordings
            mosque_recordings = [a for a in raw_adhan if a.get('mosque_id') == m['id']]
            rec_count = len(mosque_recordings)
            
            # Determine Density (LOW/MEDIUM/HIGH)
            if rec_count < 2:
                density = "LOW"
            elif rec_count <= 5:
                density = "MEDIUM"
            else:
                density = "HIGH"

            # Use existing risk_level if available, else derive default or leave null
            # User instruction: "Usage risk_level from existing... If not available... nullable"
            # Looking at analytics logic, previously it was guessing. 
            # We will use "endangerment" data if we can map it, but here we only have mosques + adhan.
            # We don't have direct "risk_level" in mosques.json usually (based on previous code).
            # But the user said: "Use risk_level from existing heritage/tradition/endangerment data when possible."
            # The previous code tried to check urgency in recordings.
            
            risk_level = None
            if mosque_recordings:
                 # Check if any recording has high urgency
                 if any(a.get('preservation', {}).get('urgency') == 'high' for a in mosque_recordings):
                     risk_level = "endangered"
            
            # If still None, maybe defaults? User said "nullable ok".
            
            feature = {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [m['location']['lng'], m['location']['lat']]
                },
                "properties": {
                    "mosque_id": m['id'],
                    "name": m['name'],
                    "region": m['region'],
                    "risk_level": risk_level,
                    "recordings_count": rec_count,
                    "recordings_density": density
                }
            }
            features.append(feature)
            
        return {
            "type": "FeatureCollection",
            "features": features
        }
    except Exception as e:
        # Return valid empty GeoJSON on error + error property if needed, but better to just return empty with log
        print(f"Error generating soundscape: {e}")
        return {
            "type": "FeatureCollection",
            "features": []
        }
