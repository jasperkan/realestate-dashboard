from typing import Optional


def compute_cap_rate(
    median_home_value: Optional[int],
    median_monthly_rent: Optional[int],
) -> Optional[float]:
    if not median_home_value or not median_monthly_rent:
        return None
    return round((median_monthly_rent * 12) / median_home_value * 100, 2)


def compute_price_to_rent_ratio(
    median_home_value: Optional[int],
    median_monthly_rent: Optional[int],
) -> Optional[float]:
    if not median_home_value or not median_monthly_rent:
        return None
    return round(median_home_value / (median_monthly_rent * 12), 1)


def _normalize(val: float, values: list, invert: bool = False) -> float:
    min_v = min(values)
    max_v = max(values)
    if max_v == min_v:
        return 0.5
    n = (val - min_v) / (max_v - min_v)
    return 1.0 - n if invert else n


def compute_investment_scores(states: list) -> list:
    """
    Compute a 0–100 investment score for each state.
    Weights: cap_rate 40%, vacancy_rate 25%, unemployment_rate 35%.
    Higher score = better investment market.
    """
    cap_rates = [s["cap_rate"] for s in states if s.get("cap_rate") is not None]
    vacancy_rates = [s["vacancy_rate"] for s in states if s.get("vacancy_rate") is not None]
    unemp_rates = [s["unemployment_rate"] for s in states if s.get("unemployment_rate") is not None]

    for state in states:
        cr = state.get("cap_rate")
        vr = state.get("vacancy_rate")
        ur = state.get("unemployment_rate")

        if cr is None or vr is None or ur is None:
            state["investment_score"] = None
            continue

        score = (
            0.40 * _normalize(cr, cap_rates, invert=False) +   # higher cap rate = better
            0.25 * _normalize(vr, vacancy_rates, invert=True) + # lower vacancy = better
            0.35 * _normalize(ur, unemp_rates, invert=True)     # lower unemployment = better
        )
        state["investment_score"] = round(score * 100, 1)

    return states


def assign_ranks(states: list) -> list:
    scored = [s for s in states if s.get("investment_score") is not None]
    unscored = [s for s in states if s.get("investment_score") is None]
    scored.sort(key=lambda x: x["investment_score"], reverse=True)
    for i, s in enumerate(scored):
        s["rank"] = i + 1
    for s in unscored:
        s["rank"] = None
    return scored + unscored
