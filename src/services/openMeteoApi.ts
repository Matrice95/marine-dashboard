/**
 * Service API hiérarchique pour données météorologiques marines complètes
 * Priorité : Open-Meteo Marine → NOAA → Météo-France via Open-Meteo
 * 
 * Sources:
 * - Open-Meteo Marine: vagues, courants océaniques, niveau de mer, température de surface
 * - NOAA: données atmosphériques et marines complémentaires
 * - Météo-France: vents et conditions atmosphériques via Open-Meteo
 */

import { WindData, WaveData, CurrentData, WaterLevelData, EnsembleForecast } from '../types/weather';

// Configuration pour la plateforme CNR International (Côte d'Ivoire)
const PLATFORM_COORDINATES = {
  latitude: 5.0333,
  longitude: -4.4500
};

// URLs des APIs
const MARINE_API_URL = 'https://marine-api.open-meteo.com/v1/marine';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const METEOFRANCE_API_URL = 'https://api.open-meteo.com/v1/meteofrance';

/**
 * Paramètres Open-Meteo Marine (SANS les paramètres atmosphériques)
 */
const MARINE_PARAMETERS = [
  'wave_height',
  'wave_direction', 
  'wave_period',
  'wind_wave_height',
  'wind_wave_direction',
  'wind_wave_period',
  'swell_wave_height',
  'swell_wave_direction', 
  'swell_wave_period',
  'ocean_current_velocity',
  'ocean_current_direction',
  'sea_surface_temperature',
  'sea_level_height_msl'
];

/**
 * Paramètres atmosphériques pour NOAA et Météo-France
 */
const WEATHER_PARAMETERS = [
  'temperature_2m',
  'relative_humidity_2m',
  'surface_pressure',
  'wind_speed_10m',
  'wind_speed_50m',
  'wind_direction_10m',
  'wind_direction_50m',
  'wind_gusts_10m',
  'visibility'
];

// Interfaces TypeScript
export interface OpenMeteoMarineResponse {
  hourly: {
    time: string[];
    wave_height: (number | null)[];
    wave_direction: (number | null)[];
    wave_period: (number | null)[];
    wind_wave_height: (number | null)[];
    wind_wave_direction: (number | null)[];
    wind_wave_period: (number | null)[];
    swell_wave_height: (number | null)[];
    swell_wave_direction: (number | null)[];
    swell_wave_period: (number | null)[];
    ocean_current_velocity: (number | null)[];
    ocean_current_direction: (number | null)[];
    sea_surface_temperature: (number | null)[];
    sea_level_height_msl: (number | null)[];
  };
}

export interface WeatherResponse {
  hourly: {
    time: string[];
    temperature_2m?: (number | null)[];
    relative_humidity_2m?: (number | null)[];
    surface_pressure?: (number | null)[];
    wind_speed_10m?: (number | null)[];
    wind_speed_50m?: (number | null)[];
    wind_direction_10m?: (number | null)[];
    wind_direction_50m?: (number | null)[];
    wind_gusts_10m?: (number | null)[];
    visibility?: (number | null)[];
  };
}

/**
 * Interface pour les données combinées
 */
export interface CombinedWeatherData {
  time: string;
  timestamp: number;
  
  // Données de vent
  windSpeed10m: number;
  windSpeed50m: number;
  windDirection10m: number;
  windDirection50m: number;
  windDirection: number;
  windGust10m: number;
  windGust50m: number;

  // Données de vagues
  waveHeight: number;
  waveDirection: number;
  wavePeriod: number;
  windWaveHeight: number;
  windWaveDirection: number;
  windWavePeriod: number;
  swellWaveHeight: number;
  swellWaveDirection: number;
  swellWavePeriod: number;

  // Données océaniques
  oceanCurrentVelocity: number;
  oceanCurrentDirection: number;
  seaSurfaceTemperature: number;
  seaLevelHeight: number;

  // Données atmosphériques
  airTemperature: number;
  humidity: number;
  pressure: number;
  visibility: number;

  // Évaluation des conditions
  conditions: 'calm' | 'moderate' | 'rough';
}

