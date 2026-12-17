from __future__ import annotations

import base64
import io
import json
import os
import time
from datetime import datetime
from typing import Any

import httpx

CLIMATE_BASE_TEMPS: dict[str, dict[str, int]] = {
    "temperate": {"high": 17, "low": 8, "rain": 45},
    "mediterranean": {"high": 24, "low": 13, "rain": 10},
    "continental": {"high": 14, "low": 3, "rain": 25},
    "subtropical": {"high": 26, "low": 17, "rain": 40},
    "tropical": {"high": 29, "low": 22, "rain": 55},
}


def inspect_leaf_image_bytes(image_bytes: bytes) -> str:
    """Inspect leaf color balance locally using Pillow if available."""
    if not image_bytes:
        return ""
    try:
        from PIL import Image  # type: ignore[import-not-found]

        with Image.open(io.BytesIO(image_bytes)) as img:
            rgb = img.convert("RGB").resize((48, 48))
            pixels = list(rgb.getdata())
    except Exception:
        return "uploaded photo (pixel heuristic skipped)"

    yellow_count = 0
    pale_white_count = 0
    brown_count = 0
    for r, g, b in pixels:
        if r > 170 and g > 140 and b < 110:
            yellow_count += 1
        if r > 210 and g > 210 and b > 205:
            pale_white_count += 1
        if 110 < r < 185 and g < 120 and b < 90:
            brown_count += 1

    signals: list[str] = []
    if yellow_count > 120:
        signals.append("yellow patches")
    if pale_white_count > 240:
        signals.append("white pale areas")
    if brown_count > 140:
        signals.append("brown spot margins")
    return ", ".join(signals) if signals else "predominantly green foliage"


