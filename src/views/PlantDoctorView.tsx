import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, Sparkles, Stethoscope, Trash2 } from 'lucide-react';
import { analyzePlantViaBackend } from '../api/client';
import { DOCTOR_SAMPLE_CASES, DoctorSampleCase } from '../data/defaults';
import { PLANTS } from '../data/plants';
import { runSimulatedPlantDiagnosis } from '../utils/gardenLogic';
import { DoctorDiagnosis } from '../types/garden';
import { SymptomLeafPreview } from '../components/PlantIllustration';

interface PlantDoctorViewProps {
  history: DoctorDiagnosis[];
  backendConnected: boolean;
  aiVisionConfigured: boolean;
  onSaveDiagnosis: (diag: DoctorDiagnosis) => void;
  onClearHistory: () => void;
}

const SYMPTOM_OPTIONS = [
  'Yellowing lower leaves',
  'Dark spots or rings',
  'White powdery coating',
  'Curled or distorted leaves',
  'Sticky residue or tiny insects',
  'Wilting or drooping',
  'Crispy brown leaf edges',
  'Chewed holes',
];

async function extractImageColorHint(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, 48, 48);
        const { data } = ctx.getImageData(0, 0, 48, 48);
        let yellowCount = 0;
        let paleWhiteCount = 0;
        let brownCount = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (r > 170 && g > 140 && b < 110) yellowCount++;
          if (r > 210 && g > 210 && b > 205) paleWhiteCount++;
          if (r > 110 && r < 185 && g < 120 && b < 90) brownCount++;
        }
        const signals: string[] = [];
        if (yellowCount > 120) signals.push('yellow patches');
        if (paleWhiteCount > 240) signals.push('white pale areas');
        if (brownCount > 140) signals.push('brown spot margins');
        resolve(signals.join(', ') || 'predominantly green foliage');
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