/**
 * Récupère les données marines depuis Open-Meteo Marine API
 */
async function fetchMarineData(): Promise<OpenMeteoMarineResponse> {
  try {
    console.log('🌊 Récupération données Open-Meteo Marine...');
    
    const params = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: MARINE_PARAMETERS.join(','),
      timezone: 'auto',
      forecast_days: '5'
    });

    const url = `${MARINE_API_URL}?${params.toString()}`;
    console.log('🔗 URL Marine:', url);

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erreur API Marine Open-Meteo: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as OpenMeteoMarineResponse;
    console.log('✅ Données marines récupérées:', data.hourly.time.length, 'points');
    
    return data;
  } catch (error) {
    console.error('❌ Erreur récupération données marines:', error);
    throw error;
  }
}

/**
 * Récupère les données atmosphériques depuis NOAA via Open-Meteo
 */
async function fetchNOAAWeatherData(): Promise<WeatherResponse | null> {
  try {
    console.log('🌤️ Récupération données NOAA...');
    
    const params = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: WEATHER_PARAMETERS.join(','),
      models: 'gfs_seamless',
      timezone: 'auto',
      forecast_days: '5'
    });

    const url = `${WEATHER_API_URL}?${params.toString()}`;
    console.log('🔗 URL NOAA:', url);

    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn(`⚠️ NOAA indisponible: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json() as WeatherResponse;
    console.log('✅ Données NOAA récupérées:', data.hourly.time.length, 'points');
    
    return data;
  } catch (error) {
    console.warn('⚠️ Erreur NOAA:', error);
    return null;
  }
}

/**
 * Récupère les données atmosphériques depuis Météo-France via Open-Meteo
 * Optimisé spécifiquement pour le vent à 50m (conditions offshore)
 */
async function fetchMeteoFranceData(): Promise<WeatherResponse | null> {
  try {
    console.log('🇫🇷 Récupération données Météo-France (optimisé vent 50m)...');
    
    // Paramètres spécifiques pour Météo-France avec priorité vent 50m
    const meteoFranceParams = [
      'wind_speed_50m',        // 🎯 Priorité : vent à 50m (ARPEGE 25km)
      'wind_direction_50m',    // 🎯 Priorité : direction à 50m  
      'wind_gusts_10m',        // Rafales de vent
      'temperature_2m',        // Température air
      'relative_humidity_2m',  // Humidité
      'surface_pressure',      // Pression
      'wind_speed_10m',        // Vent 10m (fallback)
      'wind_direction_10m',    // Direction 10m (fallback)
      'visibility'             // Visibilité
    ];
    
    const params = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: meteoFranceParams.join(','),
      timezone: 'Africa/Abidjan',  // 🌍 Timezone spécifique Côte d'Ivoire
      forecast_days: '5'
    });

    const url = `${METEOFRANCE_API_URL}?${params.toString()}`;
    console.log('🔗 URL Météo-France (vent 50m):', url);

    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn(`⚠️ Météo-France indisponible: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json() as WeatherResponse;
    console.log('✅ Données Météo-France récupérées:', data.hourly.time.length, 'points');
    
    return data;
  } catch (error) {
    console.warn('⚠️ Erreur Météo-France:', error);
    return null;
  }
}

/**
 * Récupère toutes les données avec fallback hiérarchique
 * Priorité : Open-Meteo Marine → NOAA → Météo-France via Open-Meteo
 */
/**
 * Récupère spécifiquement les données temps réel (instant T) 
 * SÉPARÉMENT des données de graphiques
 */
export async function fetchCurrentWeatherData(): Promise<{
  currentData: CombinedWeatherData | null;
  error?: string;
}> {
  try {
    console.log('🔴 TEMPS RÉEL: Récupération données actuelles (instant T)...');
    
    const rawData = await fetchAllWeatherData();
    
    if (!rawData.marine) {
      throw new Error('Pas de données marines disponibles pour le temps réel');
    }
    
    const currentData = transformCurrentData(rawData.marine, rawData.weather);
    
    if (!currentData) {
      throw new Error('Impossible de transformer les données temps réel');
    }
    
    console.log('✅ TEMPS RÉEL: Données récupérées avec succès', {
      timestamp: currentData.time,
      windSpeed: currentData.windSpeed10m,
      waveHeight: currentData.waveHeight
    });
    
    return { currentData };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue temps réel';
    console.error('❌ TEMPS RÉEL: Erreur:', errorMessage);
    return { currentData: null, error: errorMessage };
  }
}

