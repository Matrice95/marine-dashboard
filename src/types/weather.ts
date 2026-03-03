// Types pour les données météorologiques marines

// Types pour les erreurs API
export interface ApiError {
  message: string;
  status?: number;
  timestamp: Date;
}

// État des données météorologiques
export interface WeatherDataState {
  data: MarineWeatherData | null;
  loading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

export interface WindData {
  timestamp: string;
  windSpeed10m: number; // vitesse vent moyen à 10m (m/s)
  windGust10m: number; // rafales à 10m (m/s)
  windSpeed50m: number; // vitesse vent moyen à 50m (m/s)
  windGust50m: number; // rafales à 50m (m/s, estimé)
  windDirection: number; // direction du vent en degrés
  windDirection10m: number; // direction du vent à 10m en degrés
  windDirection50m: number; // direction du vent à 50m en degrés
  // Données environnementales d'Open-Meteo
  airTemperature: number; // température de l'air (°C)
  seaTemperature: number; // température de la mer (°C)
  humidity: number; // humidité relative (%)
  pressure: number; // pression atmosphérique (hPa)
  visibility: number; // visibilité (km)
  seaLevel?: number; // niveau de la mer (m)
}

export interface WaveData {
  timestamp: string;
  significantHeight: number; // hauteur significative Hs (m) - API directe
  maxHeight: number; // hauteur maximale estimée (m) - Hmax ≈ 1.86 × Hs (Rayleigh)
  swellHeight: number; // hauteur de houle (m) - API directe
  windWaveHeight: number; // hauteur vagues de vent (m) - API directe
  waveDirection: number; // direction des vagues en degrés
  wavePeriod: number; // période des vagues (Tz) en secondes
  // Nouvelles données détaillées des vagues
  windWaveDirection: number; // direction des vagues de vent
  windWavePeriod: number; // période des vagues de vent
  swellDirection: number; // direction de la houle
  swellPeriod: number; // période de la houle
}

export interface CurrentData {
  timestamp: string;
  totalSpeed: number; // vitesse totale du courant (m/s) - API directe, converti de km/h
  residualSpeed: number; // composante résiduelle estimée (m/s) - ~30% du total
  tidalSpeed: number; // composante de marée estimée (m/s) - ~70% du total
  residualComponent: number; // alias résiduelle (m/s)
  tidalComponent: number; // alias marée (m/s)
  currentDirection: number; // direction du courant en degrés - API directe
}

export interface WaterLevelData {
  timestamp: string;
  heightAboveLAT: number; // hauteur au-dessus du LAT (m)
  waterLevel: number; // niveau d'eau (m)
  seaLevelMSL: number; // niveau de la mer par rapport au MSL (m)
}

export interface EnsembleForecast {
  timestamp: string;
  windSpeed50mMean: number; // moyenne d'ensemble à 50m (m/s) - extrapolé depuis 10m, converti en kt à l'affichage
  uncertainty5_95: [number, number]; // bande d'incertitude 5%-95% (m/s) - réels si ensemble API disponible
  uncertainty25_75: [number, number]; // bande d'incertitude 25%-75% (m/s) - réels si ensemble API disponible
  windDirectionMean: number; // direction probable (°) - moyenne circulaire des 31 membres
  windDirectionUncertainty: [number, number]; // secteur de probabilité 5%-95% en offsets (°)
}

export interface MarineWeatherData {
  wind: WindData[];
  waves: WaveData[];
  currents: CurrentData[];
  waterLevel: WaterLevelData[];
  ensemble: EnsembleForecast[];
}

export interface ChartTimeRange {
  start: Date;
  end: Date;
}