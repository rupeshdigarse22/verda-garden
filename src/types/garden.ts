export type AppView =
  | 'dashboard'
  | 'library'
  | 'guide'
  | 'planner'
  | 'reminders'
  | 'doctor'
  | 'devices'
  | 'community';

export type PlantCategory = 'Vegetable' | 'Herb' | 'Fruit' | 'Flower';
export type SunlightLevel = 'Full Sun' | 'Partial Shade' | 'Shade Tolerant';
export type WaterNeed = 'Low' | 'Moderate' | 'Consistent';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Experienced';
export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';
export type PlantFamily =
  | 'Solanaceae'
  | 'Lamiaceae'
  | 'Brassicaceae'
  | 'Fabaceae'
  | 'Rosaceae'
  | 'Asteraceae'
  | 'Cucurbitaceae'
  | 'Apiaceae'
  | 'Amaryllidaceae'
  | 'Tropaeolaceae'
  | 'Ericaceae';

export type ClimateKey =
  | 'temperate'
  | 'mediterranean'
  | 'continental'
  | 'subtropical'
  | 'tropical';

export interface GrowthStage {
  name: string;
  window: string;
  note: string;
}

export interface Plant {
  id: string;
  name: string;
  botanicalName: string;
  category: PlantCategory;
  family: PlantFamily;
  difficulty: DifficultyLevel;
  sunlight: SunlightLevel;
  waterNeed: WaterNeed;
  wateringIntervalDays: number;
  soil: string;
  spacing: string;
  plantingSeasons: SeasonName[];
  climateFit: ClimateKey[];
  daysToHarvest: string;
  summary: string;
  careInstructions: string[];
  growthStages: GrowthStage[];
  companions: string[];
  avoidNear: string[];
  accentColor: string;
  illustrationKind:
    | 'tomato'
    | 'basil'
    | 'kale'
    | 'pea'
    | 'strawberry'
    | 'marigold'
    | 'rosemary'
    | 'zucchini'
    | 'carrot'
    | 'lavender'
    | 'pepper'
    | 'radish'
    | 'mint'
    | 'blueberry'
    | 'nasturtium'
    | 'garlic'
    | 'spinach'
    | 'sunflower';
}

export interface BedCell {
  plantId: string | null;
  plantedAt?: string;
  notes?: string;
}

export interface GardenBed {
  id: string;
  name: string;
  kind: 'Raised Bed' | 'Container Group' | 'In-Ground Plot';
  rows: number;
  cols: number;
  sunlight: SunlightLevel;
  soilNote: string;
  previousSeasonFamily: PlantFamily | 'Mixed';
  cells: BedCell[];
}

export type ReminderType = 'Watering' | 'Feeding' | 'Pruning' | 'Harvesting' | 'Soil & Prep';

export interface CareTask {
  id: string;
  title: string;
  type: ReminderType;
  bedName: string;
  plantName?: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  recurrence: 'Once' | 'Every 2 days' | 'Weekly' | 'Biweekly' | 'Monthly';
  weatherSensitive?: boolean;
  notes?: string;
}

export interface WeatherDay {
  dayLabel: string;
  condition: 'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Warm & Breezy' | 'Chilly Night';
  highC: number;
  lowC: number;
  rainChancePct: number;
  humidityPct: number;
}

export interface LocationProfile {
  cityLabel: string;
  climate: ClimateKey;
  hemisphere: 'Northern' | 'Southern';
  hardinessLabel: string;
  sharedCoordinates?: { lat: number; lon: number };
  isSimulatedLocation: boolean;
}

export interface DoctorDiagnosis {
  id: string;
  createdAt: string;
  plantName: string;
  imageLabel: string;
  imageUrl?: string;
  symptoms: string[];
  notes: string;
  likelyCondition: string;
  confidencePct: number;
  confidenceBand: 'Low' | 'Moderate' | 'Moderate-High';
  differentials: string[];
  immediateSteps: string[];
  preventionTips: string[];
  imageColorSignal?: string;
  analysisMode?: 'live-ai' | 'simulated-python' | 'simulated-browser';
}

export interface SmartZoneDevice {
  id: string;
  name: string;
  bedId?: string;
  soilMoisturePct: number;
  targetMoisturePct: number;
  soilTempC: number;
  lightLux: number;
  batteryPct: number;
  autoWateringEnabled: boolean;
  rainSkipEnabled: boolean;
  isWateringNow: boolean;
  lastWateredLabel: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  authorLevel: 'Beginner' | 'Seasoned Grower' | 'Botany Volunteer';
  category: 'Tip' | 'Progress' | 'Harvest' | 'Question';
  title: string;
  body: string;
  plantTag?: string;
  createdAtLabel: string;
  likes: number;
  likedByMe?: boolean;
}
