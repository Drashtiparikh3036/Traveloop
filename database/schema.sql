-- Traveloop — Relational Schema (SQLite)
-- Normalized multi-city itinerary planner with categorized expenses.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- Reference table: seeded from seed.json on first boot
CREATE TABLE IF NOT EXISTS cities (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT    NOT NULL UNIQUE,
    country         TEXT    NOT NULL,
    lat             REAL    NOT NULL,
    lon             REAL    NOT NULL,
    daily_hotel     REAL    NOT NULL CHECK (daily_hotel >= 0),
    daily_meals     REAL    NOT NULL CHECK (daily_meals >= 0),
    daily_activities REAL   NOT NULL CHECK (daily_activities >= 0)
);

CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    display_name TEXT   NOT NULL DEFAULT 'Traveler',
    email       TEXT    UNIQUE,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Seed a default user so FKs resolve without auth
INSERT OR IGNORE INTO users (id, display_name) VALUES (1, 'Default User');

CREATE TABLE IF NOT EXISTS trips (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL DEFAULT 1,
    name         TEXT    NOT NULL,
    total_budget REAL    NOT NULL DEFAULT 0.0,
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id);

CREATE TABLE IF NOT EXISTS stops (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id  INTEGER NOT NULL,
    city_id  INTEGER NOT NULL,
    nights   INTEGER NOT NULL DEFAULT 1 CHECK (nights >= 1 AND nights <= 30),
    "order"  INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id)
);

CREATE INDEX IF NOT EXISTS idx_stops_trip ON stops(trip_id);

-- Per-stop cost snapshot written after budget calculation
CREATE TABLE IF NOT EXISTS expenses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    stop_id     INTEGER NOT NULL,
    category    TEXT    NOT NULL CHECK (category IN ('hotel','meals','activities','transport')),
    amount      REAL    NOT NULL CHECK (amount >= 0),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (stop_id) REFERENCES stops(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_expenses_stop ON expenses(stop_id);

-- Trip-level packing checklist
CREATE TABLE IF NOT EXISTS packing_items (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id  INTEGER NOT NULL,
    label    TEXT    NOT NULL,
    packed   INTEGER NOT NULL DEFAULT 0 CHECK (packed IN (0, 1)),
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_packing_trip ON packing_items(trip_id);
