import {
  CareTask,
  ClimateKey,
  CommunityPost,
  GardenBed,
  LocationProfile,
  PlantFamily,
  SmartZoneDevice,
  WeatherDay,
} from '../types/garden';

export const CLIMATE_PRESETS: Array<{
  key: ClimateKey;
  label: string;
  exampleCities: string;
  hardinessLabel: string;
  frostNote: string;
}> = [
  {
    key: 'temperate',
    label: 'Temperate Maritime',
    exampleCities: 'Portland, Seattle, London, Vancouver',
    hardinessLabel: 'Zone 8a–8b · Mild & Moist',
    frostNote: 'Cool springs and mild summers; watch for slugs and mildew in damp stretches.',
  },
  {
    key: 'mediterranean',
    label: 'Warm Mediterranean',
    exampleCities: 'San Jose, Lisbon, Adelaide, Athens',
    hardinessLabel: 'Zone 9b–10a · Dry Summer Sun',
    frostNote: 'Long sunny growing season; mulch deeply and water in early mornings.',
  },
  {
    key: 'continental',
    label: 'Four-Season Continental',
    exampleCities: 'Chicago, Toronto, Minneapolis, Munich',
    hardinessLabel: 'Zone 5a–6b · Distinct Frosts',
    frostNote: 'Start warm-season crops indoors before last frost; autumn is ideal for garlic & kale.',
  },
  {
    key: 'subtropical',
    label: 'Humid Subtropical',
    exampleCities: 'Austin, Atlanta, Brisbane, Taipei',
    hardinessLabel: 'Zone 8b–9b · Warm & Humid',
    frostNote: 'Peak greens thrive in autumn–spring; provide afternoon shade in peak summer.',
  },
  {
    key: 'tropical',
    label: 'Tropical / Monsoon',
    exampleCities: 'Bengaluru, Miami, Singapore, Honolulu',
    hardinessLabel: 'Zone 10b–12 · Year-Round Warmth',
    frostNote: 'Grow heat-loving herbs & fruiting crops year-round; prioritize raised drainage during rains.',
  },
];

export const DEFAULT_LOCATION: LocationProfile = {
  cityLabel: 'Portland, OR (Sample Profile)',
  climate: 'temperate',
  hemisphere: 'Northern',
  hardinessLabel: 'Zone 8b · Temperate Maritime',
  isSimulatedLocation: true,
};

export function buildSimulatedForecast(location: LocationProfile): WeatherDay[] {
  const baseByClimate: Record<ClimateKey, { high: number; low: number; rain: number }> = {
    temperate: { high: 17, low: 8, rain: 45 },
    mediterranean: { high: 24, low: 13, rain: 10 },
    continental: { high: 14, low: 3, rain: 25 },
    subtropical: { high: 26, low: 17, rain: 40 },
    tropical: { high: 29, low: 22, rain: 55 },
  };
  const base = baseByClimate[location.climate];
  return [
    {
      dayLabel: 'Today',
      condition: base.rain >= 45 ? 'Light Rain' : 'Partly Cloudy',
      highC: base.high,
      lowC: base.low,
      rainChancePct: base.rain + 15,
      humidityPct: 68,
    },
    {
      dayLabel: 'Tomorrow',
      condition: base.high >= 25 ? 'Sunny' : 'Warm & Breezy',
      highC: base.high + 2,
      lowC: base.low + 1,
      rainChancePct: Math.max(5, base.rain - 20),
      humidityPct: 54,
    },
    {
      dayLabel: 'Day 3',
      condition: 'Sunny',
      highC: base.high + 3,
      lowC: base.low + 1,
      rainChancePct: 10,
      humidityPct: 48,
    },
    {
      dayLabel: 'Day 4',
      condition: base.low <= 4 ? 'Chilly Night' : 'Partly Cloudy',
      highC: base.high - 1,
      lowC: base.low - 2,
      rainChancePct: 25,
      humidityPct: 60,
    },
    {
      dayLabel: 'Day 5',
      condition: base.rain >= 30 ? 'Light Rain' : 'Sunny',
      highC: base.high,
      lowC: base.low,
      rainChancePct: Math.min(85, base.rain + 20),
      humidityPct: 72,
    },
  ];
}

