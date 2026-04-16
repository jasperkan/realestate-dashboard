import httpx
from typing import Optional


BLS_API_URL = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
START_YEAR = "2019"
END_YEAR = "2024"


def _series_id(fips: str) -> str:
    # LAUS state unemployment rate: LAUST{2-digit-fips}0000000000003
    return f"LAUST{fips.zfill(2)}0000000000003"


async def fetch_state_unemployment(
    fips_list: list,
    api_key: Optional[str] = None,
) -> dict:
    series_ids = [_series_id(f) for f in fips_list]
    all_data = {}

    # BLS allows 50 series per request without a key
    chunk_size = 50 if not api_key else 500
    for i in range(0, len(series_ids), chunk_size):
        chunk_ids = series_ids[i : i + chunk_size]
        chunk_fips = fips_list[i : i + chunk_size]

        payload = {
            "seriesid": chunk_ids,
            "startyear": START_YEAR,
            "endyear": END_YEAR,
            "annualaverage": True,
        }
        if api_key:
            payload["registrationkey"] = api_key

        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.post(BLS_API_URL, json=payload)
                resp.raise_for_status()
                result = resp.json()
        except Exception:
            # Return empty history for this chunk on failure
            for fips in chunk_fips:
                all_data[fips] = []
            continue

        series_list = result.get("Results", {}).get("series", [])
        for j, series in enumerate(series_list):
            if j >= len(chunk_fips):
                break
            fips = chunk_fips[j]
            history = []
            for item in series.get("data", []):
                if item.get("period") == "M13":  # M13 = annual average
                    try:
                        history.append({
                            "year": int(item["year"]),
                            "rate": float(item["value"]),
                        })
                    except (KeyError, ValueError):
                        pass
            history.sort(key=lambda x: x["year"])
            all_data[fips] = history

        # Fill any missing fips from this chunk
        for fips in chunk_fips:
            if fips not in all_data:
                all_data[fips] = []

    return all_data
