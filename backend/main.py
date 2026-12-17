from __future__ import annotations

import json
import os
from typing import Any

from fastapi import Body, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from db import GardenDatabase
from services import (
    analyze_with_optional_gemini,
    build_simulated_diagnosis,
    build_simulated_forecast,
    fetch_optional_live_weather,
    inspect_leaf_image_bytes,
)

ALLOWED_SECTIONS = {"beds", "tasks", "location", "devices", "posts", "savedPosts"}

app = FastAPI(title="Verda Gardening API", version="1.0.0")

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://127.0.0.1:5173,http://localhost:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = GardenDatabase()


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "databaseEngine": db.engine,
        "aiVisionConfigured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "weatherApiConfigured": bool(os.getenv("OPENWEATHER_API_KEY", "").strip()),
    }


@app.get("/api/bootstrap")
def get_bootstrap_state() -> dict[str, Any]:
    sections: dict[str, Any] = {}
    for section in ALLOWED_SECTIONS:
        val = db.get_section(section)
        if val is not None:
            sections[section] = val

    return {
        "databaseEngine": db.engine,
        "aiVisionConfigured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "weatherApiConfigured": bool(os.getenv("OPENWEATHER_API_KEY", "").strip()),
        "sections": sections,
        "diagnoses": db.list_diagnoses(),
    }


@app.put("/api/state/{section}")
def save_section_state(section: str, payload: Any = Body(...)) -> dict[str, str]:
    if section not in ALLOWED_SECTIONS:
        raise HTTPException(status_code=404, detail=f"Unknown garden state section: {section}")
    db.set_section(section, payload)
    return {"status": "saved", "section": section}


@app.post("/api/plant-doctor/analyze")
async def analyze_plant_issue(
    plant_name: str = Form(""),
    image_label: str = Form("Manual symptom check"),
    symptoms_json: str = Form("[]"),
    notes: str = Form(""),
    image: UploadFile | None = File(None),
) -> dict[str, Any]:
    try:
        parsed_symptoms = json.loads(symptoms_json)
        symptoms = [str(s) for s in parsed_symptoms] if isinstance(parsed_symptoms, list) else []
    except json.JSONDecodeError:
        symptoms = []

    image_bytes: bytes | None = None
    image_mime: str | None = None
    color_signal = ""
    effective_label = image_label

    if image is not None:
        image_bytes = await image.read()
        image_mime = image.content_type or "image/jpeg"
        effective_label = image.filename or image_label
        color_signal = inspect_leaf_image_bytes(image_bytes)

    diagnosis = await analyze_with_optional_gemini(
        plant_name=plant_name,
        image_label=effective_label,
        symptoms=symptoms,
        notes=notes,
        image_bytes=image_bytes,
        image_mime=image_mime,
    )

    if diagnosis is None:
        diagnosis = build_simulated_diagnosis(
            plant_name=plant_name,
            image_label=effective_label,
            symptoms=symptoms,
            notes=notes,
            image_color_signal=color_signal,
        )

    db.save_diagnosis(diagnosis)
    return diagnosis


@app.delete("/api/plant-doctor/history")
def clear_doctor_history() -> dict[str, str]:
    db.clear_diagnoses()
    return {"status": "cleared"}


@app.get("/api/weather")
async def get_weather_forecast(
    city: str = "Portland, OR",
    climate: str = "temperate",
    lat: float | None = None,
    lon: float | None = None,
) -> dict[str, Any]:
    live_days = await fetch_optional_live_weather(city=city, lat=lat, lon=lon)
    if live_days is not None:
        return {"simulated": False, "source": "openweather-proxy", "days": live_days}
    return {"simulated": True, "source": "climate-heuristic", "days": build_simulated_forecast(climate)}


@app.post("/api/devices/{zone_id}/drip")
def trigger_device_drip(zone_id: str, moisture_pct: int = Body(45, embed=True), active: bool = Body(True, embed=True)) -> dict[str, Any]:
    action = "start_demo_drip" if active else "stop_demo_drip"
    db.log_device_event(zone_id=zone_id, action=action, moisture_pct=moisture_pct)
    return {"status": "logged", "zoneId": zone_id, "action": action}
