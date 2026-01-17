from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from ..models import Mosque, VisitingInfo
from ..models import Mosque, VisitingInfo
from ..core.repository import BaseRepository, StandardResponse
from ..services.prayer_times import fetch_prayer_times
from ..core.security import require_role
from fastapi import Depends

router = APIRouter(
    prefix="/mosques",
    tags=["Mosques"],
    responses={404: {"description": "Not found"}},
)

# Initialize Repository
mosque_repo = BaseRepository("mosques.json", Mosque)

@router.get("", response_model=StandardResponse[Mosque])
def get_mosques(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    region: Optional[str] = Query(None, description="Filter by region (e.g., tunis_medina)"),
    style: Optional[str] = Query(None, description="Filter by architectural style")
):
    """
    Get all mosques with pagination and filtering.
    """
    filters = {
        "region": region,
        "architectural_style": style
    }
    
    return mosque_repo.get_all(page=page, size=size, filters=filters)

@router.get("/{mosque_id}", response_model=Mosque)
async def get_mosque(mosque_id: str):
    """
    Get a specific mosque by ID.
    Includes LIVE prayer times from Aladhan API.
    """
    result = mosque_repo.get_by_id(mosque_id)
    if not result:
        raise HTTPException(status_code=404, detail="Mosque not found")
        
    try:
        live_times = await fetch_prayer_times(result.location.lat, result.location.lng)
        if live_times:
            result.prayer_times = live_times
            result.data_source = "Aladhan API (Live) ⚡"
    except Exception as e:
        print(f"Failed to fetch live times for {mosque_id}: {e}")
        # Soft fail: return static data if API fails
        
    return result

@router.get("/{mosque_id}/visiting-info", response_model=VisitingInfo)
def get_visiting_info(mosque_id: str):
    """
    Get visiting guidelines for a specific mosque.
    """
    result = mosque_repo.get_by_id(mosque_id)
    if not result:
        raise HTTPException(status_code=404, detail="Mosque not found")
        
    return result.visiting_info

@router.post("", dependencies=[Depends(require_role(["curator"]))], status_code=201)
def create_mosque(mosque: Mosque):
    """
    Create a new mosque entry.
    **Access:** Curators only.
    """
    # In a real app, we would save to DB here.
    # For demo, we just echo it back.
    return mosque
