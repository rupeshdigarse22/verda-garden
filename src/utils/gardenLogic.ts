import { PLANT_MAP, PLANTS } from '../data/plants';
import { ROTATION_ADVICE } from '../data/defaults';
import {
  ClimateKey,
  DoctorDiagnosis,
  GardenBed,
  LocationProfile,
  Plant,
  PlantFamily,
  SeasonName,
  WeatherDay,
} from '../types/garden';

export function detectSeason(hemisphere: 'Northern' | 'Southern', date = new Date()): SeasonName {
  const month = date.getMonth() + 1;
  let northSeason: SeasonName = 'Winter';
  if (month >= 3 && month <= 5) northSeason = 'Spring';
  else if (month >= 6 && month <= 8) northSeason = 'Summer';
  else if (month >= 9 && month <= 11) northSeason = 'Autumn';

  if (hemisphere === 'Northern') return northSeason;
  const flip: Record<SeasonName, SeasonName> = {
    Spring: 'Autumn',
    Summer: 'Winter',
    Autumn: 'Spring',
    Winter: 'Summer',
  };
  return flip[northSeason];
}

export function inferClimateFromLatLon(lat: number): {
  climate: ClimateKey;
  hemisphere: 'Northern' | 'Southern';
  hardinessLabel: string;
} {
  const absLat = Math.abs(lat);
  const hemisphere: 'Northern' | 'Southern' = lat >= 0 ? 'Northern' : 'Southern';
  if (absLat < 22) {
    return { climate: 'tropical', hemisphere, hardinessLabel: 'Estimated Tropical (Low Latitude)' };
  }
  if (absLat < 33) {
    return { climate: 'subtropical', hemisphere, hardinessLabel: 'Estimated Subtropical' };
  }
  if (absLat < 43) {
    return { climate: 'mediterranean', hemisphere, hardinessLabel: 'Estimated Warm Temperate' };
  }
  if (absLat < 52) {
    return { climate: 'temperate', hemisphere, hardinessLabel: 'Estimated Temperate' };
  }
  return { climate: 'continental', hemisphere, hardinessLabel: 'Estimated Cool Continental' };
}

export function getSeasonalRecommendations(
  location: LocationProfile,
  season: SeasonName,
): { plantNow: Plant[]; startOrPrep: Plant[] } {
  const plantNow = PLANTS.filter(
    (p) => p.climateFit.includes(location.climate) && p.plantingSeasons.includes(season),
  );
  const nextSeasonMap: Record<SeasonName, SeasonName> = {
    Spring: 'Summer',
    Summer: 'Autumn',
    Autumn: 'Winter',
    Winter: 'Spring',
  };
  const upcoming = nextSeasonMap[season];
  const startOrPrep = PLANTS.filter(
    (p) =>
      p.climateFit.includes(location.climate) &&
      !p.plantingSeasons.includes(season) &&
      p.plantingSeasons.includes(upcoming),
  ).slice(0, 6);

  return { plantNow, startOrPrep };
}

export function getWeatherAdvice(forecast: WeatherDay[]): Array<{
  title: string;
  detail: string;
  tone: 'sky' | 'amber' | 'sage';
}> {
  const advice: Array<{ title: string; detail: string; tone: 'sky' | 'amber' | 'sage' }> = [];
  const today = forecast[0];
  const minLow = Math.min(...forecast.map((d) => d.lowC));
  const maxHigh = Math.max(...forecast.map((d) => d.highC));

  if (today && today.rainChancePct >= 55) {
    advice.push({
      title: 'Hold off on outdoor watering today',
      detail: `${today.rainChancePct}% rain chance in the forecast—let natural rain soak beds and only check sheltered pots.`,
      tone: 'sky',
    });
  }
  if (minLow <= 3) {
    advice.push({
      title: 'Cool night alert — protect tender seedlings',
      detail: `Overnight lows dip near ${minLow}°C later this week. Cover basil, peppers, or young tomatoes with breathable fleece.`,
      tone: 'amber',
    });
  }
  if (maxHigh >= 28) {
    advice.push({
      title: 'Warm stretch ahead — water early & refresh mulch',
      detail: `Daytime highs reach ${maxHigh}°C. Deep-water before 9 AM and top up straw mulch to cut evaporation.`,
      tone: 'amber',
    });
  }
  if (advice.length === 0) {
    advice.push({
      title: 'Steady, plant-friendly weather window',
      detail:
        'Mild temperatures and balanced moisture make this a great week for transplanting, thinning, and light compost feeding.',
      tone: 'sage',
    });
  }
  return advice;
}

