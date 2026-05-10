from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class CityOut(BaseModel):
    id: int
    name: str
    country: str
    lat: float
    lon: float
    daily_hotel: float
    daily_meals: float
    daily_activities: float
    model_config = {"from_attributes": True}


class StopCreate(BaseModel):
    city_id: int = Field(..., description="Target city")
    nights: int = Field(..., ge=1, description="Duration in nights")
    order: Optional[int] = Field(None)


class StopOut(BaseModel):
    id: int
    trip_id: int
    city_id: int
    nights: int
    order: int
    city: CityOut
    model_config = {"from_attributes": True}


class TripCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)


class TripOut(BaseModel):
    id: int
    name: str
    total_budget: float
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    stops: list[StopOut] = []
    model_config = {"from_attributes": True}


class TripListOut(BaseModel):
    id: int
    name: str
    total_budget: float
    created_at: Optional[datetime] = None
    stop_count: int = 0
    model_config = {"from_attributes": True}


class StopCostBreakdown(BaseModel):
    stop_id: int
    city_name: str
    nights: int
    hotel_cost: float
    meals_cost: float
    activities_cost: float
    stop_total: float


class TransportLeg(BaseModel):
    from_city: str
    to_city: str
    distance_km: float
    transport_cost: float


class BudgetResponse(BaseModel):
    trip_id: int
    trip_name: str
    stops: list[StopCostBreakdown]
    transport_legs: list[TransportLeg]
    total_hotel: float
    total_meals: float
    total_activities: float
    total_transport: float
    grand_total: float
    total_distance_km: float
    route_efficiency_score: float = Field(..., ge=0, le=100)
    suggested_order: Optional[list[str]] = None


class OdooSyncResponse(BaseModel):
    success: bool
    message: str
    odoo_record_id: Optional[int] = None
    dry_run: bool = False
