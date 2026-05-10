import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from server.database import engine
from server.models import Base
from server.routes import cities, trips, budget

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Traveloop API",
    description="Multi-city itinerary planner with budget optimization",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cities.router)
app.include_router(trips.router)
app.include_router(budget.router)


@app.get("/health", tags=["System"])
def health():
    return {"status": "ok", "service": "traveloop", "version": "1.0.0"}
