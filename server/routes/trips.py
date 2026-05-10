from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from server.database import get_db
from server.models import City, Trip, Stop
from server.schemas import TripCreate, TripOut, TripListOut, StopCreate, StopOut

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("", response_model=TripOut, status_code=status.HTTP_201_CREATED)
def create_trip(body: TripCreate, db: Session = Depends(get_db)):
    trip = Trip(name=body.name)
    db.add(trip)
    db.commit()
    db.refresh(trip)
    return trip


@router.get("", response_model=list[TripListOut])
def list_trips(db: Session = Depends(get_db)):
    trips = db.query(Trip).order_by(Trip.created_at.desc()).all()
    return [
        TripListOut(id=t.id, name=t.name, total_budget=t.total_budget,
                    created_at=t.created_at, stop_count=len(t.stops))
        for t in trips
    ]


@router.get("/{trip_id}", response_model=TripOut)
def get_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = (db.query(Trip)
            .options(joinedload(Trip.stops).joinedload(Stop.city))
            .filter(Trip.id == trip_id).first())
    if not trip:
        raise HTTPException(404, f"Trip {trip_id} not found")
    return trip


@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(404, f"Trip {trip_id} not found")
    db.delete(trip)
    db.commit()


@router.post("/{trip_id}/stops", response_model=StopOut, status_code=status.HTTP_201_CREATED)
def add_stop(trip_id: int, body: StopCreate, db: Session = Depends(get_db)):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(404, f"Trip {trip_id} not found")
    city = db.query(City).filter(City.id == body.city_id).first()
    if not city:
        raise HTTPException(404, f"City {body.city_id} not found")

    order = body.order if body.order is not None else db.query(Stop).filter(Stop.trip_id == trip_id).count()
    stop = Stop(trip_id=trip_id, city_id=body.city_id, nights=body.nights, order=order)
    db.add(stop)
    db.commit()
    db.refresh(stop)

    return db.query(Stop).options(joinedload(Stop.city)).filter(Stop.id == stop.id).first()


@router.delete("/{trip_id}/stops/{stop_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_stop(trip_id: int, stop_id: int, db: Session = Depends(get_db)):
    stop = db.query(Stop).filter(Stop.id == stop_id, Stop.trip_id == trip_id).first()
    if not stop:
        raise HTTPException(404, f"Stop {stop_id} not found in trip {trip_id}")
    db.delete(stop)
    db.commit()

    # compact ordering
    for idx, s in enumerate(db.query(Stop).filter(Stop.trip_id == trip_id).order_by(Stop.order).all()):
        s.order = idx
    db.commit()
