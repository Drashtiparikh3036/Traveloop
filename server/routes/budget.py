from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from server.database import get_db
from server.models import Trip, Stop
from server.schemas import BudgetResponse, OdooSyncResponse
from server.core.budget_engine import calculate_budget
from server.core.odoo_client import sync_trip

router = APIRouter(tags=["Budget"])


def _load_trip_with_stops(trip_id: int, db: Session) -> tuple:
    trip = (db.query(Trip)
            .options(joinedload(Trip.stops).joinedload(Stop.city))
            .filter(Trip.id == trip_id).first())
    if not trip:
        raise HTTPException(404, f"Trip {trip_id} not found")
    if not trip.stops:
        raise HTTPException(400, "Trip has no stops — add at least one first")
    return trip, sorted(trip.stops, key=lambda s: s.order)


@router.get("/trips/{trip_id}/budget", response_model=BudgetResponse)
def get_budget(trip_id: int, db: Session = Depends(get_db)):
    trip, ordered = _load_trip_with_stops(trip_id, db)
    budget = calculate_budget(trip, ordered)
    trip.total_budget = budget["grand_total"]
    db.commit()
    return budget


@router.post("/trips/{trip_id}/sync", response_model=OdooSyncResponse)
def sync_to_odoo(trip_id: int, db: Session = Depends(get_db)):
    trip, ordered = _load_trip_with_stops(trip_id, db)
    return sync_trip(trip.name, calculate_budget(trip, ordered))
