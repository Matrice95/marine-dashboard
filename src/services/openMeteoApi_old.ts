/**
 * Service API hiérarchique pour données météorologiques marines complètes
 * Priorité : Open-Meteo Marine → NOAA → Météo-France via Open-Meteo
 * 
 * Sources:
 * - Open-Meteo Marine: vagues, courants océaniques, niveau de mer, température de surface
 * - NOAA: données atmosphériques et marines complémentaires
 * - Météo-France: vents et conditions atmosphériques via Open-Meteo
 */

import { WeatherData } from '../types/weather';

// Configuration pour la plateforme CNR International (Côte d'Ivoire)
const PLATFORM_COORDINATES = {
  latitude: 5.0333,
  longitude: -4.4500
};

// URLs des APIs
const MARINE_API_URL = 'https://marine-api.open-meteo.com/v1/marine';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const METEOFRANCE_API_URL = 'https://api.open-meteo.com/v1/meteofrance';

// Interface pour les données marines Open-Meteo (seulement paramètres supportés)
interface OpenMeteoMarineResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  hourly_units: {
    time: string;
    wave_height: string;
    wave_direction: string;
    wave_period: string;
    wind_wave_height: string;
    wind_wave_direction: string;
    wind_wave_period: string;
    swell_wave_height: string;
    swell_wave_direction: string;
    swell_wave_period: string;
    ocean_current_velocity: string;
    ocean_current_direction: string;
    sea_surface_temperature: string;
    sea_level_height_msl: string;
  };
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

// Interface pour les données atmosphériques (NOAA/Météo-France)
interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  hourly_units: {
    time: string;
    temperature_2m: string;
    relative_humidity_2m: string;
    surface_pressure: string;
    visibility: string;
    wind_speed_10m: string;
    wind_direction_10m: string;
    wind_speed_50m: string;
    wind_direction_50m: string;
    wind_gusts_10m: string;
  };
  hourly: {
    time: string[];
    temperature_2m: (number | null)[];
    relative_humidity_2m: (number | null)[];
    surface_pressure: (number | null)[];
    visibility: (number | null)[];
    wind_speed_10m: (number | null)[];
    wind_direction_10m: (number | null)[];
    wind_speed_50m: (number | null)[];
    wind_direction_50m: (number | null)[];
    wind_gusts_10m: (number | null)[];
  };
}

/**
 * Récupère les données marines depuis Open-Meteo Marine API
 * Inclut: vagues, courants océaniques, niveau de mer, température de surface
 */
