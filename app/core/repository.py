from typing import Generic, TypeVar, List, Optional, Any, Dict
from pydantic import BaseModel
from .utils import load_data
import math

T = TypeVar('T', bound=BaseModel)

class PaginationMeta(BaseModel):
    page: int
    size: int
    total_items: int
    total_pages: int

class StandardResponse(BaseModel, Generic[T]):
    data: List[T]
    meta: PaginationMeta

class BaseRepository(Generic[T]):
    def __init__(self, filename: str, model_class: type[T]):
        self.filename = filename
        self.model_class = model_class

    def get_all(
        self, 
        page: int = 1, 
        size: int = 10, 
        filters: Optional[Dict[str, Any]] = None
    ) -> StandardResponse[T]:
        """
        Generic method to fetch, filter, and paginate data.
        """
        # 1. Load Data
        raw_data = load_data(self.filename)
        items = [self.model_class(**item) for item in raw_data]

        # 2. Apply Filters
        if filters:
            for key, value in filters.items():
                if value is not None:
                    items = [
                        i for i in items 
                        if self._check_match(i, key, value)
                    ]

        # 3. Pagination
        total_items = len(items)
        total_pages = math.ceil(total_items / size) if size > 0 else 1
        
        start = (page - 1) * size
        end = start + size
        paginated_items = items[start:end]

        return StandardResponse(
            data=paginated_items,
            meta=PaginationMeta(
                page=page,
                size=size,
                total_items=total_items,
                total_pages=total_pages
            )
        )

    def get_by_id(self, id: str) -> Optional[T]:
        raw_data = load_data(self.filename)
        item = next((i for i in raw_data if i["id"] == id), None)
        return self.model_class(**item) if item else None

    def _check_match(self, item: T, key: str, value: Any) -> bool:
        """
        Helper to check if an item attribute matches a value.
        Supports nested attributes (e.g. 'cultural_metadata.tabaa')
        """
        try:
            # Handle nested keys like "cultural_metadata.tabaa"
            parts = key.split('.')
            current = item
            for part in parts:
                current = getattr(current, part)
            
            return str(current).lower() == str(value).lower()
        except AttributeError:
            return False
