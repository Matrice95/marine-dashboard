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
  // Paramètres de vent
  windSpeed10m: ThresholdConfig;
  windSpeed50m: ThresholdConfig;
  windGust10m: ThresholdConfig;
  windGust50m: ThresholdConfig;
  // Paramètres de vagues
  waveHeight: ThresholdConfig;
  waveHeightMax: ThresholdConfig;
  swellHeight: ThresholdConfig;
  windWaveHeight: ThresholdConfig;
  // Paramètres de courants
  currentSpeed: ThresholdConfig;
  currentResidual: ThresholdConfig;
  currentTidal: ThresholdConfig;
  // Autres paramètres
  seaLevel: ThresholdConfig;
  visibility: ThresholdConfig;
  fogRisk: ThresholdConfig;
  // Anciens paramètres pour compatibilité
  windSpeed: ThresholdConfig;
  windGust: ThresholdConfig;
}

const defaultSettings: SettingsData = {
  // Nouveaux paramètres de vent
  windSpeed10m: {
    low: 5, medium: 10, high: 15, critical: 20,
    unit: 'm/s',
    recommendations: {
      low: 'Vent faible - Conditions normales',
      medium: 'Vent modéré - Surveiller les conditions',
      high: 'Vent fort - Prudence renforcée',
      critical: 'Vent violent - Danger imminent'
    }
  },
  windSpeed50m: {
    low: 7, medium: 12, high: 18, critical: 25,
    unit: 'm/s',
    recommendations: {
      low: 'Vent faible en altitude - Conditions normales',
      medium: 'Vent modéré en altitude - Surveiller',
      high: 'Vent fort en altitude - Prudence',
      critical: 'Vent violent en altitude - Danger'
    }
  },
  windGust10m: {
    low: 8, medium: 15, high: 22, critical: 30,
    unit: 'm/s',
    recommendations: {
      low: 'Rafales faibles - Pas de restriction',
      medium: 'Rafales modérées - Prudence sur les ponts',
      high: 'Rafales fortes - Éviter les zones exposées',
      critical: 'Rafales violentes - Confinement obligatoire'
    }
  },
  windGust50m: {
    low: 10, medium: 18, high: 25, critical: 35,
    unit: 'm/s',
    recommendations: {
      low: 'Rafales faibles en altitude - Normal',
      medium: 'Rafales modérées en altitude - Attention',
      high: 'Rafales fortes en altitude - Prudence',
      critical: 'Rafales violentes en altitude - Danger'
    }
  },
  // Paramètres de vagues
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
  waveHeightMax: {
    low: 1.5, medium: 3, high: 4.5, critical: 6,
    unit: 'm',
    recommendations: {
      low: 'Vagues maximales faibles - Normal',
      medium: 'Vagues maximales modérées - Attention',
      high: 'Vagues maximales importantes - Prudence',
      critical: 'Vagues maximales dangereuses - Danger'
    }
  },
  swellHeight: {
    low: 0.5, medium: 1.5, high: 2.5, critical: 3.5,
    unit: 'm',
    recommendations: {
      low: 'Houle faible - Conditions calmes',
      medium: 'Houle modérée - Navigation normale',
      high: 'Houle forte - Prudence accrue',
      critical: 'Houle très forte - Conditions difficiles'
    }
  },
  windWaveHeight: {
    low: 0.5, medium: 1, high: 2, critical: 3,
    unit: 'm',
    recommendations: {
      low: 'Vagues de vent faibles - Normal',
      medium: 'Vagues de vent modérées - Attention',
      high: 'Vagues de vent fortes - Prudence',
      critical: 'Vagues de vent dangereuses - Danger'
    }
  },
  // Paramètres de courants
  currentSpeed: {
    low: 0.5, medium: 1, high: 1.5, critical: 2,
    unit: 'm/s',
    recommendations: {
      low: 'Courants faibles - Navigation normale',
      medium: 'Courants modérés - Adapter la trajectoire',
      high: 'Courants forts - Prudence extrême',
      critical: 'Courants dangereux - Éviter les manœuvres'
    }
  },
  currentResidual: {
    low: 0.3, medium: 0.6, high: 1, critical: 1.5,
    unit: 'm/s',
    recommendations: {
      low: 'Composante résiduelle faible - Normal',
      medium: 'Composante résiduelle modérée - Attention',
      high: 'Composante résiduelle forte - Prudence',
      critical: 'Composante résiduelle dangereuse - Danger'
    }
  },
  currentTidal: {
    low: 0.3, medium: 0.6, high: 1, critical: 1.5,
    unit: 'm/s',
    recommendations: {
      low: 'Marée faible - Conditions normales',
      medium: 'Marée modérée - Surveiller les horaires',
      high: 'Marée forte - Planifier les mouvements',
      critical: 'Marée extrême - Éviter les manœuvres'
    }
  },
  // Autres paramètres
  seaLevel: {
    low: 0.3, medium: 0.5, high: 0.8, critical: 1.2,
    unit: 'm',
    recommendations: {
      low: 'Niveau de mer normal - Pas de restriction',
      medium: 'Niveau de mer élevé - Surveillance',
      high: 'Niveau de mer haut - Prudence côtière',
      critical: 'Niveau de mer critique - Risque d\'inondation'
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
  fogRisk: {
    low: 0, medium: 0, high: 1, critical: 1,
    unit: '',
    recommendations: {
      low: 'Pas de risque de brouillard - Visibilité claire',
      medium: 'Risque faible de brouillard - Surveiller',
      high: 'Risque élevé de brouillard - Prudence',
      critical: 'Brouillard présent - Navigation limitée'
    }
  },
  // Anciens paramètres pour compatibilité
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
    
    // Pour la visibilité, la logique est inversée (plus bas = plus critique)
    if (parameter === 'visibility') {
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