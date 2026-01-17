from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Dict, Any
from app.models import Contribution, ContributionStatus, Adhan
from app.core.repository import BaseRepository
from app.core.utils import load_data
import json
import os

router = APIRouter(prefix="/contributions", tags=["Contributions"])

# Mock repository for contributions - in real app would reuse BaseRepository
CONTRIBUTIONS_FILE = "data/contributions.json"

def get_contributions() -> List[Contribution]:
    try:
        with open(CONTRIBUTIONS_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return [Contribution(**item) for item in data]
    except (FileNotFoundError, json.JSONDecodeError):
        return []

def save_contributions(items: List[Contribution]):
    with open(CONTRIBUTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump([item.dict(exclude={'submitted_at'}) | {'submitted_at': item.submitted_at.isoformat()} for item in items], f, indent=2, ensure_ascii=False)

@router.post("/", response_model=Contribution)
async def submit_contribution(payload: Dict[str, Any], resource_type: str = "adhan"):
    """Public endpoint to submit a new contribution"""
    # Simply create a contribution object
    contrib = Contribution(
        id=f"contrib_{len(get_contributions()) + 1}",
        submitter_id="anonymous_tourist", # In real app, get from current_user
        resource_type=resource_type,
        payload=payload
    )
    
    items = get_contributions()
    items.append(contrib)
    save_contributions(items)
    
    return contrib

@router.get("/", response_model=List[Contribution])
async def list_contributions(status: str = None):
    """Curator only: list pending contributions"""
    items = get_contributions()
    if status:
        return [i for i in items if i.status == status]
    return items

@router.post("/{id}/review")
async def review_contribution(id: str, decision: str, notes: str = None):
    """Curator only: Approve or Reject"""
    items = get_contributions()
    item = next((i for i in items if i.id == id), None)
    
    if not item:
        raise HTTPException(status_code=404, detail="Contribution not found")
        
    if decision.lower() == "approve":
        item.status = ContributionStatus.APPROVED
        # Logic to actually publish would go here (appending to adhan.json)
        # For prototype, we just verify the flow
    elif decision.lower() == "reject":
        item.status = ContributionStatus.REJECTED
    else:
        raise HTTPException(status_code=400, detail="Invalid decision. Use 'approve' or 'reject'")
        
    item.reviewer_notes = notes
    save_contributions(items)
    
    return {"message": f"Contribution {id} set to {item.status}", "item": item}
