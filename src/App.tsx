import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Compass,
  Cpu,
  Home,
  LayoutGrid,
  Leaf,
  MapPin,
  MoreHorizontal,
  Sprout,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import {
  clearDoctorHistoryViaBackend,
  fetchBootstrap,
  fetchWeatherViaBackend,
  syncSection,
} from './api/client';
import {
  buildDefaultTasks,
  buildSimulatedForecast,
  DEFAULT_BEDS,
  DEFAULT_COMMUNITY_POSTS,
  DEFAULT_DEVICES,
  DEFAULT_LOCATION,
  formatIsoOffset,
} from './data/defaults';
import { useLocalStorage } from './hooks/useLocalStorage';
import { detectSeason } from './utils/gardenLogic';
import {
  AppView,
  CareTask,
  CommunityPost,
  DoctorDiagnosis,
  GardenBed,
  LocationProfile,
  Plant,
  SeasonName,
  SmartZoneDevice,
  WeatherDay,
} from './types/garden';
import { PlantDetailModal } from './components/PlantDetailModal';
import { DashboardView } from './views/DashboardView';

const PlantLibraryView = lazy(() =>
  import('./views/PlantLibraryView').then((m) => ({ default: m.PlantLibraryView })),
);
const SeasonalGuideView = lazy(() =>
  import('./views/SeasonalGuideView').then((m) => ({ default: m.SeasonalGuideView })),
);
const GardenPlannerView = lazy(() =>
  import('./views/GardenPlannerView').then((m) => ({ default: m.GardenPlannerView })),
);
const CareRemindersView = lazy(() =>
  import('./views/CareRemindersView').then((m) => ({ default: m.CareRemindersView })),
);
const PlantDoctorView = lazy(() =>
  import('./views/PlantDoctorView').then((m) => ({ default: m.PlantDoctorView })),
);
const SmartDevicesView = lazy(() =>
  import('./views/SmartDevicesView').then((m) => ({ default: m.SmartDevicesView })),
);
const CommunityView = lazy(() =>
  import('./views/CommunityView').then((m) => ({ default: m.CommunityView })),
);

interface NavItem {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'library', label: 'Plant Library', shortLabel: 'Library', icon: Leaf },
  { id: 'guide', label: 'Seasonal Guide', shortLabel: 'Seasonal', icon: Compass },
  { id: 'planner', label: 'Garden Planner', shortLabel: 'Planner', icon: LayoutGrid },
  { id: 'reminders', label: 'Care Reminders', shortLabel: 'Tasks', icon: Bell },
  { id: 'doctor', label: 'AI Plant Doctor', shortLabel: 'Doctor', icon: Stethoscope },
  { id: 'devices', label: 'Smart Devices', shortLabel: 'Devices', icon: Cpu },
  { id: 'community', label: 'Community', shortLabel: 'Community', icon: Users },
];

