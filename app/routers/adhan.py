from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from ..models import Adhan
from ..core.repository import BaseRepository, StandardResponse

router = APIRouter(
    prefix="/adhan",
    tags=["Adhan Archive"],
    responses={404: {"description": "Not found"}},
)

# Initialize Repository
adhan_repo = BaseRepository("adhan.json", Adhan)

@router.get("", response_model=StandardResponse[Adhan])
def get_adhan_recordings(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    mosque_id: Optional[str] = Query(None, description="Filter by mosque ID"),
    tabaa: Optional[str] = Query(None, description="Filter by musical mode (maqam)"),
    prayer_time: Optional[str] = Query(None, description="Filter by prayer time"),
    tempo: Optional[str] = Query(None, description="Filter by tempo")
):
    """
    Browse adhan recordings with pagination and cultural metadata filters.
    """
    filters = {
        "mosque_id": mosque_id,
        "cultural_metadata.tabaa": tabaa,
        "prayer_time": prayer_time,
        "cultural_metadata.tempo": tempo
    }
    
    return adhan_repo.get_all(page=page, size=size, filters=filters)

@router.get("/{adhan_id}", response_model=Adhan)
def get_adhan_detail(adhan_id: str):
    """
    Get detailed metadata for a specific recording.
    """
    result = adhan_repo.get_by_id(adhan_id)
    if not result:
        raise HTTPException(status_code=404, detail="Recording not found")
        
    return result
