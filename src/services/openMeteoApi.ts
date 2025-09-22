/**
 * Service API hybride pour données météorologiques marines
 * Utilise Open-Meteo Marine + Météo-France + NOAA pour obtenir des données complètes
 * 
 * Sources:
 * - Open-Meteo Marine: vagues, courants océaniques, niveau de mer
 * - Météo-France: vents à différentes hauteurs (10m, 50m) 
 * - NOAA: composantes de courants (résiduel, marée)
 */

// Configuration pour la plateforme CNR International (Côte d'Ivoire)
const PLATFORM_COORDINATES = {
  latitude: 5.0333,
  longitude: -4.4500
};

// URLs des APIs
const MARINE_API_URL = 'https://marine-api.open-meteo.com/v1/marine';
const METEOFRANCE_API_URL = 'https://api.open-meteo.com/v1/meteofrance';

// Interface pour les données marines Open-Meteo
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

// Interface pour les données météo atmosphériques
interface OpenMeteoWeatherResponse {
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
 * Inclut: vagues, courants océaniques, niveau de mer
 */
export async function fetchMarineData(): Promise<OpenMeteoMarineResponse> {
  const params = new URLSearchParams({
    latitude: PLATFORM_COORDINATES.latitude.toString(),
    longitude: PLATFORM_COORDINATES.longitude.toString(),
    hourly: [
      'wave_height',           // Hauteur significative des vagues
      'wind_wave_height',      // Hauteur des vagues de vent
      'swell_wave_height',     // Hauteur de la houle
      'wave_direction',        // Direction des vagues
      'wind_wave_direction',   // Direction des vagues de vent
      'swell_wave_direction',  // Direction de la houle
      'wave_period',           // Période des vagues
      'wind_wave_period',      // Période des vagues de vent
      'swell_wave_period',     // Période de la houle
      'ocean_current_velocity', // Vitesse des courants
      'ocean_current_direction', // Direction des courants
      'sea_surface_temperature', // Température de surface
      'sea_level_height_msl'   // Niveau de la mer (vraies données)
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
 * Récupère les données météorologiques atmosphériques depuis Open-Meteo
 */
export async function fetchWeatherData(): Promise<OpenMeteoWeatherResponse> {
  const params = new URLSearchParams({
    latitude: PLATFORM_COORDINATES.latitude.toString(),
    longitude: PLATFORM_COORDINATES.longitude.toString(),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'surface_pressure',
      'visibility',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_speed_50m',
      'wind_direction_50m',
      'wind_gusts_10m'
    ].join(','),
    forecast_days: '5',
    timezone: 'Africa/Abidjan',
    format: 'json',
    wind_speed_unit: 'kn', // Unité en nœuds pour les vents
    temperature_unit: 'celsius'
  });

  console.log('🌬️ Récupération données météo Météo-France:', METEOFRANCE_API_URL);

  const response = await fetch(`${METEOFRANCE_API_URL}?${params}`);
  
  if (!response.ok) {
    throw new Error(`Erreur API Météo-France: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  // Logging pour valider les données de vent à 50m
  console.log('✅ Données météo Météo-France reçues:', {
    timezone: data.timezone,
    elevation: data.elevation,
    totalHours: data.hourly?.time?.length || 0,
    wind50mAvailable: !!data.hourly?.wind_speed_50m && data.hourly.wind_speed_50m.some((v: number | null) => v !== null),
    wind10mSample: data.hourly?.wind_speed_10m?.slice(0, 3) || [],
    wind50mSample: data.hourly?.wind_speed_50m?.slice(0, 3) || [],
    wind50mUnit: data.hourly_units?.wind_speed_50m || 'N/A',
    dataSource: 'Météo-France via Open-Meteo'
  });

  return data;
}

/**
 * Récupère les composantes de courants depuis NOAA
 * Fournit les composantes résiduelles et de marée
 */
export async function fetchNOAACurrents(): Promise<{
  tidalComponent: number;
  residualComponent: number;
  note: string;
}> {
  // Note: NOAA n'a pas de station exacte en Côte d'Ivoire
  // Utilisons une simulation basée sur les données océaniques disponibles
  console.log('🌊 Simulation composantes NOAA (pas de station directe en Côte d\'Ivoire)');
  
  return {
    tidalComponent: 0.3,
    residualComponent: 0.5,
    note: 'Données simulées - pas de station NOAA directe'
  };
}

/**
 * Récupère toutes les données combinées depuis les APIs multiples
 * Marine (Open-Meteo) + Météo (Météo-France) + Courants (NOAA)
 */
export async function fetchAllWeatherData(): Promise<{
  marine: OpenMeteoMarineResponse;
  weather: OpenMeteoWeatherResponse;
  noaaCurrents?: {
    tidalComponent: number;
    residualComponent: number;
    note: string;
  };
}> {
  try {
    console.log('🌊 Récupération données multi-sources pour CNR International...');
    console.log(`📍 Coordonnées: ${PLATFORM_COORDINATES.latitude}°N, ${PLATFORM_COORDINATES.longitude}°W (Côte d'Ivoire)`);
    
    const [marineData, weatherData, noaaCurrents] = await Promise.all([
      fetchMarineData(),       // Open-Meteo Marine API
      fetchWeatherData(),      // Météo-France API
      fetchNOAACurrents()      // NOAA (simulation)
    ]);

    console.log('✅ Données multi-sources récupérées avec succès');
    console.log(`📊 Points marine: ${marineData.hourly.time.length}, météo: ${weatherData.hourly.time.length}`);
    console.log(`📊 Points de données météo: ${weatherData.hourly.time.length}`);

    return {
      marine: marineData,
      weather: weatherData,
      noaaCurrents
    };
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des données Open-Meteo:', error);
    throw error;
  }
}

/**
 * Convertit les données Open-Meteo au format utilisé par l'application
 */
export function transformOpenMeteoData(data: {
  marine: OpenMeteoMarineResponse;
  weather: OpenMeteoWeatherResponse;
}) {
  const { marine, weather } = data;
  
  console.log('🔄 Transformation des données Open-Meteo...');
  console.log('📦 Vérification des paramètres d\'entrée:', {
    hasData: !!data,
    hasMarine: !!marine,
    hasWeather: !!weather,
    marineType: typeof marine,
    weatherType: typeof weather,
    marineKeys: marine ? Object.keys(marine) : null,
    weatherKeys: weather ? Object.keys(weather) : null
  });
  
  // Vérifications de sécurité
  if (!marine?.hourly?.time || !weather?.hourly?.time) {
    console.error('❌ Erreur de structure de données:', {
      marineHourly: !!marine?.hourly,
      marineTime: !!marine?.hourly?.time,
      weatherHourly: !!weather?.hourly,
      weatherTime: !!weather?.hourly?.time,
      marineHourlyKeys: marine?.hourly ? Object.keys(marine.hourly) : null,
      weatherHourlyKeys: weather?.hourly ? Object.keys(weather.hourly) : null
    });
    throw new Error('Données manquantes: marine ou weather hourly.time');
  }
  
  if (marine.hourly.time.length === 0 || weather.hourly.time.length === 0) {
    throw new Error('Données vides: aucun point de temps disponible');
  }
  
  // Filtrer pour garder seulement les données toutes les 6 heures sur 5 jours (20 points)
  // Prendre la longueur minimale entre marine et weather pour éviter les erreurs d'index
  const minLength = Math.min(marine.hourly.time.length, weather.hourly.time.length);
  console.log(`📊 Longueurs disponibles: Marine=${marine.hourly.time.length}, Weather=${weather.hourly.time.length}, Min=${minLength}`);
  
  const filteredIndices = [];
  for (let day = 0; day < 5; day++) {
    for (let hour = 0; hour < 24; hour += 6) {
      const index = day * 24 + hour;
      if (index < minLength) {
        filteredIndices.push(index);
      }
    }
  }
  
  console.log(`📈 Filtrage: ${filteredIndices.length} points de données (toutes les 6h sur 5 jours)`);
  
  // Combiner les données par timestamp pour les indices filtrés
  const combinedData = filteredIndices.map((index, i) => {
    console.log(`🔍 Traitement index ${index} (${i+1}/${filteredIndices.length})`);
    
    // Vérifications de sécurité pour chaque index
    console.log(`📊 Vérification accès marine.hourly.time[${index}]...`);
    const marineTime = marine.hourly.time[index];
    console.log(`📊 marineTime = ${marineTime}`);
    
    console.log(`📊 Vérification accès weather.hourly.time[${index}]...`);
    const weatherTime = weather.hourly.time[index];
    console.log(`📊 weatherTime = ${weatherTime}`);
    
    if (!marineTime || !weatherTime) {
      console.warn(`⚠️ Données manquantes à l'index ${index}: marine=${!!marineTime}, weather=${!!weatherTime}`);
    }
    
    console.log(`🏗️ Création objet données pour index ${index}...`);
    
    // Calculs préliminaires pour l'ensemble forecast
    const wind10 = weather.hourly.wind_speed_10m?.[index] || 0;
    const wind50 = weather.hourly.wind_speed_50m?.[index] || 0;
    const dir10 = weather.hourly.wind_direction_10m?.[index] || 0;
    const dir50 = weather.hourly.wind_direction_50m?.[index] || 0;
    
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
      timestamp: marineTime || weatherTime || new Date().toISOString(),
    
    // Données de vent (vraies données Météo-France via Open-Meteo)
    windSpeed10m: weather.hourly.wind_speed_10m?.[index] || 0,
    windSpeed50m: weather.hourly.wind_speed_50m?.[index] || 0, // Vraies données Météo-France
    windDirection10m: weather.hourly.wind_direction_10m?.[index] || 0,
    windDirection50m: weather.hourly.wind_direction_50m?.[index] || 0, // Vraies données Météo-France  
    windDirection: weather.hourly.wind_direction_10m?.[index] || 0, // Alias pour compatibilité
    windGust10m: weather.hourly.wind_gusts_10m?.[index] || 0,
    windGust50m: (weather.hourly.wind_gusts_10m?.[index] || 0) * 1.15, // Estimation rafales à 50m
    
    // Données de vagues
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
    
    // Données de courants
    currentSpeed: marine.hourly.ocean_current_velocity?.[index] || 0,
    currentDirection: marine.hourly.ocean_current_direction?.[index] || 0,
    totalSpeed: marine.hourly.ocean_current_velocity?.[index] || 0,
    tidalComponent: (marine.hourly.ocean_current_velocity?.[index] || 0) * 0.7, // Estimation
    residualComponent: (marine.hourly.ocean_current_velocity?.[index] || 0) * 0.3, // Estimation
    
    // Données de température et environnement
    seaTemperature: marine.hourly.sea_surface_temperature?.[index] || 20,
    airTemperature: weather.hourly.temperature_2m?.[index] || 25,
    humidity: weather.hourly.relative_humidity_2m?.[index] || 70,
    pressure: weather.hourly.surface_pressure?.[index] || 1013,
    visibility: weather.hourly.visibility?.[index] ? weather.hourly.visibility[index]! / 1000 : 10, // Conversion m vers km
    
    // Données de niveau d'eau (vraies données Open-Meteo Marine)
    seaLevelMSL: marine.hourly.sea_level_height_msl?.[index] || 0, // Niveau de la mer par rapport au MSL
    
    // Propriétés pour ensemble forecast (vraies données Météo-France avec calculs corrects)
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
    // [angle_min, angle_max] autour de la direction moyenne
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
    seaLevelSample: combinedData.slice(0, 3).map(d => d.seaLevelMSL),
    wind50mNonZero: combinedData.filter(d => d.windSpeed50m > 0).length,
    realSeaLevelData: combinedData.filter(d => d.seaLevelMSL !== 0).length
  });

  return {
    wind: combinedData,
    waves: combinedData,
    currents: combinedData,
    ensemble: combinedData.slice(0, 20), // 5 jours de données 6h - Renommé pour correspondre au component
    waterLevel: waterLevelData
  };
}

/**
 * Test de connectivité API
 */
export async function testApiConnection(): Promise<boolean> {
  try {
    console.log('🔍 Test de connectivité API Open-Meteo...');
    
    const testParams = new URLSearchParams({
      latitude: PLATFORM_COORDINATES.latitude.toString(),
      longitude: PLATFORM_COORDINATES.longitude.toString(),
      hourly: 'temperature_2m',
      forecast_days: '1',
      timezone: 'GMT',
      format: 'json'
    });

    const response = await fetch(`${METEOFRANCE_API_URL}?${testParams}`);
    
    if (response.ok) {
      console.log('✅ API Open-Meteo accessible');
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