def build_simulated_diagnosis(
    plant_name: str,
    image_label: str,
    symptoms: list[str],
    notes: str,
    image_color_signal: str = "",
) -> dict[str, Any]:
    text = f"{' '.join(symptoms)} {notes} {image_label} {image_color_signal}".lower()

    likely_condition = "Mild Environmental or Moisture Stress"
    confidence_pct = 58
    differentials = [
        "Early nutrient imbalance (magnesium or nitrogen dip)",
        "Transplant shock or fluctuating root moisture",
    ]
    immediate_steps = [
        "Check soil moisture 2 inches below the surface before watering again.",
        "Remove severely damaged leaves cleanly with sanitized shears.",
        "Verify the plant receives its target sunlight without scorching afternoon glare.",
    ]
    prevention_tips = [
        "Water steadily at soil level in the morning rather than splashing foliage.",
        "Top-dress with 1 inch of finished compost to buffer moisture and nutrients.",
    ]

    if any(word in text for word in ("white", "powdery", "dust")):
        likely_condition = "Powdery Mildew (Fungal Surface Infection)"
        confidence_pct = 76
        differentials = [
            "Downy mildew (more common on leaf undersides in wet weather)",
            "Hard-water mineral residue from overhead misting",
        ]
        immediate_steps = [
            "Trim away the most heavily coated older leaves and dispose of them outside your compost pile.",
            "Improve airflow by spacing nearby stems or thinning crowded lower growth.",
            "Spray affected foliage early in the morning with a mild potassium bicarbonate or neem-soap spray (test one leaf first).",
        ]
        prevention_tips = [
            "Water strictly at the root zone in morning hours so leaves stay dry.",
            "Avoid excess high-nitrogen fertilizer that produces overly tender tissue.",
        ]
    elif any(word in text for word in ("curled", "sticky", "insect", "aphid")):
        likely_condition = "Sap-Sucking Pests (Likely Aphids or Whiteflies)"
        confidence_pct = 74
        differentials = [
            "Thrips or spider mites on warm dry foliage",
            "Wind-curl stress on tender new shoots",
        ]
        immediate_steps = [
            "Inspect undersides of curled shoot tips and rinse clusters with a firm stream of cool water.",
            "Apply gentle insecticidal soap directly to visible pests at dusk to protect bees.",
            "Check for ants tending aphids along stems and prune heavily colonized tips.",
        ]
        prevention_tips = [
            "Plant marigolds or nasturtiums nearby to attract ladybugs and hoverflies.",
            "Avoid over-feeding quick-release nitrogen.",
        ]
    elif "spot" in text or "ring" in text or ("yellow" in text and "lower" in text):
        likely_condition = "Early Blight or Lower-Leaf Nitrogen/Moisture Stress"
        confidence_pct = 67
        differentials = [
            "Septoria leaf spot (small speckled spots spreading upward)",
            "Natural aging of shaded lower leaves or mild nitrogen deficiency",
        ]
        immediate_steps = [
            "Prune off yellowed or spotted lower leaves within 8 inches of the soil line.",
            "Add a clean 2-inch straw or leaf mulch barrier to stop soil splash.",
            "Feed lightly with balanced organic liquid fertilizer if upper leaves look pale.",
        ]
        prevention_tips = [
            "Rotate nightshades (tomatoes, peppers) to a fresh bed next season.",
            "Stake vines early so foliage dries quickly after dew or rain.",
        ]
    elif any(word in text for word in ("crispy", "brown", "wilt", "droop")):
        likely_condition = "Root Hydration Imbalance (Heat Stress or Root Saturation)"
        confidence_pct = 64
        differentials = [
            "Pot-bound roots drying quickly on sunny patios",
            "Blocked container drainage causing root hypoxia",
        ]
        immediate_steps = [
            "Check 2 inches deep: soak deeply if bone dry, or pause watering and elevate pots if soggy.",
            "Shift stressed pots out of harsh afternoon concrete glare.",
            "Trim only dead crispy tips while preserving healthy green leaf tissue.",
        ]
        prevention_tips = [
            "Use breathable containers with coarse perlite for brisk drainage.",
            "Group moisture-loving herbs separately from drought-tolerant Mediterranean herbs.",
        ]
    elif any(word in text for word in ("hole", "chew", "slug")):
        likely_condition = "Chewing Garden Pests (Caterpillars, Slugs, or Beetles)"
        confidence_pct = 71
        differentials = [
            "Nighttime slug or snail grazing (look for silvery trails)",
            "Cabbage loopers or flea beetles on brassicas",
        ]
        immediate_steps = [
            "Check leaf undersides and mulch at dusk with a flashlight and hand-pick pests.",
            "Clear damp debris touching young stems.",
            "Cover vulnerable leafy crops with breathable fine insect mesh hoops.",
        ]
        prevention_tips = [
            "Water in the morning so soil surfaces dry before nightfall.",
            "Encourage ground beetles and birds with diverse border plantings.",
        ]

    confidence_band = (
        "Moderate-High" if confidence_pct >= 74 else "Moderate" if confidence_pct >= 62 else "Low"
    )
    now_label = datetime.now().strftime("%b %d, %I:%M %p")
    return {
        "id": f"diag-{int(time.time() * 1000)}",
        "createdAt": now_label,
        "plantName": plant_name.strip() or "Garden Plant",
        "imageLabel": image_label,
        "symptoms": symptoms if symptoms else ["Visual inspection"],
        "notes": notes,
        "likelyCondition": likely_condition,
        "confidencePct": confidence_pct,
        "confidenceBand": confidence_band,
        "differentials": differentials,
        "immediateSteps": immediate_steps,
        "preventionTips": prevention_tips,
        "imageColorSignal": image_color_signal or None,
        "analysisMode": "simulated-python",
    }


