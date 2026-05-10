import os
import json
import requests
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

ODOO_URL = os.getenv("ODOO_URL", "")
ODOO_DB = os.getenv("ODOO_DB", "")
ODOO_USER = os.getenv("ODOO_USER", "")
ODOO_API_KEY = os.getenv("ODOO_API_KEY", "")


def _configured() -> bool:
    return all([ODOO_URL, ODOO_DB, ODOO_USER, ODOO_API_KEY])


def _rpc(url: str, method: str, params: dict) -> dict:
    payload = {"jsonrpc": "2.0", "method": method, "params": params, "id": 1}
    resp = requests.post(url, data=json.dumps(payload),
                         headers={"Content-Type": "application/json"}, timeout=30)
    resp.raise_for_status()
    result = resp.json()
    if "error" in result:
        raise Exception(f"Odoo RPC: {result['error'].get('message', 'unknown')}")
    return result.get("result", {})


def _authenticate() -> int:
    uid = _rpc(f"{ODOO_URL}/jsonrpc", "call", {
        "service": "common", "method": "authenticate",
        "args": [ODOO_DB, ODOO_USER, ODOO_API_KEY, {}],
    })
    if not uid:
        raise Exception("Odoo authentication failed")
    return uid


def _create_expense(trip_name: str, amount: float, description: str) -> int:
    uid = _authenticate()
    return _rpc(f"{ODOO_URL}/jsonrpc", "call", {
        "service": "object", "method": "execute_kw",
        "args": [ODOO_DB, uid, ODOO_API_KEY, "hr.expense", "create",
                 [{"name": f"Travel: {trip_name}", "total_amount": amount, "description": description}]],
    })


def sync_trip(trip_name: str, budget: dict) -> dict:
    """Push budget to Odoo hr.expense. Falls back to dry-run when unconfigured."""
    if not _configured():
        return {
            "success": True, "dry_run": True, "odoo_record_id": None,
            "message": (f"DRY RUN: '{trip_name}' — ${budget['grand_total']:.2f}. "
                        "Set ODOO_URL/DB/USER/API_KEY in .env for live sync."),
        }
    try:
        desc = (f"Trip: {trip_name}\nStops: {len(budget['stops'])}\n"
                f"Distance: {budget['total_distance_km']:.1f} km\n"
                f"Hotel: ${budget['total_hotel']:.2f} | Meals: ${budget['total_meals']:.2f}\n"
                f"Activities: ${budget['total_activities']:.2f} | Transport: ${budget['total_transport']:.2f}\n"
                f"Efficiency: {budget['route_efficiency_score']}%")
        rid = _create_expense(trip_name, budget["grand_total"], desc)
        return {"success": True, "dry_run": False, "odoo_record_id": rid,
                "message": f"Synced to Odoo — record #{rid}"}
    except Exception as e:
        return {"success": False, "dry_run": False, "odoo_record_id": None,
                "message": f"Sync failed: {e}"}