export const DEFAULT_BEDS: GardenBed[] = [
  {
    id: 'bed-sunny-raised',
    name: 'South Raised Bed',
    kind: 'Raised Bed',
    rows: 3,
    cols: 4,
    sunlight: 'Full Sun',
    soilNote: 'Compost-amended loam, 14 in deep',
    previousSeasonFamily: 'Brassicaceae',
    cells: [
      { plantId: 'cherry-tomato', plantedAt: 'Spring Wk 3' },
      { plantId: 'sweet-basil', plantedAt: 'Spring Wk 4' },
      { plantId: 'french-marigold', plantedAt: 'Spring Wk 3' },
      { plantId: 'cherry-tomato', plantedAt: 'Spring Wk 3' },
      { plantId: 'carrot', plantedAt: 'Spring Wk 2' },
      { plantId: 'radish', plantedAt: 'Spring Wk 2' },
      { plantId: 'sweet-basil', plantedAt: 'Spring Wk 4' },
      { plantId: null },
      { plantId: 'strawberry', plantedAt: 'Spring Wk 1' },
      { plantId: 'strawberry', plantedAt: 'Spring Wk 1' },
      { plantId: 'nasturtium', plantedAt: 'Spring Wk 4' },
      { plantId: null },
    ],
  },
  {
    id: 'bed-herb-patio',
    name: 'Kitchen Patio Containers',
    kind: 'Container Group',
    rows: 2,
    cols: 3,
    sunlight: 'Full Sun',
    soilNote: 'Gritty terracotta potting mix',
    previousSeasonFamily: 'Mixed',
    cells: [
      { plantId: 'rosemary', plantedAt: 'Perennial' },
      { plantId: 'lavender', plantedAt: 'Perennial' },
      { plantId: 'mint', plantedAt: 'Spring Wk 1 (Isolated pot)' },
      { plantId: 'sweet-basil', plantedAt: 'Spring Wk 4' },
      { plantId: 'spinach', plantedAt: 'Spring Wk 1' },
      { plantId: null },
    ],
  },
  {
    id: 'bed-cool-trellis',
    name: 'East Trellis Plot',
    kind: 'In-Ground Plot',
    rows: 2,
    cols: 4,
    sunlight: 'Partial Shade',
    soilNote: 'Leaf-mold mulch over rich topsoil',
    previousSeasonFamily: 'Solanaceae',
    cells: [
      { plantId: 'sugar-snap-pea', plantedAt: 'Spring Wk 1' },
      { plantId: 'sugar-snap-pea', plantedAt: 'Spring Wk 1' },
      { plantId: 'tuscan-kale', plantedAt: 'Spring Wk 2' },
      { plantId: 'tuscan-kale', plantedAt: 'Spring Wk 2' },
      { plantId: 'spinach', plantedAt: 'Spring Wk 2' },
      { plantId: 'radish', plantedAt: 'Spring Wk 3' },
      { plantId: null },
      { plantId: null },
    ],
  },
];

export function formatIsoOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function buildDefaultTasks(): CareTask[] {
  return [
    {
      id: 'task-1',
      title: 'Check soil moisture & deep-water Cherry Tomatoes if dry',
      type: 'Watering',
      bedName: 'South Raised Bed',
      plantName: 'Cherry Tomato',
      dueDate: formatIsoOffset(0),
      completed: false,
      recurrence: 'Every 2 days',
      weatherSensitive: true,
      notes: 'Water at base only; skip if today brings steady rain.',
    },
    {
      id: 'task-2',
      title: 'Pinch flower buds & top leaves on Sweet Basil',
      type: 'Pruning',
      bedName: 'South Raised Bed',
      plantName: 'Sweet Basil',
      dueDate: formatIsoOffset(0),
      completed: false,
      recurrence: 'Weekly',
      notes: 'Pinching above a leaf pair keeps stems compact and flavorful.',
    },
    {
      id: 'task-3',
      title: 'Harvest plump Sugar Snap Pea pods',
      type: 'Harvesting',
      bedName: 'East Trellis Plot',
      plantName: 'Sugar Snap Pea',
      dueDate: formatIsoOffset(1),
      completed: false,
      recurrence: 'Every 2 days',
      notes: 'Picking regularly signals the vine to keep setting new pods.',
    },
    {
      id: 'task-4',
      title: 'Top-dress Tuscan Kale with aged compost',
      type: 'Feeding',
      bedName: 'East Trellis Plot',
      plantName: 'Tuscan Lacinato Kale',
      dueDate: formatIsoOffset(2),
      completed: false,
      recurrence: 'Monthly',
      notes: 'A gentle 1-inch compost ring boosts leaf growth.',
    },
    {
      id: 'task-5',
      title: 'Thin Carrot seedlings to 2 inches apart',
      type: 'Soil & Prep',
      bedName: 'South Raised Bed',
      plantName: 'Nantes Sweet Carrot',
      dueDate: formatIsoOffset(3),
      completed: false,
      recurrence: 'Once',
      notes: 'Snip with small scissors instead of pulling so neighboring roots stay undisturbed.',
    },
  ];
}

