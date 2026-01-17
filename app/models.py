from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from enum import Enum
from datetime import datetime, date
import uuid

class ContributionStatus(str, Enum):
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    APPROVED = "approved"
    REJECTED = "rejected"

class ProvenanceType(str, Enum):
    FIELD_RECORDING = "field_recording"
    ARCHIVE = "archive"
    COMMERCIAL = "commercial"
    UNKNOWN = "unknown"

class HeritageStatus(str, Enum):
    SAFE = "safe"
    VULNERABLE = "vulnerable"
    ENDANGERED = "endangered"
    CRITICAL = "critical"

# Shared Models
class LocalizedText(BaseModel):
    en: str
    fr: Optional[str] = None
    ar: Optional[str] = None

# Mosque Models
class Location(BaseModel):
    lat: float
    lng: float
    address: str

class VisitingInfo(BaseModel):
    dress_code: str
    photography: str
    women_section: str
    accessibility: str
    donation_suggested_tnd: str
    guided_tours: bool

class PrayerTimes(BaseModel):
    fajr: str
    dhuhr: str
    asr: str
    maghrib: str
    isha: str

class Mosque(BaseModel):
    id: str
    name: str
    name_ar: str
    region: str
    location: Location
    established_year: int
    architectural_style: str
    capacity: int
    features: List[str]
    adhan_style: str
    visiting_info: VisitingInfo
    prayer_times: PrayerTimes
    description: LocalizedText
    data_source: str = "static_json"

# Adhan Models
class AudioMetadata(BaseModel):
    url: str
    duration_seconds: int
    format: str
    bitrate_kbps: int
    sample_rate_hz: int

class CulturalMetadata(BaseModel):
    tabaa: str
    tempo: str
    emotional_tone: str
    regional_style: str
    ornamentation_level: str
    vocal_technique: List[str]
    maqam_notes: str

class Transmission(BaseModel):
    learned_from: str
    teaching_method: str
    years_of_study: int
    lineage_depth: int

class Preservation(BaseModel):
    status: str
    urgency: str
    alternate_recordings: int
    last_documented: str

class Provenance(BaseModel):
    source_type: ProvenanceType = ProvenanceType.UNKNOWN
    recorded_by: Optional[str] = None
    recorded_at: Optional[str] = None # GPS or Location name
    license: Optional[str] = "All Rights Reserved"
    consent_obtained: bool = False

class EndangermentMetrics(BaseModel):
    practitioner_count: int = 0
    last_recorded_year: Optional[int] = None
    geographic_spread: int = 1
    transmission_status: str = "unknown"

class Adhan(BaseModel):
    id: str
    mosque_id: str
    imam_name: str
    imam_name_ar: str
    recorded_date: str
    prayer_time: str
    audio: AudioMetadata
    cultural_metadata: CulturalMetadata
    transmission: Transmission
    preservation: Preservation
    description: LocalizedText
    
    # New Phase 2 Fields
    provenance: Optional[Provenance] = None
    endangerment_metrics: Optional[EndangermentMetrics] = None

    @property
    def endangerment_score(self) -> int:
        score = 0
        if self.preservation.urgency == 'high': score += 40
        elif self.preservation.urgency == 'medium': score += 20
        
        # Simple heuristic for year
        try:
            if self.recorded_date:
                 # rough parsing if it's a string YYYY-MM-DD
                 year = int(self.recorded_date.split('-')[0])
                 if (datetime.now().year - year) > 10: score += 30
        except:
            pass
            
        return min(score, 100)

    @property
    def risk_level(self) -> str:
        s = self.endangerment_score
        if s >= 80: return "critical"
        if s >= 60: return "endangered"
        if s >= 30: return "vulnerable"
        return "safe"

# Intangible Heritage Models
class IntangibleHeritage(BaseModel):
    id: str
    name: str
    name_ar: str
    type: str
    status: str
    practitioner_count: int
    urgency_level: int
    last_documented: str
    related_mosques: List[str]
    related_regions: List[str]
    description: LocalizedText
    preservation_actions: List[str]
    threats: List[str]

# Tourism Models
class TourStop(BaseModel):
    mosque_id: str
    order: int
    highlight: str

class Tour(BaseModel):
    id: str
    title: str
    description: str
    duration_minutes: int
    difficulty: str
    stops: List[TourStop]
    tags: List[str]

# Platform Models (Phase 2)
class Contribution(BaseModel):
    id: str = str(uuid.uuid4())
    submitter_id: str
    resource_type: str 
    payload: Dict[str, Any]
    status: ContributionStatus = ContributionStatus.SUBMITTED
    submitted_at: datetime = datetime.now()
    reviewer_notes: Optional[str] = None

class Annotation(BaseModel):
    id: str = str(uuid.uuid4())
    resource_id: str
    author_id: str
    text: str
    created_at: datetime = datetime.now()
    confidence_score: int = 5 

class AuditLog(BaseModel):
    id: str = str(uuid.uuid4())
    actor_id: str
    action: str 
    resource_id: str
    timestamp: datetime = datetime.now()
    details: Optional[Dict[str, Any]] = None
