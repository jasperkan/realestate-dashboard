import httpx
from typing import Optional


CENSUS_API_BASE = "https://api.census.gov/data"
CENSUS_VARIABLES = [
    "B25077_001E",  # Median home value (owner-occupied)
    "B25064_001E",  # Median gross rent
    "B25002_001E",  # Total housing units
    "B25002_003E",  # Vacant housing units
    "NAME",
]


async def fetch_state_housing_data(api_key: Optional[str] = None) -> dict:
    params = {
        "get": ",".join(CENSUS_VARIABLES),
        "for": "state:*",
    }
    if api_key:
        params["key"] = api_key

    for year in ["2023", "2022"]:
        url = f"{CENSUS_API_BASE}/{year}/acs/acs5"
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(url, params=params)
                resp.raise_for_status()
                return _parse(resp.json())
        except Exception:
            continue

    raise RuntimeError("Failed to fetch Census ACS data for 2022 and 2023")


def _parse(data: list) -> dict:
    headers = data[0]
    result = {}
    for row in data[1:]:
        record = dict(zip(headers, row))
        fips = record.get("state", "").zfill(2)
        home_value = _to_int(record.get("B25077_001E"))
        monthly_rent = _to_int(record.get("B25064_001E"))
        total_units = _to_int(record.get("B25002_001E"))
        vacant_units = _to_int(record.get("B25002_003E"))

        vacancy_rate = None
        if total_units and vacant_units:
            vacancy_rate = round(vacant_units / total_units * 100, 2)

        result[fips] = {
            "median_home_value": home_value,
            "median_monthly_rent": monthly_rent,
            "vacancy_rate": vacancy_rate,
        }
    return result


def _to_int(val) -> Optional[int]:
    try:
        v = int(val)
        return v if v > 0 else None
    except (TypeError, ValueError):
        return None
