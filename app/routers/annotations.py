from fastapi import APIRouter, HTTPException
from typing import List
from app.models import Annotation
import json
import uuid
from datetime import datetime

router = APIRouter(prefix="/annotations", tags=["Annotations"])
FILE_PATH = "data/annotations.json"

def get_annotations():
    try:
        with open(FILE_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return []

def save_annotations(data):
    with open(FILE_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)

@router.get("/{resource_id}", response_model=List[Annotation])
async def get_resource_annotations(resource_id: str):
    all_notes = get_annotations()
    return [n for n in all_notes if n.get('resource_id') == resource_id]

@router.post("/", response_model=Annotation)
async def add_annotation(resource_id: str, text: str, author_id: str = "researcher_jane"):
    notes = get_annotations()
    new_note = {
        "id": str(uuid.uuid4()),
        "resource_id": resource_id,
        "author_id": author_id,
        "text": text,
        "created_at": datetime.now().isoformat(),
        "confidence_score": 5
    }
    notes.append(new_note)
    save_annotations(notes)
    return Annotation(**new_note)