async def analyze_with_optional_gemini(
    plant_name: str,
    image_label: str,
    symptoms: list[str],
    notes: str,
    image_bytes: bytes | None,
    image_mime: str | None,
) -> dict[str, Any] | None:
    """Call Gemini REST API server-side if GEMINI_API_KEY is configured; otherwise return None."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    prompt = (
        "You are a careful, practical botany assistant. Analyze this garden plant symptom report and return ONLY JSON "
        "with keys: likelyCondition (string), confidencePct (integer 25-90), confidenceBand ('Low'|'Moderate'|'Moderate-High'), "
        "differentials (array of 2-3 strings), immediateSteps (array of 3 concise organic/cultural steps), "
        "preventionTips (array of 2 concise tips). Be honest about uncertainty.\n"
        f"Plant: {plant_name or 'Unknown garden plant'}\n"
        f"Symptoms: {', '.join(symptoms) if symptoms else 'Visual inspection'}\n"
        f"Notes: {notes or 'None'}"
    )
    parts: list[dict[str, Any]] = [{"text": prompt}]
    if image_bytes and image_mime:
        parts.append(
            {
                "inline_data": {
                    "mime_type": image_mime,
                    "data": base64.b64encode(image_bytes).decode("ascii"),
                }
            }
        )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
    }
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, params={"key": api_key}, json=payload)
            resp.raise_for_status()
            data = resp.json()
        raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(raw_text)
        return {
            "id": f"diag-{int(time.time() * 1000)}",
            "createdAt": datetime.now().strftime("%b %d, %I:%M %p"),
            "plantName": plant_name.strip() or "Garden Plant",
            "imageLabel": image_label,
            "symptoms": symptoms if symptoms else ["Visual inspection"],
            "notes": notes,
            "likelyCondition": str(parsed["likelyCondition"]),
            "confidencePct": max(20, min(95, int(parsed["confidencePct"]))),
            "confidenceBand": str(parsed.get("confidenceBand", "Moderate")),
            "differentials": [str(x) for x in parsed.get("differentials", [])][:3],
            "immediateSteps": [str(x) for x in parsed.get("immediateSteps", [])][:4],
            "preventionTips": [str(x) for x in parsed.get("preventionTips", [])][:3],
            "imageColorSignal": "Live server-side vision check",
            "analysisMode": "live-ai",
        }
    except Exception:
        return None


def build_simulated_forecast(climate: str) -> list[dict[str, Any]]:
    base = CLIMATE_BASE_TEMPS.get(climate, CLIMATE_BASE_TEMPS["temperate"])
    return [
        {
            "dayLabel": "Today",
            "condition": "Light Rain" if base["rain"] >= 45 else "Partly Cloudy",
            "highC": base["high"],
            "lowC": base["low"],
            "rainChancePct": base["rain"] + 15,
            "humidityPct": 68,
        },
        {
            "dayLabel": "Tomorrow",
            "condition": "Sunny" if base["high"] >= 25 else "Warm & Breezy",
            "highC": base["high"] + 2,
            "lowC": base["low"] + 1,
            "rainChancePct": max(5, base["rain"] - 20),
            "humidityPct": 54,
        },
        {
            "dayLabel": "Day 3",
            "condition": "Sunny",
            "highC": base["high"] + 3,
            "lowC": base["low"] + 1,
            "rainChancePct": 10,
            "humidityPct": 48,
        },
        {
            "dayLabel": "Day 4",
            "condition": "Chilly Night" if base["low"] <= 4 else "Partly Cloudy",
            "highC": base["high"] - 1,
            "lowC": base["low"] - 2,
            "rainChancePct": 25,
            "humidityPct": 60,
        },
        {
            "dayLabel": "Day 5",
            "condition": "Light Rain" if base["rain"] >= 30 else "Sunny",
            "highC": base["high"],
            "lowC": base["low"],
            "rainChancePct": min(85, base["rain"] + 20),
            "humidityPct": 72,
        },
    ]


async def fetch_optional_live_weather(city: str, lat: float | None, lon: float | None) -> list[dict[str, Any]] | None:
    """Proxy OpenWeatherMap 5-day forecast if OPENWEATHER_API_KEY is configured server-side."""
    api_key = os.getenv("OPENWEATHER_API_KEY", "").strip()
    if not api_key:
        return None
    params: dict[str, Any] = {"appid": api_key, "units": "metric"}
    if lat is not None and lon is not None:
        params["lat"] = lat
        params["lon"] = lon
    else:
        params["q"] = city.split("(")[0].strip()

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get("https://api.openweathermap.org/data/2.5/forecast", params=params)
            resp.raise_for_status()
            payload = resp.json()
        buckets: dict[str, list[dict[str, Any]]] = {}
        for item in payload.get("list", []):
            date_key = item["dt_txt"][:10]
            buckets.setdefault(date_key, []).append(item)

        days: list[dict[str, Any]] = []
        for idx, (date_key, entries) in enumerate(list(buckets.items())[:5]):
            highs = [e["main"]["temp_max"] for e in entries]
            lows = [e["main"]["temp_min"] for e in entries]
            pops = [round(e.get("pop", 0) * 100) for e in entries]
            humidities = [e["main"]["humidity"] for e in entries]
            label = "Today" if idx == 0 else "Tomorrow" if idx == 1 else f"Day {idx + 1}"
            rain_pct = max(pops) if pops else 0
            condition = "Light Rain" if rain_pct >= 50 else "Partly Cloudy" if rain_pct >= 25 else "Sunny"
            days.append(
                {
                    "dayLabel": label,
                    "condition": condition,
                    "highC": round(max(highs)),
                    "lowC": round(min(lows)),
                    "rainChancePct": rain_pct,
                    "humidityPct": round(sum(humidities) / len(humidities)),
                }
            )
        return days if days else None
    except Exception:
        return None