export async function fetchAllWeatherData(): Promise<{
  marine: OpenMeteoMarineResponse;
  weather: WeatherResponse | null;
}> {
  try {
    console.log('🌊 Récupération données avec fallback hiérarchique pour CNR International...');
    console.log(`📍 Coordonnées: ${PLATFORM_COORDINATES.latitude}°N, ${PLATFORM_COORDINATES.longitude}°W (Côte d'Ivoire)`);
    
    // 1. Récupérer les données marines (priorité absolue)
    console.log('🌊 Étape 1: Données marines Open-Meteo...');
    const marineData = await fetchMarineData();
    
    // 2. Récupérer les données atmosphériques avec fallback optimisé
    console.log('🌤️ Étape 2: Données atmosphériques avec stratégie vent 50m...');
    let weatherData: WeatherResponse | null = null;
    
    // Priorité 1: Météo-France pour vent 50m (spécialité ARPEGE 25km)
    console.log('🇫🇷 Priorité 1: Météo-France (vent 50m optimisé)...');
    weatherData = await fetchMeteoFranceData();
    
    // Priorité 2: NOAA via Open-Meteo (si Météo-France échoue)
    if (!weatherData) {
      console.log('🔄 Fallback vers NOAA...');
      weatherData = await fetchNOAAWeatherData();
    }
    
    if (!weatherData) {
      console.warn('⚠️ Aucune source atmosphérique disponible - utilisation de valeurs par défaut');
      console.warn('   Note: Météo-France (vent 50m) et NOAA indisponibles');
    } else {
      console.log('✅ Données atmosphériques récupérées avec succès');
      console.log('   Source: Météo-France (vent 50m ARPEGE 25km) ou NOAA fallback');
    }

    console.log('✅ Données récupérées avec succès');
    console.log(`📊 Marines: ${marineData.hourly.time.length} points, Atmosphériques: ${weatherData?.hourly.time.length || 0} points`);

    return {
      marine: marineData,
      weather: weatherData
    };
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des données:', error);
    throw error;
  }
}

/**
 * Transforme les données combinées (marines + atmosphériques) au format de l'application
 * Filtre pour garder seulement les données toutes les 6 heures (4 points par jour)
 */
/**
 * Transformation des données pour l'affichage TEMPS RÉEL (instant T)
 * Récupère les données les plus récentes disponibles sans filtrage
 */