export function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [backendStatus, setBackendStatus] = useState<{
    connected: boolean;
    databaseEngine: 'sqlite' | 'postgresql' | null;
    aiVisionConfigured: boolean;
    weatherApiConfigured: boolean;
  }>({
    connected: false,
    databaseEngine: null,
    aiVisionConfigured: false,
    weatherApiConfigured: false,
  });

  const [location, setLocation] = useLocalStorage<LocationProfile>('verda.location.v1', DEFAULT_LOCATION);
  const [seasonOverride, setSeasonOverride] = useState<SeasonName | null>(null);
  const [beds, setBeds] = useLocalStorage<GardenBed[]>('verda.beds.v1', DEFAULT_BEDS);
  const [tasks, setTasks] = useLocalStorage<CareTask[]>('verda.tasks.v1', buildDefaultTasks);
  const [diagnosisHistory, setDiagnosisHistory] = useLocalStorage<DoctorDiagnosis[]>('verda.doctor.v1', []);
  const [devices, setDevices] = useLocalStorage<SmartZoneDevice[]>('verda.devices.v1', DEFAULT_DEVICES);
  const [posts, setPosts] = useLocalStorage<CommunityPost[]>('verda.posts.v1', DEFAULT_COMMUNITY_POSTS);
  const [savedPostIds, setSavedPostIds] = useLocalStorage<string[]>('verda.savedPosts.v1', ['post-1']);
  const [liveWeatherDays, setLiveWeatherDays] = useState<WeatherDay[] | null>(null);

  const activeSeason = seasonOverride ?? detectSeason(location.hemisphere);
  const fallbackForecast = useMemo(() => buildSimulatedForecast(location), [location]);
  const forecast = liveWeatherDays ?? fallbackForecast;
  const openTasksCount = tasks.filter((t) => !t.completed).length;

  useEffect(() => {
    let active = true;
    void fetchBootstrap().then((data) => {
      if (!active || !data) return;
      setBackendStatus({
        connected: true,
        databaseEngine: data.databaseEngine,
        aiVisionConfigured: data.aiVisionConfigured,
        weatherApiConfigured: data.weatherApiConfigured,
      });

      if (data.sections.location) setLocation(data.sections.location);
      else void syncSection('location', location);

      if (data.sections.beds) setBeds(data.sections.beds);
      else void syncSection('beds', beds);

      if (data.sections.tasks) setTasks(data.sections.tasks);
      else void syncSection('tasks', tasks);

      if (data.sections.devices) setDevices(data.sections.devices);
      else void syncSection('devices', devices);

      if (data.sections.posts) setPosts(data.sections.posts);
      else void syncSection('posts', posts);

      if (data.sections.savedPosts) setSavedPostIds(data.sections.savedPosts);
      else void syncSection('savedPosts', savedPostIds);

      if (data.diagnoses.length > 0) setDiagnosisHistory(data.diagnoses);
    });
    return () => {
      active = false;
    };
    // Run once on initial mount to hydrate from FastAPI if available
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!backendStatus.connected) return;
    let active = true;
    void fetchWeatherViaBackend(location.cityLabel, location.climate, location.sharedCoordinates).then((res) => {
      if (active && res?.days) setLiveWeatherDays(res.days);
    });
    return () => {
      active = false;
    };
  }, [backendStatus.connected, location]);

  function updateLocation(next: LocationProfile) {
    setLocation(next);
    if (backendStatus.connected) void syncSection('location', next);
  }

  function updateBeds(next: GardenBed[]) {
    setBeds(next);
    if (backendStatus.connected) void syncSection('beds', next);
  }

  function updateTasks(next: CareTask[]) {
    setTasks(next);
    if (backendStatus.connected) void syncSection('tasks', next);
  }

  function updateDevices(next: SmartZoneDevice[]) {
    setDevices(next);
    if (backendStatus.connected) void syncSection('devices', next);
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }

  function handleNavigate(view: AppView) {
    setActiveView(view);
    setMobileMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleTask(taskId: string) {
    const next = tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t));
    updateTasks(next);
  }

  function handleQuickPlant(plantId: string, bedId: string) {
    let addedBedName = '';
    let placed = false;
    const nextBeds = beds.map((bed) => {
      if (bed.id !== bedId) return bed;
      addedBedName = bed.name;
      const emptyIdx = bed.cells.findIndex((c) => !c.plantId);
      if (emptyIdx === -1) return bed;
      placed = true;
      const nextCells = [...bed.cells];
      nextCells[emptyIdx] = { plantId, plantedAt: 'Added Today' };
      return { ...bed, cells: nextCells };
    });
    updateBeds(nextBeds);
    setSelectedPlant(null);
    if (placed) {
      showToast(`Added plant to an open square in ${addedBedName}.`);
    } else {
      showToast(`${addedBedName || 'That bed'} is currently full — open Garden Planner to clear or add a new bed.`);
    }
  }

  function handleCreateCareTask(plant: Plant) {
    const newTask: CareTask = {
      id: `task-${Date.now()}`,
      title: `Check moisture & care for ${plant.name}`,
      type: 'Watering',
      bedName: beds[0]?.name ?? 'South Raised Bed',
      plantName: plant.name,
      dueDate: formatIsoOffset(1),
      completed: false,
      recurrence: plant.wateringIntervalDays <= 2 ? 'Every 2 days' : 'Weekly',
      weatherSensitive: true,
      notes: plant.careInstructions[0],
    };
    updateTasks([newTask, ...tasks]);
    setSelectedPlant(null);
    showToast(`Scheduled care reminder for ${plant.name}.`);
  }

  function handleSaveDiagnosis(diag: DoctorDiagnosis) {
    setDiagnosisHistory((prev) => [diag, ...prev.slice(0, 11)]);
  }

  function handleClearDoctorHistory() {
    setDiagnosisHistory([]);
    if (backendStatus.connected) void clearDoctorHistoryViaBackend();
  }

  function handleCreatePost(post: CommunityPost) {
    const next = [post, ...posts];
    setPosts(next);
    if (backendStatus.connected) void syncSection('posts', next);
    showToast('Published your sample post.');
  }

  function handleToggleSavePost(postId: string) {
    const next = savedPostIds.includes(postId)
      ? savedPostIds.filter((id) => id !== postId)
      : [...savedPostIds, postId];
    setSavedPostIds(next);
    if (backendStatus.connected) void syncSection('savedPosts', next);
  }

  function handleToggleLikePost(postId: string) {
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const liked = !p.likedByMe;
      return { ...p, likedByMe: liked, likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1) };
    });
    setPosts(next);
    if (backendStatus.connected) void syncSection('posts', next);
  }

  const primaryMobileViews: AppView[] = ['dashboard', 'library', 'planner', 'reminders'];
  const secondaryMobileItems = NAV_ITEMS.filter((n) => !primaryMobileViews.includes(n.id));

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Sprout size={22} />
          </div>
          <div>
            <div className="brand-title">Verda</div>
            <div className="brand-subtitle">Calm Garden Companion</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-button ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavigate(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'reminders' && openTasksCount > 0 && (
                  <span className="nav-badge">{openTasksCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontWeight: 700, color: 'var(--green-900)', marginBottom: 4 }}>
            {backendStatus.connected
              ? `FastAPI + ${backendStatus.databaseEngine === 'postgresql' ? 'PostgreSQL' : 'SQLite'} Connected`
              : 'Browser Storage Active'}
          </div>
          {backendStatus.connected
            ? 'Changes sync automatically to your Python FastAPI SQL database with local cache.'
            : 'Beds, tasks, plant checks, and notes save in your browser. Start FastAPI for SQL persistence.'}
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <div className="mobile-brand">
              <Sprout size={20} color="var(--green-800)" />
              <span>Verda</span>
            </div>
            <button
              type="button"
              className="pill"
              onClick={() => handleNavigate('guide')}
              title="Adjust location and climate profile"
            >
              <MapPin size={13} color="var(--green-800)" />
              <span>{location.cityLabel}</span>
            </button>
          </div>

          <div className="topbar-pills">
            <span className="pill pill-green">{activeSeason}</span>
            <span className={`pill ${backendStatus.connected ? 'pill-green' : 'pill-amber'}`}>
              {backendStatus.connected
                ? `FastAPI · ${backendStatus.databaseEngine?.toUpperCase()}`
                : 'Demo Mode · No API Keys Required'}
            </span>
          </div>
        </header>

        <main className="main-content">
          <Suspense
            fallback={
              <div className="card" style={{ textAlign: 'center', padding: 32, color: 'var(--ink-muted)' }}>
                Loading garden view...
              </div>
            }
          >
            {activeView === 'dashboard' && (
              <DashboardView
                beds={beds}
                tasks={tasks}
                forecast={forecast}
                location={location}
                season={activeSeason}
                devices={devices}
                onNavigate={handleNavigate}
                onToggleTask={handleToggleTask}
                onSelectPlant={setSelectedPlant}
              />
            )}

            {activeView === 'library' && <PlantLibraryView onSelectPlant={setSelectedPlant} />}

            {activeView === 'guide' && (
              <SeasonalGuideView
                location={location}
                season={activeSeason}
                beds={beds}
                onChangeLocation={updateLocation}
                onChangeSeason={setSeasonOverride}
                onSelectPlant={setSelectedPlant}
                onQuickPlant={handleQuickPlant}
              />
            )}

            {activeView === 'planner' && (
              <GardenPlannerView
                beds={beds}
                onUpdateBeds={updateBeds}
                onSelectPlant={setSelectedPlant}
              />
            )}

            {activeView === 'reminders' && (
              <CareRemindersView
                tasks={tasks}
                beds={beds}
                forecast={forecast}
                onUpdateTasks={updateTasks}
              />
            )}

            {activeView === 'doctor' && (
              <PlantDoctorView
                history={diagnosisHistory}
                backendConnected={backendStatus.connected}
                aiVisionConfigured={backendStatus.aiVisionConfigured}
                onSaveDiagnosis={handleSaveDiagnosis}
                onClearHistory={handleClearDoctorHistory}
              />
            )}

            {activeView === 'devices' && (
              <SmartDevicesView
                devices={devices}
                forecast={forecast}
                onUpdateDevices={updateDevices}
              />
            )}

            {activeView === 'community' && (
              <CommunityView
                posts={posts}
                savedPostIds={savedPostIds}
                onCreatePost={handleCreatePost}
                onToggleSave={handleToggleSavePost}
                onToggleLike={handleToggleLikePost}
              />
            )}
          </Suspense>
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.filter((n) => primaryMobileViews.includes(n.id)).map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => handleNavigate(item.id)}
            >
              <Icon size={19} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`mobile-nav-btn ${
            !primaryMobileViews.includes(activeView) || mobileMoreOpen ? 'is-active' : ''
          }`}
          onClick={() => setMobileMoreOpen(true)}
          aria-label="More gardening tools"
        >
          <MoreHorizontal size={19} />
          <span>More</span>
        </button>
      </nav>

      {mobileMoreOpen && (
        <div className="mobile-more-sheet" onClick={() => setMobileMoreOpen(false)}>
          <div className="mobile-more-panel" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 6 }}>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>More Garden Tools</strong>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close menu"
              >
                <X size={15} /> Close
              </button>
            </div>
            {secondaryMobileItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-button ${active ? 'is-active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedPlant && (
        <PlantDetailModal
          plant={selectedPlant}
          beds={beds}
          onClose={() => setSelectedPlant(null)}
          onQuickPlant={handleQuickPlant}
          onCreateCareTask={handleCreateCareTask}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            right: 20,
            bottom: 76,
            zIndex: 70,
            background: 'var(--green-900)',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-lg)',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
