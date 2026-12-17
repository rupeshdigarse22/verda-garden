import { useState } from 'react';
import { Compass, Info, LocateFixed, MapPin, ShieldCheck, Sprout } from 'lucide-react';
import { CLIMATE_PRESETS } from '../data/defaults';
import { getSeasonalRecommendations, inferClimateFromLatLon } from '../utils/gardenLogic';
import { ClimateKey, GardenBed, LocationProfile, Plant, SeasonName } from '../types/garden';
import { PlantIllustration } from '../components/PlantIllustration';

interface SeasonalGuideViewProps {
  location: LocationProfile;
  season: SeasonName;
  beds: GardenBed[];
  onChangeLocation: (next: LocationProfile) => void;
  onChangeSeason: (next: SeasonName) => void;
  onSelectPlant: (plant: Plant) => void;
  onQuickPlant: (plantId: string, bedId: string) => void;
}

const SEASONS: SeasonName[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

export function SeasonalGuideView({
  location,
  season,
  beds,
  onChangeLocation,
  onChangeSeason,
  onSelectPlant,
  onQuickPlant,
}: SeasonalGuideViewProps) {
  const [cityInput, setCityInput] = useState(location.cityLabel.replace(' (Sample Profile)', ''));
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const activePreset = CLIMATE_PRESETS.find((c) => c.key === location.climate) ?? CLIMATE_PRESETS[0];
  const { plantNow, startOrPrep } = getSeasonalRecommendations(location, season);

  function applyManualLocation(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = cityInput.trim() || 'Custom Garden Location';
    onChangeLocation({
      ...location,
      cityLabel: cleaned,
      isSimulatedLocation: false,
      sharedCoordinates: undefined,
    });
    setGeoMessage(`Updated seasonal recommendations for ${cleaned} (${activePreset.label}).`);
  }

  function handlePresetChange(climate: ClimateKey) {
    const preset = CLIMATE_PRESETS.find((c) => c.key === climate);
    if (!preset) return;
    onChangeLocation({
      ...location,
      climate,
      hardinessLabel: preset.hardinessLabel,
    });
  }

  function handleShareBrowserLocation() {
    if (!('geolocation' in navigator)) {
      setGeoMessage('Browser geolocation is unavailable here. Enter your city and climate zone manually instead.');
      return;
    }
    setIsLocating(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const inferred = inferClimateFromLatLon(pos.coords.latitude);
        const coordsLabel = `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`;
        onChangeLocation({
          cityLabel: `Shared Location (${coordsLabel})`,
          climate: inferred.climate,
          hemisphere: inferred.hemisphere,
          hardinessLabel: inferred.hardinessLabel,
          sharedCoordinates: { lat: pos.coords.latitude, lon: pos.coords.longitude },
          isSimulatedLocation: false,
        });
        setCityInput(`Shared Location (${coordsLabel})`);
        setGeoMessage(
          `Estimated ${inferred.hardinessLabel} from latitude locally in your browser. Adjust climate zone below if coastal or high-altitude.`,
        );
        setIsLocating(false);
      },
      () => {
        setGeoMessage('Location sharing was declined or timed out. You can always choose a city & climate manually.');
        setIsLocating(false);
      },
      { timeout: 7000 },
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Compass size={14} /> Personalized Seasonal Guide
          </div>
          <h1 className="page-title">What to plant right now</h1>
          <p className="page-lead">
            Tailor recommendations to your region, hemisphere, and season. Share browser coordinates only if you choose, or pick your climate profile below.
          </p>
        </div>
      </div>

      {/* Location & Climate Privacy Card */}
      <section className="card stack-md" aria-label="Location and climate preferences">
        <div className="demo-banner">
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Location Privacy & Simulation Notice:</strong> Coordinates stay in your browser—no external geocoding or weather API key is configured. Climate matching uses local latitude & preset hardiness heuristics.
          </div>
        </div>

        <form onSubmit={applyManualLocation} className="grid-3" style={{ alignItems: 'end', gap: 14 }}>
          <div>
            <label htmlFor="city-input" className="field-label">
              City or garden region
            </label>
            <input
              id="city-input"
              type="text"
              className="input"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="e.g., Seattle, Austin, Melbourne"
            />
          </div>

          <div>
            <label htmlFor="climate-select" className="field-label">
              Climate profile
            </label>
            <select
              id="climate-select"
              className="select"
              value={location.climate}
              onChange={(e) => handlePresetChange(e.target.value as ClimateKey)}
            >
              {CLIMATE_PRESETS.map((preset) => (
                <option key={preset.key} value={preset.key}>
                  {preset.label} ({preset.exampleCities.split(',')[0]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hemisphere-select" className="field-label">
              Hemisphere
            </label>
            <select
              id="hemisphere-select"
              className="select"
              value={location.hemisphere}
              onChange={(e) =>
                onChangeLocation({ ...location, hemisphere: e.target.value as 'Northern' | 'Southern' })
              }
            >
              <option value="Northern">Northern Hemisphere</option>
              <option value="Southern">Southern Hemisphere</option>
            </select>
          </div>

          <div className="row-wrap" style={{ gridColumn: '1 / -1', justifyContent: 'space-between' }}>
            <div className="row-wrap">
              <button type="submit" className="btn btn-primary">
                <MapPin size={16} /> Save Location Profile
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={handleShareBrowserLocation}
                disabled={isLocating}
              >
                <LocateFixed size={16} /> {isLocating ? 'Checking browser location...' : 'Use Browser Location (Optional)'}
              </button>
            </div>

            <div className="chip-group" role="group" aria-label="Preview season">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip ${season === s ? 'is-selected' : ''}`}
                  onClick={() => onChangeSeason(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </form>

        {geoMessage && (
          <div className="card card-sage" style={{ padding: 12, fontSize: '0.9rem' }}>
            <Info size={15} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6 }} />
            {geoMessage}
          </div>
        )}

        <div className="card card-amber" style={{ padding: 14 }}>
          <strong>{activePreset.label}</strong> · {activePreset.hardinessLabel}
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            {activePreset.frostNote}
          </p>
        </div>
      </section>

      {/* Plant Now */}
      <section className="stack-md" aria-labelledby="plant-now-heading">
        <div className="row-between">
          <div>
            <h2 id="plant-now-heading" className="section-title">
              Best to Plant This {season} ({plantNow.length})
            </h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Crops matched to {location.cityLabel} · {activePreset.label}
            </div>
          </div>
        </div>

        {plantNow.length === 0 ? (
          <div className="empty-state">
            <Sprout size={28} color="var(--green-700)" style={{ margin: '0 auto 6px' }} />
            <h3>Quiet soil-rest window for {season}</h3>
            <p>
              In {activePreset.label} winters, focus on mulching beds, planning layouts, or previewing Spring crops above.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {plantNow.map((plant) => (
              <article key={plant.id} className="card card-interactive stack-sm">
                <div className="row-wrap" style={{ gap: 12, flexWrap: 'nowrap' }}>
                  <PlantIllustration kind={plant.illustrationKind} size={52} />
                  <div>
                    <h3 style={{ fontSize: '1.05rem' }}>{plant.name}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {plant.category} · {plant.sunlight}
                    </div>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{plant.summary}</p>
                <div style={{ fontSize: '0.82rem', color: 'var(--green-800)', fontWeight: 600 }}>
                  Harvest window: {plant.daysToHarvest} · Spacing {plant.spacing.split('(')[0]}
                </div>
                <div className="row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <button type="button" className="btn btn-sm" onClick={() => onSelectPlant(plant)}>
                    Care Guide
                  </button>
                  {beds[0] && (
                    <button
                      type="button"
                      className="btn btn-sm btn-soft"
                      onClick={() => onQuickPlant(plant.id, beds[0].id)}
                    >
                      + Add to {beds[0].name.split(' ')[0]}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Up Next */}
      {startOrPrep.length > 0 && (
        <section className="stack-md" aria-labelledby="prep-next-heading">
          <h2 id="prep-next-heading" className="section-title">
            Start Indoors or Prep Soil for Next Season
          </h2>
          <div className="grid-3">
            {startOrPrep.map((plant) => (
              <article key={plant.id} className="card stack-sm" style={{ background: 'var(--bg-subtle)' }}>
                <div className="row-between">
                  <strong>{plant.name}</strong>
                  <span className="pill">{plant.plantingSeasons.join(' / ')}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                  {plant.growthStages[0]?.note ?? plant.summary}
                </div>
                <button type="button" className="btn btn-sm" onClick={() => onSelectPlant(plant)}>
                  Preview Timeline
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
