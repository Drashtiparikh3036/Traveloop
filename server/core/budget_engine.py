import math
from itertools import permutations


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance between two coordinates (km)."""
    R = 6371.0
    lat1_r, lat2_r = math.radians(lat1), math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)

    a = math.sin(dlat / 2) ** 2 + math.cos(lat1_r) * math.cos(lat2_r) * math.sin(dlon / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _route_distance(coords: list[tuple[float, float]]) -> float:
    """Sum of haversine legs for an ordered coordinate list."""
    return sum(
        haversine(coords[i][0], coords[i][1], coords[i + 1][0], coords[i + 1][1])
        for i in range(len(coords) - 1)
    )


def _nearest_neighbor(stops_data: list[dict]) -> list[dict]:
    """Greedy nearest-neighbor heuristic — O(n²) but fine for ≤15 stops."""
    if len(stops_data) <= 2:
        return stops_data[:]
    remaining = stops_data[:]
    ordered = [remaining.pop(0)]
    while remaining:
        last = ordered[-1]
        nearest = min(remaining, key=lambda s: haversine(last["lat"], last["lon"], s["lat"], s["lon"]))
        remaining.remove(nearest)
        ordered.append(nearest)
    return ordered


def _optimal_distance(coords: list[tuple[float, float]]) -> float:
    """Brute-force for ≤8 stops, nearest-neighbor beyond that."""
    n = len(coords)
    if n <= 1:
        return 0.0
    if n <= 8:
        # fix origin, permute the rest
        best = float("inf")
        for perm in permutations(coords[1:]):
            d = _route_distance([coords[0]] + list(perm))
            best = min(best, d)
        return best
    # fallback: greedy
    remaining = list(coords[1:])
    ordered = [coords[0]]
    while remaining:
        last = ordered[-1]
        nearest = min(remaining, key=lambda s: haversine(last[0], last[1], s[0], s[1]))
        remaining.remove(nearest)
        ordered.append(nearest)
    return _route_distance(ordered)


def calculate_budget(trip, ordered_stops: list) -> dict:
    """Full budget breakdown: per-stop costs, transport legs, route efficiency."""
    breakdowns = []
    legs = []
    totals = {"hotel": 0.0, "meals": 0.0, "activities": 0.0, "transport": 0.0, "distance": 0.0}

    for stop in ordered_stops:
        city = stop.city
        h = stop.nights * city.daily_hotel
        m = stop.nights * city.daily_meals
        a = stop.nights * city.daily_activities
        totals["hotel"] += h
        totals["meals"] += m
        totals["activities"] += a
        breakdowns.append({
            "stop_id": stop.id, "city_name": city.name, "nights": stop.nights,
            "hotel_cost": round(h, 2), "meals_cost": round(m, 2),
            "activities_cost": round(a, 2), "stop_total": round(h + m + a, 2),
        })

    for i in range(len(ordered_stops) - 1):
        a, b = ordered_stops[i].city, ordered_stops[i + 1].city
        dist = haversine(a.lat, a.lon, b.lat, b.lon)
        cost = dist * 0.15  # $0.15/km flat rate
        totals["distance"] += dist
        totals["transport"] += cost
        legs.append({
            "from_city": a.name, "to_city": b.name,
            "distance_km": round(dist, 2), "transport_cost": round(cost, 2),
        })

    # Route efficiency scoring
    efficiency = 100.0
    suggested = None
    if len(ordered_stops) >= 3:
        coords = [(s.city.lat, s.city.lon) for s in ordered_stops]
        current = _route_distance(coords)
        optimal = _optimal_distance(coords)
        if current > 0 and optimal > 0:
            efficiency = round(min(100.0, (optimal / current) * 100), 1)
        if efficiency < 99.5:
            data = [{"city_name": s.city.name, "lat": s.city.lat, "lon": s.city.lon} for s in ordered_stops]
            suggested = [s["city_name"] for s in _nearest_neighbor(data)]

    grand = totals["hotel"] + totals["meals"] + totals["activities"] + totals["transport"]

    return {
        "trip_id": trip.id, "trip_name": trip.name,
        "stops": breakdowns, "transport_legs": legs,
        "total_hotel": round(totals["hotel"], 2),
        "total_meals": round(totals["meals"], 2),
        "total_activities": round(totals["activities"], 2),
        "total_transport": round(totals["transport"], 2),
        "grand_total": round(grand, 2),
        "total_distance_km": round(totals["distance"], 2),
        "route_efficiency_score": efficiency,
        "suggested_order": suggested,
    }
