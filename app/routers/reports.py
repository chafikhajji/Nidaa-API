from fastapi import APIRouter, Depends
from typing import Dict, Any
from ..core.security import require_role
from ..core.utils import load_data

router = APIRouter(
    prefix="/reports",
    tags=["Reports & Analytics"],
    responses={403: {"description": "Not authorized"}}
)

@router.get("/analysis", dependencies=[Depends(require_role(["researcher", "curator"]))])
def get_analysis_report() -> Dict[str, Any]:
    """
    Get deep analytics report.
    **Access:** Researchers and Curators only.
    """
    mosques = load_data("mosques.json")
    intangible = load_data("intangible.json")
    
    # Simple Mock Analysis
    total_mosques = len(mosques)
    endangered_count = sum(1 for i in intangible if i["status"] in ["endangered", "critical"])
    
    return {
        "report_type": "Cultural Preservation Impact",
        "generated_at": "2025-12-31",
        "stats": {
            "total_mosques_surveyed": total_mosques,
            "endangered_practices": endangered_count,
            "preservation_index": "critical" if endangered_count > 2 else "stable"
        },
        "longitudinal_data": [
            {"year": 2023, "practitioners": 150},
            {"year": 2024, "practitioners": 120},
            {"year": 2025, "practitioners": 85} # Declining trend visible to researchers
        ]
    }