export function evaluateCellCompanionStatus(
  bed: GardenBed,
  cellIndex: number,
): { status: 'good' | 'caution' | 'neutral'; message: string } {
  const cell = bed.cells[cellIndex];
  if (!cell || !cell.plantId) return { status: 'neutral', message: 'Empty soil square' };
  const plant = PLANT_MAP[cell.plantId];
  if (!plant) return { status: 'neutral', message: '' };

  const row = Math.floor(cellIndex / bed.cols);
  const col = cellIndex % bed.cols;
  const neighborIndices = [
    row > 0 ? (row - 1) * bed.cols + col : -1,
    row < bed.rows - 1 ? (row + 1) * bed.cols + col : -1,
    col > 0 ? row * bed.cols + (col - 1) : -1,
    col < bed.cols - 1 ? row * bed.cols + (col + 1) : -1,
  ].filter((idx) => idx >= 0);

  const neighborIds = neighborIndices
    .map((idx) => bed.cells[idx]?.plantId)
    .filter((id): id is string => Boolean(id));

  const conflict = neighborIds.find((nid) => plant.avoidNear.includes(nid));
  if (conflict) {
    return {
      status: 'caution',
      message: `Space apart from ${PLANT_MAP[conflict]?.name ?? conflict} (competing water/nutrient needs).`,
    };
  }

  if (bed.previousSeasonFamily === plant.family) {
    return {
      status: 'caution',
      message: `Rotation note: last season also grew ${plant.family} here.`,
    };
  }

  const friend = neighborIds.find((nid) => plant.companions.includes(nid));
  if (friend) {
    return {
      status: 'good',
      message: `Happy neighbor: ${PLANT_MAP[friend]?.name ?? friend} supports growth.`,
    };
  }

  return { status: 'neutral', message: `${plant.spacing} spacing` };
}

export function summarizeBedRotation(bed: GardenBed): {
  currentFamilies: PlantFamily[];
  repeatedFamilyWarning: boolean;
  suggestedNextFamilies: PlantFamily[];
  guidance: string;
} {
  const families = Array.from(
    new Set(
      bed.cells
        .map((c) => (c.plantId ? PLANT_MAP[c.plantId]?.family : undefined))
        .filter((f): f is PlantFamily => Boolean(f)),
    ),
  );
  const repeatedFamilyWarning =
    bed.previousSeasonFamily !== 'Mixed' && families.includes(bed.previousSeasonFamily);

  const primaryFamily = families[0];
  if (!primaryFamily) {
    return {
      currentFamilies: [],
      repeatedFamilyWarning: false,
      suggestedNextFamilies: ['Fabaceae', 'Brassicaceae'],
      guidance: 'Plant a soil-building legume (Sugar Snap Pea) or hardy leaf crop to start rotation.',
    };
  }

  const advice = ROTATION_ADVICE[primaryFamily];
  return {
    currentFamilies: families,
    repeatedFamilyWarning,
    suggestedNextFamilies: advice.nextBest,
    guidance: advice.note,
  };
}

