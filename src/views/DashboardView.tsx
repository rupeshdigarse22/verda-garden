import {
  ArrowRight,
  CalendarCheck,
  CloudRain,
  Compass,
  Cpu,
  LayoutGrid,
  Leaf,
  MapPin,
  Stethoscope,
  Sun,
  Users,
} from 'lucide-react';
import { PLANT_MAP } from '../data/plants';
import { getSeasonalRecommendations, getWeatherAdvice } from '../utils/gardenLogic';
import {
  AppView,
  CareTask,
  GardenBed,
  LocationProfile,
  Plant,
  SeasonName,
  SmartZoneDevice,
  WeatherDay,
} from '../types/garden';
import { PlantIllustration } from '../components/PlantIllustration';

interface DashboardViewProps {
  beds: GardenBed[];
  tasks: CareTask[];
  forecast: WeatherDay[];
  location: LocationProfile;
  season: SeasonName;
  devices: SmartZoneDevice[];
  onNavigate: (view: AppView) => void;
  onToggleTask: (taskId: string) => void;
  onSelectPlant: (plant: Plant) => void;
}

export function DashboardView({
  beds,
  tasks,
  forecast,
  location,
  season,
  devices,
  onNavigate,
  onToggleTask,
  onSelectPlant,
}: DashboardViewProps) {
  const activePlantsCount = beds.reduce(
    (sum, bed) => sum + bed.cells.filter((c) => Boolean(c.plantId)).length,
    0,
  );
  const openTasks = tasks.filter((t) => !t.completed);
  const dueSoonTasks = openTasks.slice(0, 4);
  const avgMoisture = devices.length
    ? Math.round(devices.reduce((sum, d) => sum + d.soilMoisturePct, 0) / devices.length)
    : 0;

  const { plantNow } = getSeasonalRecommendations(location, season);
  const seasonalTop = plantNow.slice(0, 3);
  const weatherAdvice = getWeatherAdvice(forecast);
  const todayForecast = forecast[0];

  const quickLinks: Array<{
    view: AppView;
    title: string;
    subtitle: string;
    icon: typeof Leaf;
  }> = [
    { view: 'library', title: 'Plant Library', subtitle: 'Search 18 curated crops & herbs', icon: Leaf },
    { view: 'planner', title: 'Bed Planner', subtitle: 'Arrange beds & crop rotation', icon: LayoutGrid },
    { view: 'guide', title: 'Seasonal Guide', subtitle: `${season} picks for your zone`, icon: Compass },
    { view: 'doctor', title: 'AI Plant Doctor', subtitle: 'Check spots, curling & pests', icon: Stethoscope },
    { view: 'devices', title: 'Smart Sensors', subtitle: 'Demo moisture & drip lines', icon: Cpu },
    { view: 'community', title: 'Community', subtitle: 'Browse tips & share progress', icon: Users },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Leaf size={14} /> Garden Overview · {season}
          </div>
          <h1 className="page-title">Welcome back to your garden</h1>
          <p className="page-lead">
            A calm snapshot of today’s care tasks, local forecast cues, and what is ready to sow this {season.toLowerCase()}.
          </p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-soft" onClick={() => onNavigate('guide')}>
            <MapPin size={16} /> {location.cityLabel}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('planner')}>
            Open Garden Planner <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Garden Status Summary */}
      <section aria-label="Garden status summary" className="grid-4">
        <div className="card card-sage">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>Active Plantings</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 4 }}>
            {activePlantsCount}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            Across {beds.length} garden beds & containers
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>Tasks Remaining</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 4 }}>
            {openTasks.length}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {tasks.filter((t) => t.completed).length} completed so far
          </div>
        </div>

        <div className="card card-sky">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
            Avg. Soil Moisture (Demo)
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 4 }}>
            {avgMoisture}%
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {devices.filter((d) => d.autoWateringEnabled).length} of {devices.length} zones on auto-schedule
          </div>
        </div>

        <div className="card card-amber">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
            {location.isSimulatedLocation ? 'Simulated Local Weather' : 'Local Climate Outlook'}
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, fontFamily: 'var(--font-serif)', marginTop: 4 }}>
            {todayForecast ? `${todayForecast.highC}° / ${todayForecast.lowC}°C` : '—'}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {todayForecast?.condition} · {todayForecast?.rainChancePct}% rain chance
          </div>
        </div>
      </section>

      {/* Main Split: Today's Tasks + Forecast */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card stack-md" aria-labelledby="dash-tasks-heading">
          <div className="row-between">
            <div>
              <h2 id="dash-tasks-heading" className="section-title">
                Today’s Care Tasks
              </h2>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Check off tasks as you walk the beds
              </div>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate('reminders')}>
              All Reminders
            </button>
          </div>

          {dueSoonTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <CalendarCheck size={28} color="var(--green-700)" style={{ margin: '0 auto 6px' }} />
              <strong>All caught up!</strong>
              <p>You have finished every scheduled gardening task. Add new care reminders whenever you plant.</p>
              <button type="button" className="btn btn-sm btn-soft" onClick={() => onNavigate('reminders')}>
                Manage Reminders
              </button>
            </div>
          ) : (
            <div className="stack-sm">
              {dueSoonTasks.map((task) => (
                <label
                  key={task.id}
                  className="card"
                  style={{
                    padding: 12,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    cursor: 'pointer',
                    background: 'var(--bg-canvas)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    style={{ width: 18, height: 18, marginTop: 3, accentColor: 'var(--green-800)' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{task.title}</div>
                    <div className="row-wrap" style={{ gap: 6, marginTop: 4 }}>
                      <span className="pill pill-green">{task.type}</span>
                      <span className="pill">{task.bedName}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Due {task.dueDate}</span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </section>

        <section className="card stack-md" aria-labelledby="dash-weather-heading">
          <div className="row-between">
            <div>
              <h2 id="dash-weather-heading" className="section-title">
                5-Day Garden Forecast
              </h2>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                {location.cityLabel} · Simulated demo forecast (no weather API key required)
              </div>
            </div>
            <span className="pill pill-amber">Demo Forecast</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8 }}>
            {forecast.map((day) => (
              <div
                key={day.dayLabel}
                style={{
                  padding: '10px 6px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  {day.dayLabel}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}>
                  {day.rainChancePct >= 45 ? (
                    <CloudRain size={18} color="var(--sky-700)" />
                  ) : (
                    <Sun size={18} color="var(--amber-500)" />
                  )}
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                  {day.highC}° / {day.lowC}°
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--sky-700)' }}>{day.rainChancePct}% rain</div>
              </div>
            ))}
          </div>

          {weatherAdvice.map((tip) => (
            <div
              key={tip.title}
              className={`card ${tip.tone === 'sky' ? 'card-sky' : tip.tone === 'amber' ? 'card-amber' : 'card-sage'}`}
              style={{ padding: 12 }}
            >
              <strong style={{ fontSize: '0.92rem' }}>{tip.title}</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{tip.detail}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Seasonal Recommendations */}
      <section className="stack-md" aria-labelledby="dash-seasonal-heading">
        <div className="row-between">
          <div>
            <h2 id="dash-seasonal-heading" className="section-title">
              Recommended for {season} in Your Zone
            </h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Matched to {location.hardinessLabel}
            </div>
          </div>
          <button type="button" className="btn btn-sm btn-soft" onClick={() => onNavigate('guide')}>
            Full Seasonal Guide <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-3">
          {seasonalTop.map((plant) => (
            <article key={plant.id} className="card card-interactive stack-sm">
              <div className="row-wrap" style={{ gap: 12, flexWrap: 'nowrap' }}>
                <PlantIllustration kind={plant.illustrationKind} size={52} />
                <div>
                  <h3 style={{ fontSize: '1.04rem' }}>{plant.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {plant.sunlight} · {plant.daysToHarvest}
                  </div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{plant.summary}</p>
              <div className="row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                <span className="pill pill-green">{plant.difficulty}</span>
                <button type="button" className="btn btn-sm btn-soft" onClick={() => onSelectPlant(plant)}>
                  View Care Guide
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Links */}
      <section className="stack-md" aria-labelledby="dash-links-heading">
        <h2 id="dash-links-heading" className="section-title">
          Explore Verda Tools
        </h2>
        <div className="grid-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            const firstBedPlant = beds[0]?.cells.find((c) => c.plantId)?.plantId;
            return (
              <button
                key={item.view}
                type="button"
                className="card card-interactive"
                onClick={() => onNavigate(item.view)}
                style={{
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    background: 'var(--bg-sage-tint)',
                    color: 'var(--green-800)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.83rem', color: 'var(--ink-muted)' }}>
                    {item.view === 'planner' && firstBedPlant && PLANT_MAP[firstBedPlant]
                      ? `Includes ${PLANT_MAP[firstBedPlant].name} & ${beds.length} beds`
                      : item.subtitle}
                  </div>
                </div>
                <ArrowRight size={16} color="var(--ink-muted)" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