export function transformCurrentData(
  marine: OpenMeteoMarineResponse,
  weather: WeatherResponse | null
): CombinedWeatherData | null {
  console.log('🔄 Transformation des données TEMPS RÉEL (instant T)...');
  
  const now = new Date();
  
  // Chercher l'index le plus proche de l'heure actuelle
  let bestIndex = 0;
  let minDiff = Infinity;
  
  for (let i = 0; i < marine.hourly.time.length; i++) {
    const timeStr = marine.hourly.time[i];
    const dataTime = new Date(timeStr);
    const diff = Math.abs(now.getTime() - dataTime.getTime());
    
    if (diff < minDiff) {
      minDiff = diff;
      bestIndex = i;
    }
    
    // Si on trouve une donnée dans les 2 prochaines heures, on s'arrête
    if (diff <= 2 * 60 * 60 * 1000) break;
  }
  
  const timeStr = marine.hourly.time[bestIndex];
  if (!timeStr) return null;
  
  console.log(`⏰ Donnée temps réel sélectionnée: ${timeStr} (index ${bestIndex})`);
  
  const pointTime = new Date(timeStr).getTime();
  
  // Trouver les données météo correspondantes si disponibles
  let weatherIndex = -1;
  if (weather) {
    weatherIndex = weather.hourly.time.findIndex(t => {
      const weatherTime = new Date(t).getTime();
      return Math.abs(weatherTime - pointTime) <= 30 * 60 * 1000; // ±30 minutes
    });
  }
  
  // Évaluation des conditions
  const waveHeight = marine.hourly.wave_height?.[bestIndex] ?? 0;
  const windSpeed = weatherIndex >= 0 ? (weather!.hourly.wind_speed_10m?.[weatherIndex] ?? 0) : 0;
  
  let conditions: 'calm' | 'moderate' | 'rough' = 'calm';
  if (waveHeight > 2 || windSpeed > 20) conditions = 'rough';
  else if (waveHeight > 1 || windSpeed > 10) conditions = 'moderate';
  
  const data: CombinedWeatherData = {
    time: timeStr,
    timestamp: pointTime,
    
    // Données marines
    waveHeight: waveHeight,
    waveDirection: marine.hourly.wave_direction?.[bestIndex] ?? 0,
    wavePeriod: marine.hourly.wave_period?.[bestIndex] ?? 0,
    windWaveHeight: marine.hourly.wind_wave_height?.[bestIndex] ?? 0,
    windWaveDirection: marine.hourly.wind_wave_direction?.[bestIndex] ?? 0,
    windWavePeriod: marine.hourly.wind_wave_period?.[bestIndex] ?? 0,
    swellWaveHeight: marine.hourly.swell_wave_height?.[bestIndex] ?? 0,
    swellWaveDirection: marine.hourly.swell_wave_direction?.[bestIndex] ?? 0,
    swellWavePeriod: marine.hourly.swell_wave_period?.[bestIndex] ?? 0,
    oceanCurrentVelocity: marine.hourly.ocean_current_velocity?.[bestIndex] ?? 0,
    oceanCurrentDirection: marine.hourly.ocean_current_direction?.[bestIndex] ?? 0,
    seaSurfaceTemperature: marine.hourly.sea_surface_temperature?.[bestIndex] ?? 20,
    seaLevelHeight: marine.hourly.sea_level_height_msl?.[bestIndex] ?? 0,
    
    // Données atmosphériques (weather si disponible, sinon valeurs par défaut)
    airTemperature: weatherIndex >= 0 ? (weather!.hourly.temperature_2m?.[weatherIndex] ?? 25) : 25,
    humidity: weatherIndex >= 0 ? (weather!.hourly.relative_humidity_2m?.[weatherIndex] ?? 70) : 70,
    pressure: weatherIndex >= 0 ? (weather!.hourly.surface_pressure?.[weatherIndex] ?? 1013) : 1013,
    windSpeed10m: weatherIndex >= 0 ? (weather!.hourly.wind_speed_10m?.[weatherIndex] ?? 0) : 0,
    windSpeed50m: weatherIndex >= 0 ? (weather!.hourly.wind_speed_50m?.[weatherIndex] ?? 0) : 0,
    windGust10m: weatherIndex >= 0 ? (weather!.hourly.wind_gusts_10m?.[weatherIndex] ?? 0) : 0,
    windGust50m: weatherIndex >= 0 ? (weather!.hourly.wind_gusts_10m?.[weatherIndex] ?? 0) : 0, // Fallback sur 10m
    windDirection: weatherIndex >= 0 ? (weather!.hourly.wind_direction_10m?.[weatherIndex] ?? 0) : 0,
    windDirection10m: weatherIndex >= 0 ? (weather!.hourly.wind_direction_10m?.[weatherIndex] ?? 0) : 0,
    windDirection50m: weatherIndex >= 0 ? (weather!.hourly.wind_direction_50m?.[weatherIndex] ?? 0) : 0,
    visibility: weatherIndex >= 0 ? (weather!.hourly.visibility?.[weatherIndex] ?? 10) : 10,
    
    conditions: conditions
  };
  
  console.log('✅ Données temps réel transformées:', {
    timestamp: data.time,
    windSpeed10m: data.windSpeed10m,
    waveHeight: data.waveHeight,
    seaTemp: data.seaSurfaceTemperature,
    hasWeatherData: weatherIndex >= 0
  });
  
  return data;
}

