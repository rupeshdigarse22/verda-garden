import { useMemo, useState } from 'react';
import { Droplets, Search, Sparkles, Sun, X } from 'lucide-react';
import { PLANTS } from '../data/plants';
import { DifficultyLevel, Plant, PlantCategory, SeasonName, SunlightLevel } from '../types/garden';
import { PlantIllustration } from '../components/PlantIllustration';

interface PlantLibraryViewProps {
  onSelectPlant: (plant: Plant) => void;
}

const CATEGORIES: Array<'All' | PlantCategory> = ['All', 'Vegetable', 'Herb', 'Fruit', 'Flower'];
const SUN_OPTIONS: Array<'All' | SunlightLevel> = ['All', 'Full Sun', 'Partial Shade'];
const DIFFICULTIES: Array<'All' | DifficultyLevel> = ['All', 'Beginner', 'Intermediate', 'Experienced'];
const SEASONS: Array<'All' | SeasonName> = ['All', 'Spring', 'Summer', 'Autumn', 'Winter'];

export function PlantLibraryView({ onSelectPlant }: PlantLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | PlantCategory>('All');
  const [sunlight, setSunlight] = useState<'All' | SunlightLevel>('All');
  const [difficulty, setDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [season, setSeason] = useState<'All' | SeasonName>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLANTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (sunlight !== 'All' && p.sunlight !== sunlight) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (season !== 'All' && !p.plantingSeasons.includes(season)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.botanicalName.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
      );
    });
  }, [query, category, sunlight, difficulty, season]);

  function resetFilters() {
    setQuery('');
    setCategory('All');
    setSunlight('All');
    setDifficulty('All');
    setSeason('All');
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Sparkles size={14} /> Plant Library
          </div>
          <h1 className="page-title">Choose what to grow</h1>
          <p className="page-lead">
            Explore plain-language growing guides with sunlight, soil, spacing, watering intervals, and growth stages.
          </p>
        </div>
        <span className="pill pill-green">
          Showing {filtered.length} of {PLANTS.length} plants
        </span>
      </div>

      {/* Search & Filters */}
      <section className="card stack-md" aria-label="Plant filters">
        <div className="grid-2" style={{ gap: 14 }}>
          <div>
            <label htmlFor="plant-search" className="field-label">
              Search plants by name, family, or benefit
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                color="var(--ink-muted)"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="plant-search"
                type="search"
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="e.g., tomato, basil, nitrogen, pollinator..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3" style={{ gap: 10 }}>
            <div>
              <label htmlFor="filter-sun" className="field-label">
                Sunlight
              </label>
              <select
                id="filter-sun"
                className="select"
                value={sunlight}
                onChange={(e) => setSunlight(e.target.value as 'All' | SunlightLevel)}
              >
                {SUN_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'Any sunlight' : s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-level" className="field-label">
                Experience
              </label>
              <select
                id="filter-level"
                className="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'All' | DifficultyLevel)}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'Any level' : d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-season" className="field-label">
                Planting Season
              </label>
              <select
                id="filter-season"
                className="select"
                value={season}
                onChange={(e) => setSeason(e.target.value as 'All' | SeasonName)}
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'Any season' : s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <div className="chip-group" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'is-selected' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {(query || category !== 'All' || sunlight !== 'All' || difficulty !== 'All' || season !== 'All') && (
            <button type="button" className="btn btn-sm" onClick={resetFilters}>
              <X size={14} /> Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No matching plants found</h3>
          <p>Try clearing one of your sunlight or season filters, or search by common plant name.</p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((plant) => (
            <article key={plant.id} className="card card-interactive stack-sm">
              <div className="row-wrap" style={{ gap: 12, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <PlantIllustration kind={plant.illustrationKind} size={58} />
                <div style={{ minWidth: 0 }}>
                  <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                    <span className="pill pill-green">{plant.category}</span>
                    <span className="pill">{plant.difficulty}</span>
                  </div>
                  <h2 style={{ fontSize: '1.08rem', lineHeight: 1.2 }}>{plant.name}</h2>
                  <div style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                    {plant.botanicalName}
                  </div>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{plant.summary}</p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  fontSize: '0.8rem',
                  color: 'var(--ink-secondary)',
                  background: 'var(--bg-canvas)',
                  padding: 10,
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div className="row-wrap" style={{ gap: 5 }}>
                  <Sun size={14} color="var(--amber-700)" /> {plant.sunlight}
                </div>
                <div className="row-wrap" style={{ gap: 5 }}>
                  <Droplets size={14} color="var(--sky-700)" /> {plant.waterNeed}
                </div>
                <div>Spacing: {plant.spacing.split('(')[0].trim()}</div>
                <div>Harvest: {plant.daysToHarvest}</div>
              </div>

              <div className="row-between" style={{ marginTop: 'auto', paddingTop: 4 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Plant: {plant.plantingSeasons.join(', ')}
                </span>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => onSelectPlant(plant)}>
                  Care & Stages
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
