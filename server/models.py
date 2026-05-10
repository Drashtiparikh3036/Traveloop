from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()


class City(Base):
    __tablename__ = "cities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)
    country = Column(String(100), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    daily_hotel = Column(Float, nullable=False)
    daily_meals = Column(Float, nullable=False)
    daily_activities = Column(Float, nullable=False)

    stops = relationship("Stop", back_populates="city")

    def __repr__(self):
        return f"<City {self.name}, {self.country}>"


class Trip(Base):
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    total_budget = Column(Float, default=0.0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    stops = relationship(
        "Stop",
        back_populates="trip",
        cascade="all, delete-orphan",
        order_by="Stop.order",
    )

    def __repr__(self):
        return f"<Trip #{self.id} '{self.name}'>"


class Stop(Base):
    __tablename__ = "stops"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trip_id = Column(Integer, ForeignKey("trips.id", ondelete="CASCADE"), nullable=False)
    city_id = Column(Integer, ForeignKey("cities.id"), nullable=False)
    nights = Column(Integer, nullable=False, default=1)
    order = Column(Integer, nullable=False, default=0)

    trip = relationship("Trip", back_populates="stops")
    city = relationship("City", back_populates="stops")

    def __repr__(self):
        return f"<Stop #{self.id} city={self.city_id} nights={self.nights}>"
