import { useMemo, useState } from 'react';
import { Calendar, Eraser, LayoutGrid, Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { PLANT_MAP, PLANTS } from '../data/plants';
import { ROTATION_ADVICE } from '../data/defaults';
import { evaluateCellCompanionStatus, summarizeBedRotation } from '../utils/gardenLogic';
import { GardenBed, Plant, PlantFamily, SunlightLevel } from '../types/garden';
import { PlantIllustration } from '../components/PlantIllustration';

interface GardenPlannerViewProps {
  beds: GardenBed[];
  onUpdateBeds: (next: GardenBed[]) => void;
  onSelectPlant: (plant: Plant) => void;
}

const FAMILIES: Array<PlantFamily | 'Mixed'> = [
  'Mixed',
  'Solanaceae',
  'Brassicaceae',
  'Fabaceae',
  'Cucurbitaceae',
  'Apiaceae',
  'Lamiaceae',
  'Amaryllidaceae',
  'Asteraceae',
];

export function GardenPlannerView({ beds, onUpdateBeds, onSelectPlant }: GardenPlannerViewProps) {
  const [activeBedId, setActiveBedId] = useState<string>(beds[0]?.id ?? '');
  const [selectedBrushPlantId, setSelectedBrushPlantId] = useState<string | null>(PLANTS[0].id);
  const [activeTab, setActiveTab] = useState<'layout' | 'schedule' | 'rotation'>('layout');
  const [showNewBedForm, setShowNewBedForm] = useState(false);

  // New bed form state
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState<GardenBed['kind']>('Raised Bed');
  const [newRows, setNewRows] = useState(3);
  const [newCols, setNewCols] = useState(4);
  const [newSun, setNewSun] = useState<SunlightLevel>('Full Sun');
  const [newPrevFamily, setNewPrevFamily] = useState<PlantFamily | 'Mixed'>('Mixed');

  const activeBed = useMemo(
    () => beds.find((b) => b.id === activeBedId) ?? beds[0] ?? null,
    [beds, activeBedId],
  );

  function handleCellClick(cellIdx: number) {
    if (!activeBed) return;
    const nextBeds = beds.map((bed) => {
      if (bed.id !== activeBed.id) return bed;
      const nextCells = [...bed.cells];
      const current = nextCells[cellIdx];
      if (selectedBrushPlantId === null) {
        nextCells[cellIdx] = { plantId: null };
      } else if (current?.plantId === selectedBrushPlantId) {
        nextCells[cellIdx] = { plantId: null };
      } else {
        nextCells[cellIdx] = {
          plantId: selectedBrushPlantId,
          plantedAt: 'Planned Now',
        };
      }
      return { ...bed, cells: nextCells };
    });
    onUpdateBeds(nextBeds);
  }

  function handleCreateBed(e: React.FormEvent) {
    e.preventDefault();
    const id = `bed-${Date.now()}`;
    const total = newRows * newCols;
    const created: GardenBed = {
      id,
      name: newName.trim() || `Garden Plot ${beds.length + 1}`,
      kind: newKind,
      rows: newRows,
      cols: newCols,
      sunlight: newSun,
      soilNote: newKind === 'Container Group' ? 'Breathable potting mix + perlite' : 'Loamy garden bed + compost',
      previousSeasonFamily: newPrevFamily,
      cells: Array.from({ length: total }, () => ({ plantId: null })),
    };
    onUpdateBeds([...beds, created]);
    setActiveBedId(id);
    setNewName('');
    setShowNewBedForm(false);
  }

  function handleDeleteBed(bedId: string) {
    if (beds.length <= 1) return;
    const filtered = beds.filter((b) => b.id !== bedId);
    onUpdateBeds(filtered);
    if (activeBedId === bedId && filtered[0]) {
      setActiveBedId(filtered[0].id);
    }
  }

  function handleUpdatePrevFamily(bedId: string, family: PlantFamily | 'Mixed') {
    onUpdateBeds(beds.map((b) => (b.id === bedId ? { ...b, previousSeasonFamily: family } : b)));
  }

  // Unique plants currently placed in active bed for schedule tab
  const bedPlantSummary = useMemo(() => {
    if (!activeBed) return [];
    const counts = new Map<string, number>();
    for (const cell of activeBed.cells) {
      if (cell.plantId) {
        counts.set(cell.plantId, (counts.get(cell.plantId) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({ plant: PLANT_MAP[id], count }))
      .filter((entry): entry is { plant: Plant; count: number } => Boolean(entry.plant));
  }, [activeBed]);

  const rotationSummary = activeBed ? summarizeBedRotation(activeBed) : null;

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <LayoutGrid size={14} /> Garden Planner & Visualizer
          </div>
          <h1 className="page-title">Arrange beds, schedules & crop rotation</h1>
          <p className="page-lead">
            Select a plant palette item below, then click any bed square to place or clear it. Companion notes and rotation warnings update automatically.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowNewBedForm((v) => !v)}>
          <Plus size={16} /> {showNewBedForm ? 'Close Form' : 'New Bed or Container'}
        </button>
      </div>

      {showNewBedForm && (
        <form onSubmit={handleCreateBed} className="card card-sage stack-md" aria-label="Create garden bed or container">
          <h2 className="section-title">Add a Garden Bed or Container Group</h2>
          <div className="grid-3" style={{ gap: 12 }}>
            <div>
              <label htmlFor="bed-name" className="field-label">
                Bed or container name
              </label>
              <input
                id="bed-name"
                type="text"
                className="input"
                placeholder="e.g., Balcony Planter Box"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="bed-kind" className="field-label">
                Type
              </label>
              <select
                id="bed-kind"
                className="select"
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as GardenBed['kind'])}
              >
                <option value="Raised Bed">Raised Bed</option>
                <option value="Container Group">Container Group</option>
                <option value="In-Ground Plot">In-Ground Plot</option>
              </select>
            </div>

            <div>
              <label htmlFor="bed-sun" className="field-label">
                Sun exposure
              </label>
              <select
                id="bed-sun"
                className="select"
                value={newSun}
                onChange={(e) => setNewSun(e.target.value as SunlightLevel)}
              >
                <option value="Full Sun">Full Sun</option>
                <option value="Partial Shade">Partial Shade</option>
                <option value="Shade Tolerant">Shade Tolerant</option>
              </select>
            </div>

            <div>
              <label htmlFor="bed-rows" className="field-label">
                Rows (1–5)
              </label>
              <input
                id="bed-rows"
                type="number"
                min={1}
                max={5}
                className="input"
                value={newRows}
                onChange={(e) => setNewRows(Math.min(5, Math.max(1, Number(e.target.value) || 2)))}
              />
            </div>

            <div>
              <label htmlFor="bed-cols" className="field-label">
                Columns (2–6)
              </label>
              <input
                id="bed-cols"
                type="number"
                min={2}
                max={6}
                className="input"
                value={newCols}
                onChange={(e) => setNewCols(Math.min(6, Math.max(2, Number(e.target.value) || 3)))}
              />
            </div>

            <div>
              <label htmlFor="bed-prev-family" className="field-label">
                Last season’s dominant family
              </label>
              <select
                id="bed-prev-family"
                className="select"
                value={newPrevFamily}
                onChange={(e) => setNewPrevFamily(e.target.value as PlantFamily | 'Mixed')}
              >
                {FAMILIES.map((fam) => (
                  <option key={fam} value={fam}>
                    {fam}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary">
              Create Garden Space
            </button>
          </div>
        </form>
      )}

      {/* Bed Selector */}
      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <div className="chip-group" role="tablist" aria-label="Select garden bed">
          {beds.map((bed) => (
            <button
              key={bed.id}
              type="button"
              role="tab"
              aria-selected={activeBed?.id === bed.id}
              className={`chip ${activeBed?.id === bed.id ? 'is-selected' : ''}`}
              onClick={() => setActiveBedId(bed.id)}
            >
              {bed.name} ({bed.cells.filter((c) => c.plantId).length}/{bed.cells.length})
            </button>
          ))}
        </div>

        <div className="chip-group" role="tablist" aria-label="Planner subviews">
          <button
            type="button"
            className={`chip ${activeTab === 'layout' ? 'is-selected' : ''}`}
            onClick={() => setActiveTab('layout')}
          >
            <LayoutGrid size={14} style={{ display: 'inline', marginRight: 5 }} /> Visual Layout
          </button>
          <button
            type="button"
            className={`chip ${activeTab === 'schedule' ? 'is-selected' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            <Calendar size={14} style={{ display: 'inline', marginRight: 5 }} /> Planting Schedule
          </button>
          <button
            type="button"
            className={`chip ${activeTab === 'rotation' ? 'is-selected' : ''}`}
            onClick={() => setActiveTab('rotation')}
          >
            <RefreshCw size={14} style={{ display: 'inline', marginRight: 5 }} /> Crop Rotation
          </button>
        </div>
      </div>

      {activeBed && activeTab === 'layout' && (
        <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)', alignItems: 'start' }}>
          {/* Visual Garden Bed Grid */}
          <section className="card stack-md" aria-label="Interactive garden bed layout">
            <div className="row-between" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2 className="section-title">{activeBed.name}</h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  {activeBed.kind} · {activeBed.sunlight} · {activeBed.soilNote}
                </div>
              </div>
              {beds.length > 1 && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDeleteBed(activeBed.id)}
                  aria-label={`Delete ${activeBed.name}`}
                >
                  <Trash2 size={14} /> Remove Bed
                </button>
              )}
            </div>

            <div
              className="garden-grid"
              style={{ gridTemplateColumns: `repeat(${activeBed.cols}, minmax(0, 1fr))` }}
            >
              {activeBed.cells.map((cell, idx) => {
                const plant = cell.plantId ? PLANT_MAP[cell.plantId] : null;
                const companion = evaluateCellCompanionStatus(activeBed, idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleCellClick(idx)}
                    title={
                      plant
                        ? `${plant.name} — ${companion.message} (Click to clear)`
                        : 'Empty square — click to place selected plant'
                    }
                    className={`garden-cell ${plant ? 'is-occupied' : ''} ${
                      companion.status === 'good'
                        ? 'is-companion-good'
                        : companion.status === 'caution'
                          ? 'is-companion-caution'
                          : ''
                    }`}
                  >
                    {plant ? (
                      <>
                        <PlantIllustration kind={plant.illustrationKind} size={34} />
                        <span className="garden-cell-name">{plant.name}</span>
                        <span className="garden-cell-meta">
                          {companion.status === 'good'
                            ? 'Good pair'
                            : companion.status === 'caution'
                              ? 'Check spacing'
                              : plant.family}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>+ Plant</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="row-wrap" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              <span className="pill pill-green">Green ring: Friendly companion nearby</span>
              <span className="pill pill-amber">Amber ring: Spacing or rotation check</span>
              <span style={{ marginLeft: 'auto', color: 'var(--ink-muted)' }}>
                Click an occupied square with the same plant (or Clear tool) to remove it.
              </span>
            </div>
          </section>

          {/* Plant Palette */}
          <section className="card stack-md" aria-label="Plant palette">
            <div className="row-between">
              <div>
                <h2 className="section-title">Plant Palette</h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  Active brush:{' '}
                  <strong>
                    {selectedBrushPlantId ? PLANT_MAP[selectedBrushPlantId]?.name : 'Clear Square (Eraser)'}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${selectedBrushPlantId === null ? 'btn-terra' : ''}`}
                onClick={() => setSelectedBrushPlantId(null)}
              >
                <Eraser size={14} /> Clear Square
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 8,
                maxHeight: 430,
                overflowY: 'auto',
                paddingRight: 4,
              }}
            >
              {PLANTS.map((plant) => {
                const isSelected = selectedBrushPlantId === plant.id;
                return (
                  <button
                    key={plant.id}
                    type="button"
                    onClick={() => setSelectedBrushPlantId(plant.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected ? '2px solid var(--green-800)' : '1px solid var(--border-subtle)',
                      background: isSelected ? 'var(--bg-sage-tint)' : 'var(--bg-canvas)',
                      textAlign: 'left',
                    }}
                  >
                    <PlantIllustration kind={plant.illustrationKind} size={32} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, lineHeight: 1.2 }}>{plant.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{plant.sunlight}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Planting Schedule Tab */}
      {activeBed && activeTab === 'schedule' && (
        <section className="card stack-md" aria-label="Planting schedule for bed">
          <div className="row-between">
            <div>
              <h2 className="section-title">Planting & Harvest Schedule · {activeBed.name}</h2>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Sowing windows, expected harvest timelines, and watering cadence for crops in this bed
              </div>
            </div>
          </div>

          {bedPlantSummary.length === 0 ? (
            <div className="empty-state">
              <h3>No plants placed in {activeBed.name} yet</h3>
              <p>Switch to the Visual Layout tab and click a few squares to generate your planting schedule.</p>
              <button type="button" className="btn btn-primary" onClick={() => setActiveTab('layout')}>
                Arrange Visual Layout
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--ink-secondary)' }}>
                    <th style={{ padding: '10px 8px' }}>Plant</th>
                    <th style={{ padding: '10px 8px' }}>Squares</th>
                    <th style={{ padding: '10px 8px' }}>Best Sowing Seasons</th>
                    <th style={{ padding: '10px 8px' }}>Time to Harvest</th>
                    <th style={{ padding: '10px 8px' }}>Water Check</th>
                    <th style={{ padding: '10px 8px' }}>Guide</th>
                  </tr>
                </thead>
                <tbody>
                  {bedPlantSummary.map(({ plant, count }) => (
                    <tr key={plant.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{plant.name}</td>
                      <td style={{ padding: '10px 8px' }}>{count}</td>
                      <td style={{ padding: '10px 8px' }}>{plant.plantingSeasons.join(', ')}</td>
                      <td style={{ padding: '10px 8px' }}>{plant.daysToHarvest}</td>
                      <td style={{ padding: '10px 8px' }}>Every {plant.wateringIntervalDays} days</td>
                      <td style={{ padding: '10px 8px' }}>
                        <button type="button" className="btn btn-sm btn-soft" onClick={() => onSelectPlant(plant)}>
                          Stages
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Crop Rotation Tab */}
      {activeBed && activeTab === 'rotation' && rotationSummary && (
        <section className="card stack-md" aria-label="Crop rotation tracker">
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 className="section-title">Crop Rotation Tracker · {activeBed.name}</h2>
              <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Rotating botanical families prevents soil nutrient depletion and breaks pest & blight cycles.
              </div>
            </div>
          </div>

          <div className="grid-3">
            <div className="card" style={{ background: 'var(--bg-canvas)' }}>
              <label htmlFor="prev-family-edit" className="field-label">
                1. Previous Season Family
              </label>
              <select
                id="prev-family-edit"
                className="select"
                value={activeBed.previousSeasonFamily}
                onChange={(e) =>
                  handleUpdatePrevFamily(activeBed.id, e.target.value as PlantFamily | 'Mixed')
                }
              >
                {FAMILIES.map((fam) => (
                  <option key={fam} value={fam}>
                    {fam}
                  </option>
                ))}
              </select>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 8 }}>
                Record what occupied most of this bed last season.
              </div>
            </div>

            <div className={`card ${rotationSummary.repeatedFamilyWarning ? 'card-amber' : 'card-sage'}`}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                2. Current Bed Families
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 6 }}>
                {rotationSummary.currentFamilies.length > 0
                  ? rotationSummary.currentFamilies.join(', ')
                  : 'Empty Bed'}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                {rotationSummary.repeatedFamilyWarning
                  ? `Heads up: ${activeBed.previousSeasonFamily} was grown here last season. Consider swapping those squares next cycle.`
                  : 'Clean family rotation compared to last season.'}
              </p>
            </div>

            <div className="card card-sky">
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--sky-700)' }}>
                3. Suggested Next Season
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: 6 }}>
                {rotationSummary.suggestedNextFamilies.join(' or ')}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                {rotationSummary.guidance}
              </p>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)' }}>
            <div className="row-wrap" style={{ gap: 8, marginBottom: 8 }}>
              <Sparkles size={16} color="var(--green-800)" />
              <strong>Quick 4-Group Rotation Rule for Beginners</strong>
            </div>
            <div className="grid-2" style={{ gap: 10, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <div>
                <strong>Legumes (Fabaceae):</strong> {ROTATION_ADVICE.Fabaceae.note}
              </div>
              <div>
                <strong>Leafy Greens (Brassicaceae):</strong> {ROTATION_ADVICE.Brassicaceae.note}
              </div>
              <div>
                <strong>Fruiting Crops (Solanaceae):</strong> {ROTATION_ADVICE.Solanaceae.note}
              </div>
              <div>
                <strong>Roots & Bulbs (Apiaceae / Alliums):</strong> {ROTATION_ADVICE.Apiaceae.note}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