export const DEFAULT_DEVICES: SmartZoneDevice[] = [
  {
    id: 'zone-south-bed',
    name: 'South Raised Bed Drip Zone',
    bedId: 'bed-sunny-raised',
    soilMoisturePct: 44,
    targetMoisturePct: 48,
    soilTempC: 18.4,
    lightLux: 46200,
    batteryPct: 89,
    autoWateringEnabled: true,
    rainSkipEnabled: true,
    isWateringNow: false,
    lastWateredLabel: 'Yesterday · 06:30 AM (6 min)',
  },
  {
    id: 'zone-patio-herbs',
    name: 'Kitchen Patio Terracotta Line',
    bedId: 'bed-herb-patio',
    soilMoisturePct: 33,
    targetMoisturePct: 35,
    soilTempC: 20.1,
    lightLux: 39800,
    batteryPct: 76,
    autoWateringEnabled: false,
    rainSkipEnabled: true,
    isWateringNow: false,
    lastWateredLabel: '2 days ago · 07:00 AM (4 min)',
  },
  {
    id: 'zone-east-trellis',
    name: 'East Trellis Moisture Node',
    bedId: 'bed-cool-trellis',
    soilMoisturePct: 58,
    targetMoisturePct: 50,
    soilTempC: 15.8,
    lightLux: 24500,
    batteryPct: 94,
    autoWateringEnabled: true,
    rainSkipEnabled: true,
    isWateringNow: false,
    lastWateredLabel: '3 days ago · Natural rainfall',
  },
];

export const DEFAULT_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author: 'Maya Lin',
    authorLevel: 'Seasoned Grower',
    category: 'Tip',
    title: 'Pinching basil early doubled my harvest by July',
    body: 'Instead of plucking single large leaves from the bottom, snip right above the second set of baby leaves on the stem. Within ten days each stem splits into two lush branches.',
    plantTag: 'Sweet Basil',
    createdAtLabel: '2 days ago',
    likes: 28,
  },
  {
    id: 'post-2',
    author: 'Tomasz Nowak',
    authorLevel: 'Beginner',
    category: 'Progress',
    title: 'First raised bed layout: tomatoes + marigolds + carrots',
    body: 'Used the bed visualizer to keep tall tomatoes on the north side so they would not shade the carrots and strawberries. Zero crowding so far and bees found the marigolds in week 5!',
    plantTag: 'Cherry Tomato',
    createdAtLabel: '4 days ago',
    likes: 19,
  },
  {
    id: 'post-3',
    author: 'Priya Nair',
    authorLevel: 'Botany Volunteer',
    category: 'Tip',
    title: 'Why morning watering beats evening watering for fungal control',
    body: 'Watering at sunrise lets splashes dry quickly on leaves, cutting powdery mildew and early blight risk noticeably—especially on zucchini and tomatoes.',
    plantTag: 'Compact Bush Zucchini',
    createdAtLabel: '6 days ago',
    likes: 41,
  },
  {
    id: 'post-4',
    author: 'Samira Haddad',
    authorLevel: 'Seasoned Grower',
    category: 'Harvest',
    title: 'Pulled 1.4 kg of French Breakfast radishes in 27 days',
    body: 'Sowed radishes right between slower carrot rows. By the time the carrots needed room to bulk up, the radishes were already harvested and on the dinner table.',
    plantTag: 'French Breakfast Radish',
    createdAtLabel: '1 week ago',
    likes: 34,
  },
];

export interface DoctorSampleCase {
  id: string;
  label: string;
  plantName: string;
  symptoms: string[];
  notes: string;
  palette: 'yellow-spots' | 'white-powder' | 'curled-sticky' | 'crispy-tips';
}

