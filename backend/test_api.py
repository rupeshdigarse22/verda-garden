from __future__ import annotations

import io
import os
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

# Point test suite at an isolated temporary SQLite DB before importing main
tmp_dir = tempfile.mkdtemp(prefix="verda-test-")
os.environ["VERDA_SQLITE_PATH"] = str(Path(tmp_dir) / "test_verda.db")

from main import app  # noqa: E402

client = TestClient(app)


def run_tests() -> None:
    health = client.get("/api/health")
    assert health.status_code == 200, health.text
    assert health.json()["status"] == "ok"
    assert health.json()["databaseEngine"] == "sqlite"

    # Save and bootstrap state
    put_resp = client.put("/api/state/beds", json=[{"id": "bed-test", "name": "Test Bed"}])
    assert put_resp.status_code == 200, put_resp.text

    boot = client.get("/api/bootstrap")
    assert boot.status_code == 200, boot.text
    assert boot.json()["sections"]["beds"][0]["name"] == "Test Bed"

    # Test Plant Doctor with a generated PNG upload
    img = Image.new("RGB", (64, 64), color=(215, 195, 65))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    diag = client.post(
        "/api/plant-doctor/analyze",
        data={
            "plant_name": "Cherry Tomato",
            "image_label": "yellow_leaf.png",
            "symptoms_json": '["Yellowing lower leaves", "Dark spots or rings"]',
            "notes": "Lower foliage spotted",
        },
        files={"image": ("yellow_leaf.png", buf, "image/png")},
    )
    assert diag.status_code == 200, diag.text
    payload = diag.json()
    assert payload["analysisMode"] == "simulated-python"
    assert "yellow patches" in (payload.get("imageColorSignal") or "")
    assert 20 <= payload["confidencePct"] <= 95

    # Verify history persisted and clears cleanly
    boot_after = client.get("/api/bootstrap").json()
    assert len(boot_after["diagnoses"]) == 1
    cleared = client.delete("/api/plant-doctor/history")
    assert cleared.status_code == 200

    # Weather & smart device endpoints
    weather = client.get("/api/weather", params={"city": "Seattle", "climate": "temperate"})
    assert weather.status_code == 200
    assert weather.json()["simulated"] is True
    assert len(weather.json()["days"]) == 5

    drip = client.post("/api/devices/zone-south-bed/drip", json={"moisture_pct": 44, "active": True})
    assert drip.status_code == 200
    assert drip.json()["action"] == "start_demo_drip"

    print("ALL FASTAPI TESTS PASSED")


if __name__ == "__main__":
    run_tests()
