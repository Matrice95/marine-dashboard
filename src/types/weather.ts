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
  windSpeed10m: number; // vitesse vent moyen à 10m (kt)
  windGust10m: number; // rafales à 10m (kt)
  windSpeed50m: number; // vitesse vent moyen à 50m (kt)
  windGust50m: number; // rafales à 50m (kt)
  windDirection: number; // direction du vent en degrés
  windDirection10m: number; // direction du vent à 10m en degrés
  windDirection50m: number; // direction du vent à 50m en degrés
  // Nouvelles données environnementales d'Open-Meteo Marine
  airTemperature: number; // température de l'air (°C)
  seaTemperature: number; // température de la mer (°C)
  humidity: number; // humidité relative (%)
  pressure: number; // pression atmosphérique (hPa)
  visibility: number; // visibilité (km)
  seaLevel?: number; // niveau de la mer (m)
}

export interface WaveData {
  timestamp: string;
  significantHeight: number; // hauteur significative (m)
  maxHeight: number; // hauteur maximale (m)
  swellHeight: number; // composante de déferlement (m)
  windWaveHeight: number; // houle de vent (m)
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
  totalSpeed: number; // vitesse totale du courant (m/s)
  residualSpeed: number; // composante résiduelle (m/s) - alias pour residualComponent
  tidalSpeed: number; // composante de marée (m/s) - alias pour tidalComponent
  residualComponent: number; // composante résiduelle (m/s)
  tidalComponent: number; // composante de marée (m/s)
  currentDirection: number; // direction du courant en degrés
}

export interface WaterLevelData {
  timestamp: string;
  heightAboveLAT: number; // hauteur au-dessus du LAT (m)
  waterLevel: number; // niveau d'eau (m)
  seaLevelMSL: number; // niveau de la mer par rapport au MSL (m)
}

export interface EnsembleForecast {
  timestamp: string;
  windSpeed50mMean: number; // moyenne d'ensemble à 50m (kt)
  uncertainty5_95: [number, number]; // bande d'incertitude 5%-95%
  uncertainty25_75: [number, number]; // bande d'incertitude 25%-75%
  windDirectionMean: number; // direction probable
  windDirectionUncertainty: [number, number]; // secteur de probabilité 5%-95%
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