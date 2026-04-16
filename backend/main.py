import asyncio
import os
import time

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from state_data import STATES
from census_client import fetch_state_housing_data
from bls_client import fetch_state_unemployment
from metrics import compute_cap_rate, compute_price_to_rent_ratio, compute_investment_scores, assign_ranks

load_dotenv()

app = FastAPI(title="Real Estate Investment Metrics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_cache: dict = {"data": None, "timestamp": 0}
CACHE_TTL = 3600  # seconds

CENSUS_API_KEY = os.getenv("CENSUS_API_KEY") or None
BLS_API_KEY = os.getenv("BLS_API_KEY") or None


async def build_metrics() -> list:
    fips_list = [s["fips"] for s in STATES]

    census_data, bls_data = await asyncio.gather(
        fetch_state_housing_data(CENSUS_API_KEY),
        fetch_state_unemployment(fips_list, BLS_API_KEY),
    )

    states = []
    for state in STATES:
        fips = state["fips"]
        census = census_data.get(fips, {})
        history = bls_data.get(fips, [])
        current_unemp = history[-1]["rate"] if history else None

        cap_rate = compute_cap_rate(
            census.get("median_home_value"),
            census.get("median_monthly_rent"),
        )
        ptr = compute_price_to_rent_ratio(
            census.get("median_home_value"),
            census.get("median_monthly_rent"),
        )

        states.append({
            "fips": fips,
            "name": state["name"],
            "abbreviation": state["abbr"],
            "median_home_value": census.get("median_home_value"),
            "median_monthly_rent": census.get("median_monthly_rent"),
            "vacancy_rate": census.get("vacancy_rate"),
            "unemployment_rate": current_unemp,
            "cap_rate": cap_rate,
            "price_to_rent_ratio": ptr,
            "unemployment_history": history,
            "investment_score": None,
            "rank": None,
        })

    states = compute_investment_scores(states)
    return assign_ranks(states)


@app.get("/api/states")
async def get_states():
    now = time.time()
    if _cache["data"] and (now - _cache["timestamp"]) < CACHE_TTL:
        return _cache["data"]

    try:
        data = await build_metrics()
        _cache["data"] = data
        _cache["timestamp"] = now
        return data
    except Exception as exc:
        if _cache["data"]:
            return _cache["data"]
        raise HTTPException(status_code=503, detail=str(exc))


@app.get("/api/states/{fips}")
async def get_state(fips: str):
    states = await get_states()
    target = fips.zfill(2)
    for state in states:
        if state["fips"] == target:
            return state
    raise HTTPException(status_code=404, detail="State not found")


@app.get("/health")
async def health():
    return {"status": "ok"}
