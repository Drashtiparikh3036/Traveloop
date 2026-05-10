"""Seed the database from seed.json. Idempotent — safe to re-run."""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server.database import engine, SessionLocal
from server.models import Base, City


def run():
    print("[1/2] Creating tables...")
    Base.metadata.create_all(bind=engine)

    seed_path = os.path.join(os.path.dirname(__file__), "seed.json")
    if not os.path.exists(seed_path):
        print(f"  ERROR: {seed_path} missing")
        return

    print("[2/2] Seeding cities...")
    db = SessionLocal()
    try:
        existing = {c.name for c in db.query(City.name).all()}
        with open(seed_path, "r", encoding="utf-8") as f:
            cities = json.load(f)
        added = 0
        for c in cities:
            if c["name"] in existing:
                continue
            db.add(City(**c))
            added += 1
        db.commit()
        total = db.query(City).count()
        print(f"  Added {added} cities ({total} total)")
    except Exception as e:
        db.rollback()
        print(f"  ERROR: {e}")
    finally:
        db.close()

    print("Done.")


if __name__ == "__main__":
    run()
