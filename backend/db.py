from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_SQLITE_PATH = BASE_DIR / "verda.db"


class GardenDatabase:
    """Persists Verda garden state, plant diagnoses, and device logs in SQLite or PostgreSQL."""

    def __init__(self) -> None:
        self.database_url = os.getenv("DATABASE_URL", "").strip()
        self.engine = "postgresql" if self.database_url.startswith(("postgres://", "postgresql://")) else "sqlite"
        self.sqlite_path = Path(os.getenv("VERDA_SQLITE_PATH", str(DEFAULT_SQLITE_PATH)))
        self._init_schema()

    @contextmanager
    def _connect(self) -> Iterator[Any]:
        if self.engine == "postgresql":
            try:
                import psycopg  # type: ignore[import-not-found]
            except ImportError as exc:
                raise RuntimeError(
                    "DATABASE_URL is set to PostgreSQL, but 'psycopg' is not installed. "
                    "Install psycopg[binary] or unset DATABASE_URL to use SQLite."
                ) from exc
            with psycopg.connect(self.database_url) as conn:
                yield conn
            return

        self.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(self.sqlite_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self._connect() as conn:
            cur = conn.cursor()
            if self.engine == "postgresql":
                schema_path = BASE_DIR / "schema.sql"
                cur.execute(schema_path.read_text(encoding="utf-8"))
            else:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS garden_state (
                        section TEXT PRIMARY KEY,
                        payload_json TEXT NOT NULL,
                        updated_at TEXT NOT NULL
                    )
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS plant_diagnoses (
                        id TEXT PRIMARY KEY,
                        created_at TEXT NOT NULL,
                        plant_name TEXT NOT NULL,
                        image_label TEXT NOT NULL,
                        symptoms_json TEXT NOT NULL,
                        notes TEXT NOT NULL,
                        likely_condition TEXT NOT NULL,
                        confidence_pct INTEGER NOT NULL,
                        confidence_band TEXT NOT NULL,
                        differentials_json TEXT NOT NULL,
                        immediate_steps_json TEXT NOT NULL,
                        prevention_tips_json TEXT NOT NULL,
                        image_color_signal TEXT,
                        analysis_mode TEXT NOT NULL DEFAULT 'simulated-python'
                    )
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS smart_device_events (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        zone_id TEXT NOT NULL,
                        action TEXT NOT NULL,
                        moisture_pct INTEGER NOT NULL,
                        created_at TEXT NOT NULL
                    )
                    """
                )

    def _placeholder(self) -> str:
        return "%s" if self.engine == "postgresql" else "?"

    def get_section(self, section: str) -> Any | None:
        ph = self._placeholder()
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute(f"SELECT payload_json FROM garden_state WHERE section = {ph}", (section,))
            row = cur.fetchone()
            if not row:
                return None
            raw = row["payload_json"] if isinstance(row, sqlite3.Row) else row[0]
            return json.loads(raw)

    def set_section(self, section: str, payload: Any) -> None:
        ph = self._placeholder()
        now_iso = datetime.now(timezone.utc).isoformat()
        encoded = json.dumps(payload)
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute(
                f"""
                INSERT INTO garden_state (section, payload_json, updated_at)
                VALUES ({ph}, {ph}, {ph})
                ON CONFLICT(section) DO UPDATE SET
                    payload_json = excluded.payload_json,
                    updated_at = excluded.updated_at
                """,
                (section, encoded, now_iso),
            )

    def list_diagnoses(self, limit: int = 12) -> list[dict[str, Any]]:
        ph = self._placeholder()
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute(
                f"""
                SELECT id, created_at, plant_name, image_label, symptoms_json, notes,
                       likely_condition, confidence_pct, confidence_band,
                       differentials_json, immediate_steps_json, prevention_tips_json,
                       image_color_signal, analysis_mode
                FROM plant_diagnoses
                ORDER BY rowid DESC
                LIMIT {ph}
                """
                if self.engine == "sqlite"
                else f"""
                SELECT id, created_at, plant_name, image_label, symptoms_json, notes,
                       likely_condition, confidence_pct, confidence_band,
                       differentials_json, immediate_steps_json, prevention_tips_json,
                       image_color_signal, analysis_mode
                FROM plant_diagnoses
                ORDER BY created_at DESC
                LIMIT {ph}
                """,
                (limit,),
            )
            rows = cur.fetchall()
            results: list[dict[str, Any]] = []
            for row in rows:
                r = dict(row) if isinstance(row, sqlite3.Row) else {
                    "id": row[0],
                    "created_at": row[1],
                    "plant_name": row[2],
                    "image_label": row[3],
                    "symptoms_json": row[4],
                    "notes": row[5],
                    "likely_condition": row[6],
                    "confidence_pct": row[7],
                    "confidence_band": row[8],
                    "differentials_json": row[9],
                    "immediate_steps_json": row[10],
                    "prevention_tips_json": row[11],
                    "image_color_signal": row[12],
                    "analysis_mode": row[13],
                }
                results.append(
                    {
                        "id": r["id"],
                        "createdAt": r["created_at"],
                        "plantName": r["plant_name"],
                        "imageLabel": r["image_label"],
                        "symptoms": json.loads(r["symptoms_json"]),
                        "notes": r["notes"],
                        "likelyCondition": r["likely_condition"],
                        "confidencePct": r["confidence_pct"],
                        "confidenceBand": r["confidence_band"],
                        "differentials": json.loads(r["differentials_json"]),
                        "immediateSteps": json.loads(r["immediate_steps_json"]),
                        "preventionTips": json.loads(r["prevention_tips_json"]),
                        "imageColorSignal": r["image_color_signal"],
                        "analysisMode": r["analysis_mode"],
                    }
                )
            return results

    def save_diagnosis(self, diag: dict[str, Any]) -> None:
        ph = self._placeholder()
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute(
                f"""
                INSERT INTO plant_diagnoses (
                    id, created_at, plant_name, image_label, symptoms_json, notes,
                    likely_condition, confidence_pct, confidence_band,
                    differentials_json, immediate_steps_json, prevention_tips_json,
                    image_color_signal, analysis_mode
                ) VALUES ({', '.join([ph] * 14)})
                """,
                (
                    diag["id"],
                    diag["createdAt"],
                    diag["plantName"],
                    diag["imageLabel"],
                    json.dumps(diag["symptoms"]),
                    diag["notes"],
                    diag["likelyCondition"],
                    int(diag["confidencePct"]),
                    diag["confidenceBand"],
                    json.dumps(diag["differentials"]),
                    json.dumps(diag["immediateSteps"]),
                    json.dumps(diag["preventionTips"]),
                    diag.get("imageColorSignal"),
                    diag.get("analysisMode", "simulated-python"),
                ),
            )

    def clear_diagnoses(self) -> None:
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute("DELETE FROM plant_diagnoses")

    def log_device_event(self, zone_id: str, action: str, moisture_pct: int) -> None:
        ph = self._placeholder()
        now_iso = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            cur = conn.cursor()
            cur.execute(
                f"INSERT INTO smart_device_events (zone_id, action, moisture_pct, created_at) VALUES ({ph}, {ph}, {ph}, {ph})",
                (zone_id, action, moisture_pct, now_iso),
            )
