import {
  CareTask,
  ClimateKey,
  CommunityPost,
  DoctorDiagnosis,
  GardenBed,
  LocationProfile,
  SmartZoneDevice,
  WeatherDay,
} from '../types/garden';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function hasBackendEndpoint(): boolean {
  if (API_BASE) return true;
  if (typeof window === 'undefined') return false;
  const { protocol, hostname } = window.location;
  // Use relative /api Vite proxy only when running on local HTTP dev servers
  return protocol === 'http:' && (hostname === '127.0.0.1' || hostname === 'localhost');
}

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export interface BootstrapResponse {
  databaseEngine: 'sqlite' | 'postgresql';
  aiVisionConfigured: boolean;
  weatherApiConfigured: boolean;
  sections: {
    beds?: GardenBed[];
    tasks?: CareTask[];
    location?: LocationProfile;
    devices?: SmartZoneDevice[];
    posts?: CommunityPost[];
    savedPosts?: string[];
  };
  diagnoses: DoctorDiagnosis[];
}

export async function fetchBootstrap(): Promise<BootstrapResponse | null> {
  if (!hasBackendEndpoint()) return null;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 1600);
  try {
    const resp = await fetch(apiUrl('/api/bootstrap'), { signal: controller.signal });
    if (!resp.ok) return null;
    return (await resp.json()) as BootstrapResponse;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function syncSection(
  section: 'beds' | 'tasks' | 'location' | 'devices' | 'posts' | 'savedPosts',
  payload: unknown,
): Promise<boolean> {
  if (!hasBackendEndpoint()) return false;
  try {
    const resp = await fetch(apiUrl(`/api/state/${section}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export async function analyzePlantViaBackend(input: {
  plantName: string;
  imageLabel: string;
  symptoms: string[];
  notes: string;
  file?: File | null;
}): Promise<DoctorDiagnosis | null> {
  if (!hasBackendEndpoint()) return null;
  try {
    const form = new FormData();
    form.append('plant_name', input.plantName);
    form.append('image_label', input.imageLabel);
    form.append('symptoms_json', JSON.stringify(input.symptoms));
    form.append('notes', input.notes);
    if (input.file) {
      form.append('image', input.file);
    }

    const resp = await fetch(apiUrl('/api/plant-doctor/analyze'), {
      method: 'POST',
      body: form,
    });
    if (!resp.ok) return null;
    return (await resp.json()) as DoctorDiagnosis;
  } catch {
    return null;
  }
}

export async function clearDoctorHistoryViaBackend(): Promise<void> {
  if (!hasBackendEndpoint()) return;
  try {
    await fetch(apiUrl('/api/plant-doctor/history'), { method: 'DELETE' });
  } catch {
    // Ignore when running offline
  }
}

export async function fetchWeatherViaBackend(
  city: string,
  climate: ClimateKey,
  coords?: { lat: number; lon: number },
): Promise<{ simulated: boolean; days: WeatherDay[] } | null> {
  if (!hasBackendEndpoint()) return null;
  try {
    const params = new URLSearchParams({ city, climate });
    if (coords) {
      params.set('lat', String(coords.lat));
      params.set('lon', String(coords.lon));
    }
    const resp = await fetch(apiUrl(`/api/weather?${params.toString()}`));
    if (!resp.ok) return null;
    const data = (await resp.json()) as { simulated: boolean; days: WeatherDay[] };
    return data;
  } catch {
    return null;
  }
}

export async function logDeviceDripViaBackend(zoneId: string, moisturePct: number, active: boolean): Promise<void> {
  if (!hasBackendEndpoint()) return;
  try {
    await fetch(apiUrl(`/api/devices/${encodeURIComponent(zoneId)}/drip`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moisture_pct: moisturePct, active }),
    });
  } catch {
    // Ignore when running offline
  }
}
