import { useEffect, useState } from 'react';
import { Battery, CloudRain, Cpu, Droplets, Play, Server, Sun, Thermometer } from 'lucide-react';
import { logDeviceDripViaBackend } from '../api/client';
import { SmartZoneDevice, WeatherDay } from '../types/garden';

interface SmartDevicesViewProps {
  devices: SmartZoneDevice[];
  forecast: WeatherDay[];
  onUpdateDevices: (next: SmartZoneDevice[]) => void;
}

export function SmartDevicesView({ devices, forecast, onUpdateDevices }: SmartDevicesViewProps) {
  const [liveTelemetryDemo, setLiveTelemetryDemo] = useState(true);
  const rainLikelyToday = (forecast[0]?.rainChancePct ?? 0) >= 55;

  // Gentle simulated sensor drift when live demo is toggled on
  useEffect(() => {
    if (!liveTelemetryDemo) return;
    const timer = window.setInterval(() => {
      onUpdateDevices(
        devices.map((dev) => {
          const delta = dev.isWateringNow ? 2 : Math.random() > 0.65 ? -1 : 0;
          const nextMoisture = Math.min(82, Math.max(18, dev.soilMoisturePct + delta));
          return {
            ...dev,
            soilMoisturePct: nextMoisture,
            isWateringNow: dev.isWateringNow && nextMoisture < dev.targetMoisturePct + 8,
          };
        }),
      );
    }, 3500);
    return () => window.clearInterval(timer);
  }, [liveTelemetryDemo, devices, onUpdateDevices]);

  function toggleAutoWatering(id: string) {
    onUpdateDevices(
      devices.map((d) => (d.id === id ? { ...d, autoWateringEnabled: !d.autoWateringEnabled } : d)),
    );
  }

  function toggleRainSkip(id: string) {
    onUpdateDevices(
      devices.map((d) => (d.id === id ? { ...d, rainSkipEnabled: !d.rainSkipEnabled } : d)),
    );
  }

  function updateTarget(id: string, target: number) {
    onUpdateDevices(devices.map((d) => (d.id === id ? { ...d, targetMoisturePct: target } : d)));
  }

  function triggerDemoCycle(id: string) {
    onUpdateDevices(
      devices.map((d) => {
        if (d.id !== id) return d;
        const nextActive = !d.isWateringNow;
        void logDeviceDripViaBackend(d.id, d.soilMoisturePct, nextActive);
        return {
          ...d,
          isWateringNow: nextActive,
          lastWateredLabel: nextActive ? 'Active demo drip cycle' : 'Just now · Demo cycle stopped',
        };
      }),
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Cpu size={14} /> Smart-Device Support
          </div>
          <h1 className="page-title">Soil sensors & automated watering controls</h1>
          <p className="page-lead">
            Monitor soil moisture, soil temperature, and sunlight zones, and configure rain-aware drip irrigation thresholds.
          </p>
        </div>

        <label className="pill pill-amber" style={{ cursor: 'pointer', padding: '7px 12px' }}>
          <input
            type="checkbox"
            checked={liveTelemetryDemo}
            onChange={(e) => setLiveTelemetryDemo(e.target.checked)}
            style={{ accentColor: 'var(--green-800)' }}
          />
          Simulated Telemetry Feed: {liveTelemetryDemo ? 'Running' : 'Paused'}
        </label>
      </div>

      <div className="demo-banner">
        <Cpu size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Sample Device Data & Demo Controls:</strong> No physical IoT hub or MQTT broker is connected. Moisture readings, valve states, and drip cycles below are simulated locally so you can test schedules and threshold controls safely.
        </div>
      </div>

      <div className="grid-3">
        {devices.map((dev) => {
          const needsMoisture = dev.soilMoisturePct < dev.targetMoisturePct;
          const rainHold = rainLikelyToday && dev.rainSkipEnabled;
          return (
            <article key={dev.id} className="card stack-md">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span className="pill pill-amber" style={{ marginBottom: 6 }}>
                    Sample Sensor Node
                  </span>
                  <h2 style={{ fontSize: '1.08rem' }}>{dev.name}</h2>
                </div>
                <span className="pill">
                  <Battery size={13} /> {dev.batteryPct}%
                </span>
              </div>

              <div className="grid-3" style={{ gap: 8 }}>
                <div className="card card-sky" style={{ padding: 10, textAlign: 'center' }}>
                  <Droplets size={16} color="var(--sky-700)" style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{dev.soilMoisturePct}%</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>Moisture</div>
                </div>
                <div className="card" style={{ padding: 10, textAlign: 'center', background: 'var(--bg-canvas)' }}>
                  <Thermometer size={16} color="var(--terra-600)" style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{dev.soilTempC}°C</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>Soil Temp</div>
                </div>
                <div className="card card-amber" style={{ padding: 10, textAlign: 'center' }}>
                  <Sun size={16} color="var(--amber-700)" style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{Math.round(dev.lightLux / 1000)}k</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>Lux Light</div>
                </div>
              </div>

              <div>
                <div className="row-between" style={{ fontSize: '0.84rem', marginBottom: 4 }}>
                  <label htmlFor={`target-${dev.id}`} style={{ fontWeight: 600 }}>
                    Target Moisture Threshold
                  </label>
                  <span>{dev.targetMoisturePct}%</span>
                </div>
                <input
                  id={`target-${dev.id}`}
                  type="range"
                  min={20}
                  max={70}
                  value={dev.targetMoisturePct}
                  onChange={(e) => updateTarget(dev.id, Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--green-800)' }}
                />
                <div style={{ fontSize: '0.78rem', color: needsMoisture ? 'var(--amber-700)' : 'var(--green-800)' }}>
                  {needsMoisture
                    ? `Below target (${dev.soilMoisturePct}% < ${dev.targetMoisturePct}%)`
                    : 'Moisture inside healthy range'}
                </div>
              </div>

              <div className="stack-sm" style={{ fontSize: '0.88rem' }}>
                <label className="row-between" style={{ cursor: 'pointer' }}>
                  <span>Auto-watering schedule</span>
                  <input
                    type="checkbox"
                    checked={dev.autoWateringEnabled}
                    onChange={() => toggleAutoWatering(dev.id)}
                    style={{ width: 17, height: 17, accentColor: 'var(--green-800)' }}
                  />
                </label>

                <label className="row-between" style={{ cursor: 'pointer' }}>
                  <span>Skip cycle when rain is forecast</span>
                  <input
                    type="checkbox"
                    checked={dev.rainSkipEnabled}
                    onChange={() => toggleRainSkip(dev.id)}
                    style={{ width: 17, height: 17, accentColor: 'var(--green-800)' }}
                  />
                </label>
              </div>

              {rainHold && (
                <div className="pill pill-sky" style={{ justifyContent: 'center' }}>
                  <CloudRain size={14} /> Rain-skip active for today’s forecast
                </div>
              )}

              <div className="row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{dev.lastWateredLabel}</span>
                <button
                  type="button"
                  className={`btn btn-sm ${dev.isWateringNow ? 'btn-terra' : 'btn-primary'}`}
                  onClick={() => triggerDemoCycle(dev.id)}
                >
                  <Play size={14} /> {dev.isWateringNow ? 'Stop Demo Drip' : 'Run 5-min Demo Drip'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="card stack-sm" aria-label="Hardware integration architecture">
        <div className="row-wrap" style={{ gap: 8 }}>
          <Server size={18} color="var(--green-800)" />
          <h2 className="section-title">Connecting Real Sensors Later (Backend Proxy Pattern)</h2>
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
          To keep API tokens and local controller credentials out of the browser, point a backend service (such as FastAPI or Home Assistant webhook proxy) at <code>VITE_API_BASE_URL</code> and relay MQTT/REST valve commands server-side.
        </p>
      </section>
    </div>
  );
}
