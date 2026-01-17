from fastapi import APIRouter, Query
from typing import List, Optional
from ..models import Tour
from ..core.repository import BaseRepository, StandardResponse

router = APIRouter(
    prefix="/tours",
    tags=["Tourism"],
    responses={404: {"description": "Not found"}},
)

# Initialize Repository
tour_repo = BaseRepository("tours.json", Tour)

@router.get("", response_model=StandardResponse[Tour])
def get_tours(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty (easy, moderate, hard)"),
):
    """
    Get curated cultural tours.
    """
    filters = {
        "difficulty": difficulty
    }
    
    return tour_repo.get_all(page=page, size=size, filters=filters)

@router.get("/{tour_id}", response_model=Tour)
def get_tour_detail(tour_id: str):
    return tour_repo.get_by_id(tour_id)