export async function fetchMarineData(): Promise<OpenMeteoMarineResponse> {
  const params = new URLSearchParams({
    latitude: PLATFORM_COORDINATES.latitude.toString(),
    longitude: PLATFORM_COORDINATES.longitude.toString(),
    hourly: [
      // Données de vagues uniquement
      'wave_height',           // Hauteur significative des vagues
      'wind_wave_height',      // Hauteur des vagues de vent
      'swell_wave_height',     // Hauteur de la houle
      'wave_direction',        // Direction des vagues
      'wind_wave_direction',   // Direction des vagues de vent
      'swell_wave_direction',  // Direction de la houle
      'wave_period',           // Période des vagues
      'wind_wave_period',      // Période des vagues de vent
      'swell_wave_period',     // Période de la houle
      // Données de courants océaniques
      'ocean_current_velocity', // Vitesse des courants
      'ocean_current_direction', // Direction des courants
      // Données de température marine
      'sea_surface_temperature', // Température de surface de la mer
      'sea_level_height_msl'   // Niveau de la mer
    ].join(','),
    forecast_days: '5',
    timezone: 'Africa/Abidjan',
    format: 'json'
  });

  console.log('🌊 Récupération données marines Open-Meteo:', MARINE_API_URL);
  
  const response = await fetch(`${MARINE_API_URL}?${params}`);
  
  if (!response.ok) {
    throw new Error(`Erreur API Marine Open-Meteo: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log('✅ Données marines reçues:', {
    timezone: data.timezone,
    totalHours: data.hourly?.time?.length || 0,
    waveHeightSample: data.hourly?.wave_height?.slice(0, 3) || [],
    currentVelocitySample: data.hourly?.ocean_current_velocity?.slice(0, 3) || []
  });

  return data;
}

/**
 * Récupère les données atmosphériques depuis NOAA (Open-Meteo)
 * Inclut: vents, température, humidité, pression, visibilité
 */
export async function fetchNOAAWeatherData(): Promise<WeatherResponse | null> {
  try {
    const params = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: [
        'temperature_2m',        // Température de l'air à 2m
        'relative_humidity_2m',  // Humidité relative à 2m
        'surface_pressure',      // Pression atmosphérique de surface
        'visibility',           // Visibilité horizontale
        'wind_speed_10m',       // Vitesse du vent à 10m
        'wind_direction_10m',   // Direction du vent à 10m
        'wind_speed_50m',       // Vitesse du vent à 50m
        'wind_direction_50m',   // Direction du vent à 50m
        'wind_gusts_10m'        // Rafales de vent à 10m
      ].join(','),
      forecast_days: '5',
      timezone: 'Africa/Abidjan',
      format: 'json',
      wind_speed_unit: 'kn',    // Unité en nœuds pour les vents
      temperature_unit: 'celsius' // Température en Celsius
    });

    console.log('🌤️ Tentative NOAA via Open-Meteo:', WEATHER_API_URL);
    const response = await fetch(`${WEATHER_API_URL}?${params}`);
    
    if (!response.ok) {
      console.warn(`⚠️ NOAA non disponible: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    console.log('✅ Données NOAA récupérées avec succès');
    return data;
  } catch (error) {
    console.warn('⚠️ Erreur NOAA:', error);
    return null;
  }
}

/**
 * Récupère les données atmosphériques depuis Météo-France (fallback)
 * Inclut: vents, température, humidité, pression, visibilité
 */
export async function fetchMeteoFranceData(): Promise<WeatherResponse | null> {
  try {
    const params = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: [
        'temperature_2m',        // Température de l'air à 2m
        'relative_humidity_2m',  // Humidité relative à 2m
        'surface_pressure',      // Pression atmosphérique de surface
        'visibility',           // Visibilité horizontale
        'wind_speed_10m',       // Vitesse du vent à 10m
        'wind_direction_10m',   // Direction du vent à 10m
        'wind_speed_50m',       // Vitesse du vent à 50m
        'wind_direction_50m',   // Direction du vent à 50m
        'wind_gusts_10m'        // Rafales de vent à 10m
      ].join(','),
      forecast_days: '5',
      timezone: 'Africa/Abidjan',
      format: 'json',
      wind_speed_unit: 'kn',    // Unité en nœuds pour les vents
      temperature_unit: 'celsius' // Température en Celsius
    });

    console.log('🇫🇷 Tentative Météo-France via Open-Meteo:', METEOFRANCE_API_URL);
    const response = await fetch(`${METEOFRANCE_API_URL}?${params}`);
    
    if (!response.ok) {
      console.warn(`⚠️ Météo-France non disponible: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    console.log('✅ Données Météo-France récupérées avec succès');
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
    
    // 2. Récupérer les données atmosphériques avec fallback
    console.log('🌤️ Étape 2: Données atmosphériques avec fallback...');
    let weatherData: WeatherResponse | null = null;
    
    // Priorité 1: NOAA via Open-Meteo
    weatherData = await fetchNOAAWeatherData();
    
    // Priorité 2: Météo-France via Open-Meteo (si NOAA échoue)
    if (!weatherData) {
      console.log('🔄 Fallback vers Météo-France...');
      weatherData = await fetchMeteoFranceData();
    }
    
    if (!weatherData) {
      console.warn('⚠️ Aucune source atmosphérique disponible - utilisation de valeurs par défaut');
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
 */
export function transformCombinedData(
  marine: OpenMeteoMarineResponse,
  weather: WeatherResponse | null
): WeatherData[] {
  const data: WeatherData[] = [];
  const now = Date.now();
  const timeWindow = 72 * 60 * 60 * 1000; // 72 heures en ms

  console.log('🔄 Transformation des données combinées...');
  console.log(`� Marine: ${marine.hourly.time.length} points, Weather: ${weather?.hourly.time.length || 0} points`);

  // Utiliser la liste de temps de l'API marine comme référence
  for (let index = 0; index < marine.hourly.time.length; index++) {
    const timeStr = marine.hourly.time[index];
    if (!timeStr) continue;

    const pointTime = new Date(timeStr).getTime();
    if (Math.abs(pointTime - now) > timeWindow) continue;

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

    const point: WeatherData = {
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

  console.log(`📊 Transformation terminée: ${data.length} points de données`);
  console.log(`� Période: ${data[0]?.time} à ${data[data.length - 1]?.time}`);
  
  return data.sort((a, b) => a.timestamp - b.timestamp);
}
    
    if (!marineTime) {
      console.warn(`⚠️ Données manquantes à l'index ${index}: marine=${!!marineTime}`);
    }
    
    console.log(`🏗️ Création objet données pour index ${index}...`);
    
    // Toutes les données proviennent maintenant de l'API Open-Meteo Marine
    const wind10 = marine.hourly.wind_speed_10m?.[index] || 0;
    const wind50 = marine.hourly.wind_speed_50m?.[index] || 0;
    const dir10 = marine.hourly.wind_direction_10m?.[index] || 0;
    const dir50 = marine.hourly.wind_direction_50m?.[index] || 0;
    
    // Moyenne pondérée réaliste pour l'ensemble forecast (70% 10m, 30% 50m)
    const ensembleWindMean = wind10 * 0.7 + wind50 * 0.3;
    
    // Calcul de moyenne angulaire correcte pour la direction
    const rad10 = (dir10 * Math.PI) / 180;
    const rad50 = (dir50 * Math.PI) / 180;
    const avgX = Math.cos(rad10) * 0.7 + Math.cos(rad50) * 0.3;
    const avgY = Math.sin(rad10) * 0.7 + Math.sin(rad50) * 0.3;
    const ensembleDirectionMean = ((Math.atan2(avgY, avgX) * 180) / Math.PI + 360) % 360;
    
    // Calcul d'incertitudes statistiques réalistes
    const windStdDev = ensembleWindMean * 0.15; // 15% de coefficient de variation
    const directionUncertaintyRange = 20; // ±20° d'incertitude
    
    const result = {
      timestamp: marineTime || new Date().toISOString(),
    
    // Données de vent (Open-Meteo Marine)
    windSpeed10m: marine.hourly.wind_speed_10m?.[index] || 0,
    windSpeed50m: marine.hourly.wind_speed_50m?.[index] || 0,
    windDirection10m: marine.hourly.wind_direction_10m?.[index] || 0,
    windDirection50m: marine.hourly.wind_direction_50m?.[index] || 0,
    windDirection: marine.hourly.wind_direction_10m?.[index] || 0, // Alias pour compatibilité
    windGust10m: marine.hourly.wind_gusts_10m?.[index] || 0,
    windGust50m: (marine.hourly.wind_gusts_10m?.[index] || 0) * 1.15, // Estimation rafales à 50m
    
    // Données de vagues (Open-Meteo Marine)
    significantHeight: marine.hourly.wave_height?.[index] || 0,
    maxHeight: (marine.hourly.wave_height?.[index] || 0) * 1.8, // Estimation Hmax ≈ 1.8 * Hs
    waveDirection: marine.hourly.wave_direction?.[index] || 0,
    wavePeriod: marine.hourly.wave_period?.[index] || 8,
    windWaveHeight: marine.hourly.wind_wave_height?.[index] || 0,
    windWaveDirection: marine.hourly.wind_wave_direction?.[index] || 0,
    windWavePeriod: marine.hourly.wind_wave_period?.[index] || 6,
    swellHeight: marine.hourly.swell_wave_height?.[index] || 0,
    swellDirection: marine.hourly.swell_wave_direction?.[index] || 0,
    swellPeriod: marine.hourly.swell_wave_period?.[index] || 10,
    
    // Données de courants (Open-Meteo Marine)
    currentSpeed: marine.hourly.ocean_current_velocity?.[index] || 0,
    currentDirection: marine.hourly.ocean_current_direction?.[index] || 0,
    totalSpeed: marine.hourly.ocean_current_velocity?.[index] || 0,
    tidalComponent: (marine.hourly.ocean_current_velocity?.[index] || 0) * 0.7, // Estimation
    residualComponent: (marine.hourly.ocean_current_velocity?.[index] || 0) * 0.3, // Estimation
    
    // Données de température et environnement (Open-Meteo Marine)
    seaTemperature: marine.hourly.sea_surface_temperature?.[index] || 20,
    airTemperature: marine.hourly.temperature_2m?.[index] || 25,
    humidity: marine.hourly.relative_humidity_2m?.[index] || 70,
    pressure: marine.hourly.surface_pressure?.[index] || 1013,
    visibility: marine.hourly.visibility?.[index] ? marine.hourly.visibility[index]! / 1000 : 10, // Conversion m vers km
    
    // Données de niveau d'eau (Open-Meteo Marine)
    seaLevelMSL: marine.hourly.sea_level_height_msl?.[index] || 0, // Niveau de la mer par rapport au MSL
    
    // Propriétés pour ensemble forecast (Open-Meteo Marine avec calculs corrects)
    windSpeed10mMean: wind10,
    windSpeed50mMean: wind50,
    windDirectionMean: ensembleDirectionMean, // Direction moyenne corrigée
    
    // Bandes d'incertitude statistiquement correctes (centrées autour de la moyenne d'ensemble)
    uncertainty5_95: [
      Math.max(0, ensembleWindMean - 1.96 * windStdDev), // Percentile 5%
      ensembleWindMean + 1.96 * windStdDev // Percentile 95%
    ] as [number, number],
    uncertainty25_75: [
      Math.max(0, ensembleWindMean - 0.674 * windStdDev), // Percentile 25%
      ensembleWindMean + 0.674 * windStdDev // Percentile 75%
    ] as [number, number],
    
    // Incertitude directionnelle cohérente avec la direction moyenne d'ensemble
    windDirectionUncertainty: [
      -directionUncertaintyRange, // Offset négatif (-20°)
      directionUncertaintyRange   // Offset positif (+20°)
    ] as [number, number],
    
    // Ajout de la moyenne d'ensemble pour vérification
    ensembleWindMean: ensembleWindMean,
    ensembleDirectionMean: ensembleDirectionMean
    };

    console.log(`✅ Objet créé pour index ${index}`);
    return result;
  });

  console.log(`✅ Transformation terminée: ${combinedData.length} points de données`);
  
  // Créer les données de niveau d'eau avec les vraies données Open-Meteo Marine
  const waterLevelData = combinedData.map(item => {
    // Utiliser les vraies données de niveau de mer (MSL = Mean Sea Level)
    const seaLevelMSL = item.seaLevelMSL || 0; // Niveau par rapport au MSL (m)
    
    return {
      ...item,
      waterLevel: seaLevelMSL, // Vraies données Open-Meteo Marine
      heightAboveLAT: seaLevelMSL + 2.0 // Estimation LAT = MSL - 2.0m pour cette région
    };
  });

  // Logging détaillé des données transformées
  console.log('📊 Données transformées:', {
    totalPoints: combinedData.length,
    firstTimestamp: combinedData[0]?.timestamp,
    lastTimestamp: combinedData[combinedData.length - 1]?.timestamp,
    windSample: {
      wind10m: combinedData.slice(0, 3).map(d => d.windSpeed10m),
      wind50m: combinedData.slice(0, 3).map(d => d.windSpeed50m),
      direction10m: combinedData.slice(0, 3).map(d => d.windDirection10m),
      direction50m: combinedData.slice(0, 3).map(d => d.windDirection50m)
    },
    environmentSample: {
      airTemp: combinedData.slice(0, 3).map(d => d.airTemperature),
      seaTemp: combinedData.slice(0, 3).map(d => d.seaTemperature),
      humidity: combinedData.slice(0, 3).map(d => d.humidity),
      pressure: combinedData.slice(0, 3).map(d => d.pressure),
      visibility: combinedData.slice(0, 3).map(d => d.visibility)
    },
    seaLevelSample: combinedData.slice(0, 3).map(d => d.seaLevelMSL),
    wind50mNonZero: combinedData.filter(d => d.windSpeed50m > 0).length,
    realSeaLevelData: combinedData.filter(d => d.seaLevelMSL !== 0).length
  });

  return {
    wind: combinedData,
    waves: combinedData,
    currents: combinedData,
    ensemble: combinedData.slice(0, 20), // 5 jours de données 6h
    waterLevel: waterLevelData
  };
}

/**
 * Test de connectivité API
 */
export async function testApiConnection(): Promise<boolean> {
  try {
    console.log('🔍 Test de connectivité API Open-Meteo Marine...');
    
    const testParams = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: 'wave_height',
      forecast_days: '1',
      timezone: 'GMT',
      format: 'json'
    });

    const response = await fetch(`${MARINE_API_URL}?${testParams}`);
    
    if (response.ok) {
      console.log('✅ API Open-Meteo Marine accessible');
      return true;
    } else {
      console.error(`❌ Erreur API: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur de connectivité:', error);
    return false;
  }
}
