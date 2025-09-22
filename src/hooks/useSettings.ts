'use client';

import { useState, useEffect } from 'react';

export interface ThresholdConfig {
  low: number;
  medium: number;
  high: number;
  critical: number;
  unit: string;
  recommendations: {
    low: string;
    medium: string;
    high: string;
    critical: string;
  };
}

export interface SettingsData {
  windSpeed: ThresholdConfig;
  windGust: ThresholdConfig;
  waveHeight: ThresholdConfig;
  visibility: ThresholdConfig;
  currentSpeed: ThresholdConfig;
  seaTemperature: ThresholdConfig;
  airTemperature: ThresholdConfig;
  humidity: ThresholdConfig;
  pressure: ThresholdConfig;
}

const defaultSettings: SettingsData = {
  windSpeed: {
    low: 10, medium: 20, high: 30, critical: 40,
    unit: 'kt',
    recommendations: {
      low: 'Conditions normales - Navigation sécurisée',
      medium: 'Attention - Surveiller les conditions',
      high: 'Vigilance renforcée - Limiter les activités extérieures',
      critical: 'DANGER - Évacuation recommandée'
    }
  },
  windGust: {
    low: 15, medium: 25, high: 35, critical: 45,
    unit: 'kt',
    recommendations: {
      low: 'Rafales modérées - Pas de restriction',
      medium: 'Rafales notables - Prudence sur les ponts',
      high: 'Rafales dangereuses - Éviter les zones exposées',
      critical: 'Rafales extrêmes - Confinement obligatoire'
    }
  },
  waveHeight: {
    low: 1, medium: 2, high: 3, critical: 4,
    unit: 'm',
    recommendations: {
      low: 'Mer calme - Toutes activités autorisées',
      medium: 'Mer agitée - Prudence lors des transferts',
      high: 'Mer forte - Suspendre les opérations sensibles',
      critical: 'Mer très forte - Arrêt de toutes activités'
    }
  },
  visibility: {
    low: 10, medium: 5, high: 2, critical: 1,
    unit: 'km',
    recommendations: {
      low: 'Visibilité excellente - Pas de restriction',
      medium: 'Visibilité réduite - Renforcer la veille',
      high: 'Visibilité faible - Navigation assistée uniquement',
      critical: 'Visibilité nulle - Arrêt de la navigation'
    }
  },
  currentSpeed: {
    low: 1, medium: 2, high: 3, critical: 4,
    unit: 'kt',
    recommendations: {
      low: 'Courants faibles - Navigation normale',
      medium: 'Courants modérés - Adapter la trajectoire',
      high: 'Courants forts - Prudence extrême',
      critical: 'Courants dangereux - Éviter les manœuvres'
    }
  },
  seaTemperature: {
    low: 15, medium: 10, high: 5, critical: 0,
    unit: '°C',
    recommendations: {
      low: 'Température normale - Pas de précaution spéciale',
      medium: 'Eau froide - Équipements de protection',
      high: 'Eau très froide - Limitation du temps d\'exposition',
      critical: 'Eau glaciale - Interdiction de mise à l\'eau'
    }
  },
  airTemperature: {
    low: 35, medium: 40, high: 45, critical: 50,
    unit: '°C',
    recommendations: {
      low: 'Température acceptable - Surveillance hydratation',
      medium: 'Forte chaleur - Pauses fréquentes',
      high: 'Chaleur excessive - Travail par rotation',
      critical: 'Canicule - Arrêt des travaux extérieurs'
    }
  },
  humidity: {
    low: 30, medium: 70, high: 85, critical: 95,
    unit: '%',
    recommendations: {
      low: 'Air sec - Risque de déshydratation',
      medium: 'Humidité normale - Confort acceptable',
      high: 'Forte humidité - Inconfort, réduire l\'effort',
      critical: 'Humidité extrême - Risque de coup de chaleur'
    }
  },
  pressure: {
    low: 1000, medium: 980, high: 960, critical: 940,
    unit: 'hPa',
    recommendations: {
      low: 'Pression stable - Conditions météo favorables',
      medium: 'Baisse de pression - Surveiller l\'évolution',
      high: 'Forte baisse - Tempête probable',
      critical: 'Effondrement - Cyclone imminent'
    }
  }
};

