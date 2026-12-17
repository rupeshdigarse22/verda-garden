import { Calendar, Droplets, Ruler, Sprout, Sun, X } from 'lucide-react';
import { PLANT_MAP } from '../data/plants';
import { GardenBed, Plant } from '../types/garden';
import { PlantIllustration } from './PlantIllustration';

interface PlantDetailModalProps {
  plant: Plant;
  beds: GardenBed[];
  onClose: () => void;
  onQuickPlant: (plantId: string, bedId: string) => void;
  onCreateCareTask: (plant: Plant) => void;
}

export function PlantDetailModal({
  plant,
  beds,
  onClose,
  onQuickPlant,
  onCreateCareTask,
}: PlantDetailModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel stack-md" onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div className="row-wrap" style={{ gap: 14 }}>
            <PlantIllustration kind={plant.illustrationKind} size={68} />
            <div>
              <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                <span className="pill pill-green">{plant.category}</span>
                <span className="pill">{plant.difficulty}</span>
                <span className="pill">Family: {plant.family}</span>
              </div>
              <h2 id="plant-modal-title" className="section-title" style={{ fontSize: '1.5rem' }}>
                {plant.name}
              </h2>
              <div style={{ fontStyle: 'italic', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                {plant.botanicalName}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close plant details">
            <X size={16} /> Close
          </button>
        </div>

        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>{plant.summary}</p>

        <div className="grid-2">
          <div className="card card-sage stack-sm" style={{ padding: 14 }}>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Sun size={16} color="var(--amber-700)" />
              <strong>Sunlight:</strong> <span>{plant.sunlight}</span>
            </div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Droplets size={16} color="var(--sky-700)" />
              <strong>Watering:</strong>{' '}
              <span>
                {plant.waterNeed} (check every {plant.wateringIntervalDays} days)
              </span>
            </div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Ruler size={16} color="var(--green-800)" />
              <strong>Spacing:</strong> <span>{plant.spacing}</span>
            </div>
          </div>

          <div className="card stack-sm" style={{ padding: 14 }}>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Calendar size={16} color="var(--green-800)" />
              <strong>Planting Seasons:</strong> <span>{plant.plantingSeasons.join(', ')}</span>
            </div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Sprout size={16} color="var(--green-800)" />
              <strong>Harvest Window:</strong> <span>{plant.daysToHarvest}</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              <strong>Soil:</strong> {plant.soil}
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ marginBottom: 8, fontSize: '1.02rem' }}>Growth Stages</h3>
          <div className="grid-2" style={{ gap: 10 }}>
            {plant.growthStages.map((stage, idx) => (
              <div key={stage.name} className="card" style={{ padding: 12 }}>
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <strong style={{ fontSize: '0.92rem' }}>
                    {idx + 1}. {stage.name}
                  </strong>
                  <span className="pill pill-amber">{stage.window}</span>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{stage.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ marginBottom: 8, fontSize: '1.02rem' }}>Care Instructions</h3>
          <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-secondary)' }}>
            {plant.careInstructions.map((tip) => (
              <li key={tip} style={{ marginBottom: 6 }}>
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div className="row-wrap" style={{ gap: 16 }}>
          <div>
            <strong style={{ fontSize: '0.88rem' }}>Good Companions: </strong>
            <span style={{ fontSize: '0.88rem', color: 'var(--green-800)' }}>
              {plant.companions.map((id) => PLANT_MAP[id]?.name ?? id).join(', ') || 'Generalists'}
            </span>
          </div>
          {plant.avoidNear.length > 0 && (
            <div>
              <strong style={{ fontSize: '0.88rem' }}>Keep Space From: </strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--terra-600)' }}>
                {plant.avoidNear.map((id) => PLANT_MAP[id]?.name ?? id).join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="card" style={{ background: 'var(--bg-subtle)', padding: 14 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="row-wrap" style={{ gap: 8 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Add to a garden bed:</span>
              {beds.map((bed) => (
                <button
                  key={bed.id}
                  type="button"
                  className="btn btn-sm btn-soft"
                  onClick={() => onQuickPlant(plant.id, bed.id)}
                >
                  + {bed.name}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onCreateCareTask(plant)}>
              Schedule Care Reminder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
