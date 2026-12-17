import { useMemo, useState } from 'react';
import { Bell, CalendarPlus, CheckCircle2, CloudRain, RotateCcw, Trash2 } from 'lucide-react';
import { buildDefaultTasks, formatIsoOffset } from '../data/defaults';
import { getWeatherAdvice } from '../utils/gardenLogic';
import { CareTask, GardenBed, ReminderType, WeatherDay } from '../types/garden';

interface CareRemindersViewProps {
  tasks: CareTask[];
  beds: GardenBed[];
  forecast: WeatherDay[];
  onUpdateTasks: (next: CareTask[]) => void;
}

const TYPES: Array<'All' | ReminderType> = [
  'All',
  'Watering',
  'Feeding',
  'Pruning',
  'Harvesting',
  'Soil & Prep',
];

export function CareRemindersView({ tasks, beds, forecast, onUpdateTasks }: CareRemindersViewProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | ReminderType>('All');
  const [statusFilter, setStatusFilter] = useState<'open' | 'completed' | 'all'>('open');

  // New task form
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ReminderType>('Watering');
  const [bedName, setBedName] = useState(beds[0]?.name ?? 'South Raised Bed');
  const [dueDate, setDueDate] = useState(formatIsoOffset(0));
  const [recurrence, setRecurrence] = useState<CareTask['recurrence']>('Every 2 days');
  const [notes, setNotes] = useState('');

  const weatherAdvice = getWeatherAdvice(forecast);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (statusFilter === 'open' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (typeFilter !== 'All' && t.type !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, statusFilter, typeFilter]);

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const created: CareTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      type,
      bedName,
      dueDate,
      completed: false,
      recurrence,
      weatherSensitive: type === 'Watering',
      notes: notes.trim() || undefined,
    };
    onUpdateTasks([created, ...tasks]);
    setTitle('');
    setNotes('');
  }

  function handleToggle(id: string) {
    onUpdateTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function handleDelete(id: string) {
    onUpdateTasks(tasks.filter((t) => t.id !== id));
  }

  function handleRestoreDefaults() {
    onUpdateTasks(buildDefaultTasks());
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Bell size={14} /> Care Reminders
          </div>
          <h1 className="page-title">Watering, feeding, pruning & harvest schedule</h1>
          <p className="page-lead">
            Stay ahead of seasonal care with weather-aware adjustments and persistent task checklists.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={handleRestoreDefaults}>
          <RotateCcw size={14} /> Restore Sample Tasks
        </button>
      </div>

      {/* Weather-Aware Guidance */}
      <section className="grid-2" aria-label="Weather-aware care suggestions">
        {weatherAdvice.map((tip) => (
          <div
            key={tip.title}
            className={`card ${tip.tone === 'sky' ? 'card-sky' : tip.tone === 'amber' ? 'card-amber' : 'card-sage'}`}
          >
            <div className="row-wrap" style={{ gap: 8, marginBottom: 4 }}>
              <CloudRain size={17} />
              <strong>{tip.title}</strong>
              <span className="pill" style={{ marginLeft: 'auto' }}>
                Simulated Forecast Cue
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{tip.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', alignItems: 'start' }}>
        {/* Task List */}
        <section className="card stack-md" aria-label="Care task list">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="chip-group" role="group" aria-label="Filter by completion status">
              <button
                type="button"
                className={`chip ${statusFilter === 'open' ? 'is-selected' : ''}`}
                onClick={() => setStatusFilter('open')}
              >
                Upcoming ({tasks.filter((t) => !t.completed).length})
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'completed' ? 'is-selected' : ''}`}
                onClick={() => setStatusFilter('completed')}
              >
                Completed ({tasks.filter((t) => t.completed).length})
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'all' ? 'is-selected' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All ({tasks.length})
              </button>
            </div>
          </div>

          <div className="chip-group" role="group" aria-label="Filter by care type">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${typeFilter === t ? 'is-selected' : ''}`}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={28} color="var(--green-700)" style={{ margin: '0 auto 6px' }} />
              <h3>No reminders match this filter</h3>
              <p>Add a new reminder on the right or switch filters to review completed garden tasks.</p>
            </div>
          ) : (
            <div className="stack-sm">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="card"
                  style={{
                    padding: 14,
                    background: task.completed ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                    opacity: task.completed ? 0.78 : 1,
                  }}
                >
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer', flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggle(task.id)}
                        style={{ width: 18, height: 18, marginTop: 3, accentColor: 'var(--green-800)' }}
                      />
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            textDecoration: task.completed ? 'line-through' : 'none',
                          }}
                        >
                          {task.title}
                        </div>
                        {task.notes && (
                          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                            {task.notes}
                          </div>
                        )}
                        <div className="row-wrap" style={{ gap: 6, marginTop: 8 }}>
                          <span className="pill pill-green">{task.type}</span>
                          <span className="pill">{task.bedName}</span>
                          <span className="pill pill-amber">Due {task.dueDate}</span>
                          <span className="pill">{task.recurrence}</span>
                          {task.weatherSensitive && forecast[0]?.rainChancePct >= 55 && (
                            <span className="pill pill-sky">Rain expected — check soil first</span>
                          )}
                        </div>
                      </div>
                    </label>

                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleDelete(task.id)}
                      aria-label={`Delete task ${task.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Create Task Form */}
        <form onSubmit={handleAddTask} className="card stack-md" aria-label="Add care reminder">
          <div className="row-wrap" style={{ gap: 8 }}>
            <CalendarPlus size={18} color="var(--green-800)" />
            <h2 className="section-title">New Care Reminder</h2>
          </div>

          <div>
            <label htmlFor="task-title" className="field-label">
              Task description
            </label>
            <input
              id="task-title"
              type="text"
              className="input"
              required
              placeholder="e.g., Side-dress tomatoes with kelp meal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label htmlFor="task-type" className="field-label">
                Category
              </label>
              <select
                id="task-type"
                className="select"
                value={type}
                onChange={(e) => setType(e.target.value as ReminderType)}
              >
                <option value="Watering">Watering</option>
                <option value="Feeding">Feeding</option>
                <option value="Pruning">Pruning</option>
                <option value="Harvesting">Harvesting</option>
                <option value="Soil & Prep">Soil & Prep</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-bed" className="field-label">
                Garden bed
              </label>
              <select id="task-bed" className="select" value={bedName} onChange={(e) => setBedName(e.target.value)}>
                {beds.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
                <option value="All Beds">All Beds</option>
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div>
              <label htmlFor="task-date" className="field-label">
                Due date
              </label>
              <input
                id="task-date"
                type="date"
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="task-recurrence" className="field-label">
                Repeat
              </label>
              <select
                id="task-recurrence"
                className="select"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as CareTask['recurrence'])}
              >
                <option value="Once">Once</option>
                <option value="Every 2 days">Every 2 days</option>
                <option value="Weekly">Weekly</option>
                <option value="Biweekly">Biweekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="field-label">
              Optional care note
            </label>
            <textarea
              id="task-notes"
              className="textarea"
              rows={2}
              placeholder="e.g., Check 2 inches below mulch before watering"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Add Reminder
          </button>
        </form>
      </div>
    </div>
  );
}