export function PlantDoctorView({
  history,
  backendConnected,
  aiVisionConfigured,
  onSaveDiagnosis,
  onClearHistory,
}: PlantDoctorViewProps) {
  const [selectedSample, setSelectedSample] = useState<DoctorSampleCase | null>(DOCTOR_SAMPLE_CASES[0]);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [colorHint, setColorHint] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [plantName, setPlantName] = useState(DOCTOR_SAMPLE_CASES[0].plantName);
  const [symptoms, setSymptoms] = useState<string[]>(DOCTOR_SAMPLE_CASES[0].symptoms);
  const [notes, setNotes] = useState(DOCTOR_SAMPLE_CASES[0].notes);
  const [latestResult, setLatestResult] = useState<DoctorDiagnosis | null>(() =>
    history[0] ?? {
      ...runSimulatedPlantDiagnosis({
        plantName: DOCTOR_SAMPLE_CASES[0].plantName,
        imageLabel: DOCTOR_SAMPLE_CASES[0].label,
        symptoms: DOCTOR_SAMPLE_CASES[0].symptoms,
        notes: DOCTOR_SAMPLE_CASES[0].notes,
      }),
      analysisMode: 'simulated-browser',
    },
  );

  function chooseSample(sample: DoctorSampleCase) {
    setSelectedSample(sample);
    setUploadedPreviewUrl(null);
    setUploadedFile(null);
    setUploadedFileName('');
    setColorHint('');
    setPlantName(sample.plantName);
    setSymptoms(sample.symptoms);
    setNotes(sample.notes);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    const reader = new FileReader();
    reader.onload = async () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      if (!url) return;
      setSelectedSample(null);
      setUploadedPreviewUrl(url);
      setUploadedFileName(file.name);
      const hint = await extractImageColorHint(url);
      setColorHint(hint);
    };
    reader.readAsDataURL(file);
  }

  function toggleSymptom(symptom: string) {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
    );
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setIsAnalyzing(true);
    const imageLabel = uploadedFileName || selectedSample?.label || 'Manual symptom check';

    const backendDiag = await analyzePlantViaBackend({
      plantName,
      imageLabel,
      symptoms,
      notes,
      file: uploadedFile,
    });

    const diag: DoctorDiagnosis = backendDiag
      ? { ...backendDiag, imageUrl: uploadedPreviewUrl ?? undefined }
      : {
          ...runSimulatedPlantDiagnosis({
            plantName,
            imageLabel,
            imageUrl: uploadedPreviewUrl ?? undefined,
            symptoms,
            notes,
            imageColorSignal: colorHint,
          }),
          analysisMode: 'simulated-browser',
        };

    setLatestResult(diag);
    onSaveDiagnosis(diag);
    setIsAnalyzing(false);
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Stethoscope size={14} /> AI Plant Doctor
          </div>
          <h1 className="page-title">Identify leaf symptoms & plant stress</h1>
          <p className="page-lead">
            Upload a plant photo or test with a sample leaf case, describe what you notice, and review probable causes and gentle organic next steps.
          </p>
        </div>
        <span className={`pill ${aiVisionConfigured ? 'pill-green' : 'pill-amber'}`}>
          {aiVisionConfigured
            ? 'Live FastAPI Vision Connected'
            : backendConnected
              ? 'FastAPI Simulated Vision Demo'
              : 'Local Browser Vision Demo'}
        </span>
      </div>

      <div className="demo-banner" role="note">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>
            {aiVisionConfigured ? 'AI Vision Uncertainty Notice:' : 'Demo Flow & Uncertainty Notice:'}
          </strong>{' '}
          {aiVisionConfigured
            ? 'Uploaded photos are analyzed server-side via your configured FastAPI AI key (never exposed to the browser).'
            : 'No external AI vision API key is configured. Photo checks use local/Python color sampling with your selected symptoms to generate sample guidance.'}{' '}
          <strong>Image-based plant suggestions may be uncertain</strong>—always inspect stems, roots, and leaf undersides before pruning or treating.
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleAnalyze} className="card stack-md" aria-label="Plant symptom checker">
          <div>
            <h2 className="section-title">1. Choose a Sample Case or Upload Photo</h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 2 }}>
              Try a built-in leaf illustration or upload a photo from your device
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {DOCTOR_SAMPLE_CASES.map((sample) => {
              const active = selectedSample?.id === sample.id && !uploadedPreviewUrl;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => chooseSample(sample)}
                  style={{
                    textAlign: 'left',
                    padding: 8,
                    borderRadius: 'var(--radius-sm)',
                    border: active ? '2px solid var(--green-800)' : '1px solid var(--border-subtle)',
                    background: active ? 'var(--bg-sage-tint)' : 'var(--bg-canvas)',
                  }}
                >
                  <SymptomLeafPreview palette={sample.palette} />
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginTop: 6 }}>{sample.plantName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>{sample.label}</div>
                </button>
              );
            })}
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)', padding: 12 }}>
            <label htmlFor="doctor-photo-upload" className="field-label">
              Or upload your own plant photo ({backendConnected ? 'inspected by FastAPI backend' : 'analyzed locally in browser'})
            </label>
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <label htmlFor="doctor-photo-upload" className="btn btn-sm btn-soft" style={{ cursor: 'pointer' }}>
                <ImagePlus size={15} /> Choose Photo
              </label>
              <input
                id="doctor-photo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
              {uploadedFileName && (
                <span style={{ fontSize: '0.82rem', color: 'var(--green-800)', fontWeight: 600 }}>
                  Loaded: {uploadedFileName} {colorHint ? `(${colorHint})` : ''}
                </span>
              )}
            </div>
            {uploadedPreviewUrl && (
              <img
                src={uploadedPreviewUrl}
                alt="Uploaded plant leaf preview"
                style={{
                  marginTop: 10,
                  maxHeight: 170,
                  width: '100%',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            )}
          </div>

          <div>
            <label htmlFor="doctor-plant-name" className="field-label">
              2. Plant name
            </label>
            <input
              id="doctor-plant-name"
              type="text"
              list="doctor-plant-suggestions"
              className="input"
              value={plantName}
              onChange={(e) => setPlantName(e.target.value)}
              placeholder="e.g., Cherry Tomato, Sweet Basil"
            />
            <datalist id="doctor-plant-suggestions">
              {PLANTS.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <div>
            <span className="field-label">3. Select visible symptoms</span>
            <div className="chip-group">
              {SYMPTOM_OPTIONS.map((sym) => {
                const selected = symptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    className={`chip ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleSymptom(sym)}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="doctor-notes" className="field-label">
              4. Extra observations (watering, sun, recent weather)
            </label>
            <textarea
              id="doctor-notes"
              className="textarea"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Lower leaves turned yellow after heavy rain..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={isAnalyzing}>
            <Sparkles size={16} />{' '}
            {isAnalyzing ? 'Analyzing...' : aiVisionConfigured ? 'Analyze Plant Issue' : 'Analyze Plant Issue (Demo)'}
          </button>
        </form>

        <div className="stack-md">
          {latestResult && (
            <section className="card stack-md" aria-live="polite" aria-label="Plant diagnosis result">
              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <div>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className="pill pill-green">{latestResult.plantName}</span>
                    {latestResult.analysisMode && (
                      <span className="pill">
                        {latestResult.analysisMode === 'live-ai'
                          ? 'Live Vision AI'
                          : latestResult.analysisMode === 'simulated-python'
                            ? 'Python FastAPI Demo'
                            : 'Local Browser Demo'}
                      </span>
                    )}
                  </div>
                  <h2 className="section-title" style={{ marginTop: 6 }}>
                    {latestResult.likelyCondition}
                  </h2>
                </div>
                <span className="pill pill-amber">
                  Confidence: {latestResult.confidencePct}% ({latestResult.confidenceBand})
                </span>
              </div>

              <div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: 'var(--bg-subtle)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${latestResult.confidencePct}%`,
                      height: '100%',
                      background: latestResult.confidencePct >= 70 ? 'var(--green-700)' : 'var(--amber-500)',
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                  Based on: {latestResult.imageLabel} · Symptoms: {latestResult.symptoms.join(', ')}
                  {latestResult.imageColorSignal ? ` · Signal: ${latestResult.imageColorSignal}` : ''}
                </div>
              </div>

              <div className="card card-amber" style={{ padding: 12, fontSize: '0.86rem' }}>
                <strong>Uncertainty reminder:</strong> Visual symptom checks cannot confirm soil pH, root rot, or viral infections with certainty. Also consider these possibilities:
                <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                  {latestResult.differentials.map((diff) => (
                    <li key={diff}>{diff}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '0.98rem', marginBottom: 6 }}>Practical Immediate Steps</h3>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-secondary)' }}>
                  {latestResult.immediateSteps.map((step) => (
                    <li key={step} style={{ marginBottom: 5 }}>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '0.98rem', marginBottom: 6 }}>Prevention for Next Week</h3>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-secondary)' }}>
                  {latestResult.preventionTips.map((tip) => (
                    <li key={tip} style={{ marginBottom: 5 }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section className="card stack-sm" aria-label="Recent plant doctor checks">
            <div className="row-between">
              <h3 style={{ fontSize: '1rem' }}>Saved Check History ({history.length})</h3>
              {history.length > 0 && (
                <button type="button" className="btn btn-sm" onClick={onClearHistory}>
                  <Trash2 size={14} /> Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Run an analysis above to save checks for tracking plant recovery over time.
              </p>
            ) : (
              history.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLatestResult(item)}
                  className="card"
                  style={{
                    padding: 10,
                    textAlign: 'left',
                    background: 'var(--bg-canvas)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      {item.plantName}: {item.likelyCondition}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{item.createdAt}</div>
                  </div>
                  <CheckCircle2 size={16} color="var(--green-700)" />
                </button>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