export const useSettings = () => {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Charger les réglages depuis localStorage au démarrage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedSettings = localStorage.getItem('marineWatch-settings');
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettings({ ...defaultSettings, ...parsed });
        }
      } catch (error) {
        console.error('Erreur lors du chargement des réglages:', error);
        setSettings(defaultSettings);
      } finally {
        setIsLoaded(true);
      }
    }
  }, []);

  // Sauvegarder les réglages dans localStorage
  const saveSettings = (newSettings: SettingsData) => {
    setSettings(newSettings);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('marineWatch-settings', JSON.stringify(newSettings));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des réglages:', error);
      }
    }
  };

  // Réinitialiser aux valeurs par défaut
  const resetSettings = () => {
    setSettings(defaultSettings);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('marineWatch-settings');
      } catch (error) {
        console.error('Erreur lors de la réinitialisation des réglages:', error);
      }
    }
  };

  // Déterminer le niveau d'alerte pour une valeur donnée
  const getAlertLevel = (parameter: keyof SettingsData, value: number): 'none' | 'low' | 'medium' | 'high' | 'critical' => {
    const thresholds = settings[parameter];
    
    // Pour la visibilité et la température de la mer, la logique est inversée (plus bas = plus critique)
    if (parameter === 'visibility' || parameter === 'seaTemperature') {
      if (value <= thresholds.critical) return 'critical';
      if (value <= thresholds.high) return 'high';
      if (value <= thresholds.medium) return 'medium';
      if (value <= thresholds.low) return 'low';
      return 'none';
    }
    
    // Pour les autres paramètres (plus haut = plus critique)
    if (value >= thresholds.critical) return 'critical';
    if (value >= thresholds.high) return 'high';
    if (value >= thresholds.medium) return 'medium';
    if (value >= thresholds.low) return 'low';
    return 'none';
  };

  // Obtenir la recommandation pour un niveau d'alerte
  const getRecommendation = (parameter: keyof SettingsData, level: 'none' | 'low' | 'medium' | 'high' | 'critical'): string => {
    if (level === 'none') return 'Conditions normales';
    return settings[parameter].recommendations[level];
  };

  // Analyser toutes les conditions actuelles et retourner le niveau d'alerte global
  const getGlobalAlertLevel = (weatherData: Record<string, unknown> | null): 'none' | 'low' | 'medium' | 'high' | 'critical' => {
    if (!weatherData || !isLoaded) return 'none';

    const levels: ('none' | 'low' | 'medium' | 'high' | 'critical')[] = [];

    try {
      // Analyser les données actuelles
      const latest = {
        wind: Array.isArray(weatherData.wind) ? weatherData.wind[weatherData.wind.length - 1] : null,
        waves: Array.isArray(weatherData.waves) ? weatherData.waves[weatherData.waves.length - 1] : null,
        currents: Array.isArray(weatherData.currents) ? weatherData.currents[weatherData.currents.length - 1] : null
      };

      if (latest.wind) {
        levels.push(getAlertLevel('windSpeed', (latest.wind as Record<string, unknown>).windSpeed10m as number));
        levels.push(getAlertLevel('windGust', (latest.wind as Record<string, unknown>).windGust10m as number));
      }

      if (latest.waves) {
        levels.push(getAlertLevel('waveHeight', (latest.waves as Record<string, unknown>).significantHeight as number));
      }

      if (latest.currents) {
        levels.push(getAlertLevel('currentSpeed', ((latest.currents as Record<string, unknown>).totalSpeed as number) * 1.943844)); // conversion m/s to kt
      }

      // Utiliser les vraies données Open-Meteo Marine pour les autres paramètres
      if (latest.wind) {
        const windData = latest.wind as Record<string, unknown>;
        levels.push(getAlertLevel('visibility', windData.visibility as number));
        levels.push(getAlertLevel('seaTemperature', windData.seaTemperature as number));
        levels.push(getAlertLevel('airTemperature', windData.airTemperature as number));
        levels.push(getAlertLevel('humidity', windData.humidity as number));
        levels.push(getAlertLevel('pressure', windData.pressure as number));
      }

      // Retourner le niveau le plus élevé
      if (levels.includes('critical')) return 'critical';
      if (levels.includes('high')) return 'high';
      if (levels.includes('medium')) return 'medium';
      if (levels.includes('low')) return 'low';
      return 'none';
    } catch (error) {
      console.error('Erreur lors de l\'analyse des alertes:', error);
      return 'none';
    }
  };

  return {
    settings,
    saveSettings,
    resetSettings,
    getAlertLevel,
    getRecommendation,
    getGlobalAlertLevel,
    isLoaded
  };
};