export const DOCTOR_SAMPLE_CASES: DoctorSampleCase[] = [
  {
    id: 'sample-blight',
    label: 'Yellowing lower tomato leaves with brown concentric rings',
    plantName: 'Cherry Tomato',
    symptoms: ['Yellowing lower leaves', 'Dark spots or rings'],
    notes: 'Noticed after two humid mornings with overhead watering.',
    palette: 'yellow-spots',
  },
  {
    id: 'sample-mildew',
    label: 'White dusty patches across broad zucchini leaves',
    plantName: 'Compact Bush Zucchini',
    symptoms: ['White powdery coating'],
    notes: 'Started on shaded older leaves near the base.',
    palette: 'white-powder',
  },
  {
    id: 'sample-aphids',
    label: 'Curled young pepper shoots with sticky residue',
    plantName: 'Sweet Bell Pepper',
    symptoms: ['Curled or distorted leaves', 'Sticky residue or tiny insects'],
    notes: 'Ants spotted walking up the main stem.',
    palette: 'curled-sticky',
  },
  {
    id: 'sample-moisture',
    label: 'Drooping basil stems with crispy brown leaf margins',
    plantName: 'Sweet Basil',
    symptoms: ['Wilting or drooping', 'Crispy brown leaf edges'],
    notes: 'Container sits on hot afternoon concrete; potting mix feels dry fast.',
    palette: 'crispy-tips',
  },
];

export const ROTATION_ADVICE: Record<PlantFamily, { role: string; nextBest: PlantFamily[]; note: string }> = {
  Fabaceae: {
    role: 'Nitrogen Fixer (Peas & Beans)',
    nextBest: ['Brassicaceae', 'Solanaceae'],
    note: 'Leaves extra nitrogen in the soil—follow with leafy greens or heavy-feeding nightshades.',
  },
  Brassicaceae: {
    role: 'Leafy Heavy Feeder (Kale, Spinach, Radish)',
    nextBest: ['Solanaceae', 'Cucurbitaceae', 'Fabaceae'],
    note: 'Follow with fruiting crops or legumes; avoid back-to-back brassicas to deter clubroot & flea beetles.',
  },
  Solanaceae: {
    role: 'Fruiting Heavy Feeder (Tomato, Pepper)',
    nextBest: ['Apiaceae', 'Amaryllidaceae', 'Fabaceae'],
    note: 'Follow with root crops, garlic, or peas to break soil-borne blight cycles.',
  },
  Cucurbitaceae: {
    role: 'Vining Feeder (Zucchini, Squash)',
    nextBest: ['Fabaceae', 'Apiaceae'],
    note: 'Rotate to nitrogen-restoring peas or deep-rooted carrots next season.',
  },
  Apiaceae: {
    role: 'Root Crop (Carrot)',
    nextBest: ['Fabaceae', 'Brassicaceae'],
    note: 'Light feeders that loosen soil naturally before leafy greens or legumes.',
  },
  Amaryllidaceae: {
    role: 'Allium / Bulb (Garlic)',
    nextBest: ['Brassicaceae', 'Solanaceae'],
    note: 'Alliums rarely share pests with leafy or fruiting crops.',
  },
  Lamiaceae: {
    role: 'Aromatic Herb (Basil, Rosemary, Mint, Lavender)',
    nextBest: ['Solanaceae', 'Brassicaceae'],
    note: 'Perennial herbs like rosemary & lavender can stay put; annual basil rotates cleanly anywhere.',
  },
  Rosaceae: {
    role: 'Perennial Berry (Strawberry)',
    nextBest: ['Fabaceae', 'Apiaceae'],
    note: 'Usually stays 3–4 years; refresh with peas or carrots when renovating beds.',
  },
  Asteraceae: {
    role: 'Companion Flower (Marigold, Sunflower)',
    nextBest: ['Solanaceae', 'Brassicaceae'],
    note: 'Marigolds help suppress root-knot nematodes ahead of tomatoes and peppers.',
  },
  Tropaeolaceae: {
    role: 'Edible Trap Flower (Nasturtium)',
    nextBest: ['Brassicaceae', 'Cucurbitaceae'],
    note: 'Annual companion that protects brassicas and squash.',
  },
  Ericaceae: {
    role: 'Acid-Loving Perennial (Blueberry)',
    nextBest: ['Ericaceae'],
    note: 'Long-lived shrub kept in permanent acidic containers or beds.',
  },
};