export function runSimulatedPlantDiagnosis(input: {
  plantName: string;
  imageLabel: string;
  imageUrl?: string;
  symptoms: string[];
  notes: string;
  imageColorSignal?: string;
}): DoctorDiagnosis {
  const text = `${input.symptoms.join(' ')} ${input.notes} ${input.imageLabel} ${input.imageColorSignal ?? ''}`.toLowerCase();

  let likelyCondition = 'Mild Environmental or Moisture Stress';
  let confidencePct = 58;
  let differentials = [
    'Early nutrient imbalance (magnesium or nitrogen dip)',
    'Transplant shock or fluctuating root moisture',
  ];
  let immediateSteps = [
    'Check soil moisture 2 inches below the surface before watering again.',
    'Remove any severely damaged leaves cleanly with sanitized shears.',
    'Ensure the plant receives its target sunlight without scorching afternoon reflection.',
  ];
  let preventionTips = [
    'Water steadily at soil level in the morning rather than splashing foliage.',
    'Top-dress with 1 inch of finished compost to buffer soil moisture and nutrients.',
  ];

  if (text.includes('white') || text.includes('powdery') || text.includes('dust')) {
    likelyCondition = 'Powdery Mildew (Fungal Surface Infection)';
    confidencePct = 76;
    differentials = [
      'Downy mildew (more common on leaf undersides in wet weather)',
      'Hard-water mineral residue from overhead misting',
    ];
    immediateSteps = [
      'Trim away the most heavily coated older leaves and dispose of them outside your compost pile.',
      'Improve airflow by spacing nearby stems or removing crowded lower growth.',
      'Spray affected leaves early in the morning with a mild potassium bicarbonate or neem-soap garden solution (test one leaf first).',
    ];
    preventionTips = [
      'Water strictly at the root zone in morning hours so leaves stay dry.',
      'Choose mildew-tolerant varieties and avoid excess high-nitrogen fertilizer.',
    ];
  } else if (text.includes('curled') || text.includes('sticky') || text.includes('insect') || text.includes('aphid')) {
    likelyCondition = 'Sap-Sucking Pests (Likely Aphids or Whiteflies)';
    confidencePct = 74;
    differentials = [
      'Thrips or spider mites on warm dry foliage',
      'Herbicide drift or wind-curl stress on tender shoots',
    ];
    immediateSteps = [
      'Inspect the undersides of curled shoot tips and rinse clusters firmly with a steady stream of cool water.',
      'Apply gentle insecticidal soap directly to visible pests at dusk so beneficial bees are safe.',
      'Check for ants farming aphids along the stem and prune heavily infested tips.',
    ];
    preventionTips = [
      'Plant marigolds, nasturtiums, or sweet alyssum nearby to draw ladybugs and hoverflies.',
      'Avoid over-feeding with quick-release nitrogen, which creates overly soft sap-rich shoots.',
    ];
  } else if (text.includes('spot') || text.includes('ring') || (text.includes('yellow') && text.includes('lower'))) {
    likelyCondition = 'Early Blight or Lower-Leaf Nitrogen/Moisture Stress';
    confidencePct = 67;
    differentials = [
      'Septoria leaf spot (smaller speckled spots spreading upward)',
      'Natural senescence of shaded lower leaves or nitrogen deficiency',
    ];
    immediateSteps = [
      'Prune off yellowed/spotted lower leaves within 8 inches of the soil line.',
      'Add a clean 2-inch straw or leaf mulch barrier to stop soil spores splashing onto leaves.',
      'Feed lightly with balanced organic liquid fertilizer if upper growth looks pale green.',
    ];
    preventionTips = [
      'Rotate nightshades (tomatoes, peppers) to a fresh bed next season.',
      'Stake vines early so foliage dries quickly after dew or rain.',
    ];
  } else if (text.includes('crispy') || text.includes('brown') || text.includes('wilt') || text.includes('droop')) {
    likelyCondition = 'Root Hydration Imbalance (Heat/Dry Stress or Root Saturation)';
    confidencePct = 64;
    differentials = [
      'Pot-bound roots drying too quickly on sunny patios',
      'Salt buildup or root rot if container drainage holes are blocked',
    ];
    immediateSteps = [
      'Perform the finger test: if dry 2 inches down, soak slowly until water drains freely from the base; if soggy, pause watering and elevate the pot.',
      'Move stressed containers out of harsh midday reflected concrete heat.',
      'Snip crispy brown tips only on dead tissue to keep healthy leaf area intact.',
    ];
    preventionTips = [
      'Use terracotta or breathable containers with coarse perlite for fast drainage.',
      'Group moisture-loving herbs together and separate drought-tolerant Mediterranean herbs.',
    ];
  } else if (text.includes('hole') || text.includes('chew') || text.includes('slug')) {
    likelyCondition = 'Chewing Garden Pests (Caterpillars, Slugs, or Beetles)';
    confidencePct = 71;
    differentials = [
      'Nighttime slug/snail grazing (look for silvery trails)',
      'Cabbage loopers or flea beetles on brassicas',
    ];
    immediateSteps = [
      'Inspect leaf undersides and soil mulch at dusk with a flashlight and hand-pick caterpillars or slugs.',
      'Clear damp debris directly touching young stems.',
      'Protect young leafy crops with fine breathable insect mesh hoops.',
    ];
    preventionTips = [
      'Encourage garden birds and ground beetles with varied plantings and shallow water dishes.',
      'Water in the morning so soil surfaces dry out before nightfall when slugs emerge.',
    ];
  }

  const confidenceBand: DoctorDiagnosis['confidenceBand'] =
    confidencePct >= 74 ? 'Moderate-High' : confidencePct >= 62 ? 'Moderate' : 'Low';

  return {
    id: `diag-${Date.now()}`,
    createdAt: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    plantName: input.plantName.trim() || 'Garden Plant',
    imageLabel: input.imageLabel,
    imageUrl: input.imageUrl,
    symptoms: input.symptoms.length > 0 ? input.symptoms : ['Visual inspection'],
    notes: input.notes,
    likelyCondition,
    confidencePct,
    confidenceBand,
    differentials,
    immediateSteps,
    preventionTips,
    imageColorSignal: input.imageColorSignal,
  };
}