export function transformCombinedData(
  marine: OpenMeteoMarineResponse,
  weather: WeatherResponse | null
): CombinedWeatherData[] {
  const data: CombinedWeatherData[] = [];

  console.log('🔄 Transformation des données combinées (pas de 6h pour graphiques)...');
  console.log(`📊 Marine: ${marine.hourly.time.length} points, Weather: ${weather?.hourly.time.length || 0} points`);

  // Filtrer pour garder seulement les données toutes les 6 heures sur 5 jours (20 points) - POUR LES GRAPHIQUES
  const filteredIndices = [];
  for (let day = 0; day < 5; day++) {
    for (let hour = 0; hour < 24; hour += 6) { // 00h, 06h, 12h, 18h
      const index = day * 24 + hour;
      if (index < marine.hourly.time.length) {
        filteredIndices.push(index);
      }
    }
  }

  console.log(`📈 Filtrage pour graphiques: ${filteredIndices.length} points de données (toutes les 6h sur 5 jours)`);

  // Utiliser les indices filtrés pour les données toutes les 6 heures (GRAPHIQUES)
  for (const index of filteredIndices) {
    const timeStr = marine.hourly.time[index];
    if (!timeStr) continue;

    const pointTime = new Date(timeStr).getTime();
    // Autoriser toutes les données de prévision (pas de filtre temporel restrictif)
    // Les données sont déjà filtrées par le système d'indices (5 jours × 4 points/jour = 20 points)

    // Trouver l'index correspondant dans les données atmosphériques
    let weatherIndex = -1;
    if (weather) {
      weatherIndex = weather.hourly.time.findIndex(t => t === timeStr);
    }

    // Données de vent : priorité aux données atmosphériques, fallback marine si disponible
    let wind10 = 0;
    let wind50 = 0;
    let dir10 = 0;
    let dir50 = 0;
    let windGust10 = 0;

    if (weather && weatherIndex >= 0) {
      // Utiliser les données atmosphériques
      wind10 = weather.hourly.wind_speed_10m?.[weatherIndex] || 0;
      wind50 = weather.hourly.wind_speed_50m?.[weatherIndex] || 0;
      dir10 = weather.hourly.wind_direction_10m?.[weatherIndex] || 0;
      dir50 = weather.hourly.wind_direction_50m?.[weatherIndex] || 0;
      windGust10 = weather.hourly.wind_gusts_10m?.[weatherIndex] || 0;
    }

    // Calcul de la force du vent maximum pour évaluation des conditions
    const maxWindSpeed = Math.max(wind10, wind50, windGust10);

    const point: CombinedWeatherData = {
      time: timeStr,
      timestamp: pointTime,

      // === DONNÉES DE VENT (Atmosphériques prioritaires) ===
      windSpeed10m: wind10,
      windSpeed50m: wind50,
      windDirection10m: dir10,
      windDirection50m: dir50,
      windDirection: dir10, // Alias pour compatibilité
      windGust10m: windGust10,
      windGust50m: windGust10 * 1.15, // Estimation rafales à 50m

      // === DONNÉES DE VAGUES (Marines uniquement) ===
      waveHeight: marine.hourly.wave_height?.[index] || 0,
      waveDirection: marine.hourly.wave_direction?.[index] || 0,
      wavePeriod: marine.hourly.wave_period?.[index] || 0,
      windWaveHeight: marine.hourly.wind_wave_height?.[index] || 0,
      windWaveDirection: marine.hourly.wind_wave_direction?.[index] || 0,
      windWavePeriod: marine.hourly.wind_wave_period?.[index] || 0,
      swellWaveHeight: marine.hourly.swell_wave_height?.[index] || 0,
      swellWaveDirection: marine.hourly.swell_wave_direction?.[index] || 0,
      swellWavePeriod: marine.hourly.swell_wave_period?.[index] || 0,

      // === DONNÉES OCÉANIQUES (Marines uniquement) ===
      oceanCurrentVelocity: marine.hourly.ocean_current_velocity?.[index] || 0,
      oceanCurrentDirection: marine.hourly.ocean_current_direction?.[index] || 0,
      seaSurfaceTemperature: marine.hourly.sea_surface_temperature?.[index] || 26,
      seaLevelHeight: marine.hourly.sea_level_height_msl?.[index] || 0,

      // === DONNÉES ATMOSPHÉRIQUES (Weather APIs avec fallback) ===
      airTemperature: weather && weatherIndex >= 0 ? 
        weather.hourly.temperature_2m?.[weatherIndex] || 25 : 25,
      humidity: weather && weatherIndex >= 0 ? 
        weather.hourly.relative_humidity_2m?.[weatherIndex] || 70 : 70,
      pressure: weather && weatherIndex >= 0 ? 
        weather.hourly.surface_pressure?.[weatherIndex] || 1013 : 1013,
      visibility: weather && weatherIndex >= 0 ? 
        (weather.hourly.visibility?.[weatherIndex] ? weather.hourly.visibility[weatherIndex]! / 1000 : 10) : 10,

      // === ÉVALUATION DES CONDITIONS ===
      conditions: maxWindSpeed > 20 ? 'rough' : maxWindSpeed > 10 ? 'moderate' : 'calm'
    };

    data.push(point);
  }

  console.log(`📊 Transformation terminée: ${data.length} points de données (pas de 6h)`);
  console.log(`📈 Période: ${data[0]?.time} à ${data[data.length - 1]?.time}`);
  console.log(`⏰ Fréquence: ${data.length} points sur 5 jours = ${data.length / 5} points/jour`);
  
  return data.sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Convertit les données combinées au format legacy de l'application
 */
export function transformToLegacyFormat(combinedData: CombinedWeatherData[]) {
  const wind: WindData[] = [];
  const waves: WaveData[] = [];
  const currents: CurrentData[] = [];
  const waterLevel: WaterLevelData[] = [];
  const ensemble: EnsembleForecast[] = [];

  combinedData.forEach(point => {
    wind.push({
      timestamp: point.time,
      windSpeed10m: point.windSpeed10m,
      windGust10m: point.windGust10m,
      windSpeed50m: point.windSpeed50m,
      windGust50m: point.windGust50m,
      windDirection: point.windDirection,
      windDirection10m: point.windDirection10m,
      windDirection50m: point.windDirection50m,
      airTemperature: point.airTemperature,
      seaTemperature: point.seaSurfaceTemperature,
      humidity: point.humidity,
      pressure: point.pressure,
      visibility: point.visibility
    });

    waves.push({
      timestamp: point.time,
      significantHeight: point.waveHeight,
      maxHeight: point.waveHeight * 1.8,
      swellHeight: point.swellWaveHeight,
      windWaveHeight: point.windWaveHeight,
      waveDirection: point.waveDirection,
      wavePeriod: point.wavePeriod,
      windWaveDirection: point.windWaveDirection,
      windWavePeriod: point.windWavePeriod,
      swellDirection: point.swellWaveDirection,
      swellPeriod: point.swellWavePeriod
    });

    currents.push({
      timestamp: point.time,
      totalSpeed: point.oceanCurrentVelocity,
      residualComponent: point.oceanCurrentVelocity * 0.3,
      tidalComponent: point.oceanCurrentVelocity * 0.7,
      residualSpeed: point.oceanCurrentVelocity * 0.3, // Alias pour residualComponent
      tidalSpeed: point.oceanCurrentVelocity * 0.7, // Alias pour tidalComponent
      currentDirection: point.oceanCurrentDirection
    });

    waterLevel.push({
      timestamp: point.time,
      heightAboveLAT: point.seaLevelHeight + 1.5,
      waterLevel: point.seaLevelHeight,
      seaLevelMSL: point.seaLevelHeight
    });

    ensemble.push({
      timestamp: point.time,
      windSpeed50mMean: point.windSpeed50m,
      uncertainty5_95: [point.windSpeed50m * 0.8, point.windSpeed50m * 1.2],
      uncertainty25_75: [point.windSpeed50m * 0.9, point.windSpeed50m * 1.1],
      windDirectionMean: point.windDirection50m,
      windDirectionUncertainty: [-15, 15]
    });
  });

  return {
    wind,
    waves,
    currents,
    waterLevel,
    ensemble
  };
}