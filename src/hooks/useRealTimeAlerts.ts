'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCurrentWeatherData } from './useWeatherData';
import { useSettings } from './useSettings';
import { useTranslation } from '@/contexts/TranslationContext';

export interface AlertInfo {
  level: 'none' | 'low' | 'medium' | 'high' | 'critical';
  parameter: string;
  value: number;
  unit: string;
  recommendation: string;
  timestamp: string;
}

export interface RealTimeAlerts {
  globalLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
  activeAlerts: AlertInfo[];
  notificationCount: number;
  shouldBlink: boolean;
  lastUpdate: Date | null;
}

/**
 * Hook pour gérer les alertes temps réel basées sur les données actuelles
 * et les seuils définis dans les paramètres
 */
export const useRealTimeAlerts = (): RealTimeAlerts => {
  const { currentData, loading, error } = useCurrentWeatherData();
  const { t } = useTranslation();
  const { getAlertLevel, getRecommendation, isLoaded } = useSettings(t);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Calculer les alertes basées sur les données temps réel
  const alerts = useMemo(() => {
    if (!currentData || !isLoaded || loading || error) {
      return {
        globalLevel: 'none' as const,
        activeAlerts: [],
        notificationCount: 0,
        shouldBlink: false
      };
    }

    const activeAlerts: AlertInfo[] = [];
    const wind = currentData.wind[0];
    const waves = currentData.waves[0];
    const currents = currentData.currents[0];

    if (!wind || !waves || !currents) {
      return {
        globalLevel: 'none' as const,
        activeAlerts: [],
        notificationCount: 0,
        shouldBlink: false
      };
    }

    // Analyser chaque paramètre critique selon les nouvelles spécifications
    const parameters = [
      // Paramètres de vent
      {
        key: 'windSpeed10m' as const,
        value: wind.windSpeed10m,
        unit: 'm/s',
        label: 'Vent moyen à 10 m'
      },
      {
        key: 'windSpeed50m' as const,
        value: wind.windSpeed50m,
        unit: 'm/s',
        label: 'Vent moyen à 50 m'
      },
      {
        key: 'windGust10m' as const,
        value: wind.windGust10m,
        unit: 'm/s',
        label: 'Rafales à 10 m'
      },
      {
        key: 'windGust50m' as const,
        value: wind.windGust50m,
        unit: 'm/s',
        label: 'Rafales à 50 m'
      },
      // Paramètres de vagues
      {
        key: 'waveHeight' as const,
        value: waves.significantHeight,
        unit: 'm',
        label: 'Hauteur significative des vagues'
      },
      {
        key: 'waveHeightMax' as const,
        value: waves.maxHeight,
        unit: 'm',
        label: 'Hauteur maximale estimée des vagues'
      },
      {
        key: 'swellHeight' as const,
        value: waves.swellHeight,
        unit: 'm',
        label: 'Hauteur de houle (swell Hs)'
      },
      {
        key: 'windWaveHeight' as const,
        value: waves.windWaveHeight,
        unit: 'm',
        label: 'Hauteur des vagues de vent (Wind wave Hs)'
      },
      // Paramètres de courants
      {
        key: 'currentSpeed' as const,
        value: currents.totalSpeed,
        unit: 'm/s',
        label: 'Vitesse totale des courants marins'
      },
      {
        key: 'currentResidual' as const,
        value: currents.residualComponent,
        unit: 'm/s',
        label: 'Composante résiduelle des courants'
      },
      {
        key: 'currentTidal' as const,
        value: currents.tidalComponent,
        unit: 'm/s',
        label: 'Composante de marée des courants'
      },
      // Niveau de la mer
      {
        key: 'seaLevel' as const,
        value: wind.seaLevel || 0,
        unit: 'm',
        label: 'Niveau de la mer (toutes composantes)'
      },
      // Visibilité
      {
        key: 'visibility' as const,
        value: wind.visibility,
        unit: 'km',
        label: 'Visibilité'
      },
      // Risque brouillard (calculé basé sur visibilité et humidité)
      {
        key: 'fogRisk' as const,
        value: wind.visibility < 2 ? 3 : (wind.visibility < 5 && wind.humidity > 85 ? 2 : (wind.visibility < 10 && wind.humidity > 70 ? 1 : 0)),
        unit: '',
        label: 'Risque brouillard'
      }
    ];

    // Calculer le niveau d'alerte pour chaque paramètre
    parameters.forEach(param => {
      const level = getAlertLevel(param.key, param.value);
      
      if (level !== 'none') {
        activeAlerts.push({
          level,
          parameter: param.label,
          value: param.value,
          unit: param.unit,
          recommendation: getRecommendation(param.key, level),
          timestamp: wind.timestamp
        });
      }
    });

    // Déterminer le niveau global (le plus critique)
    let globalLevel: 'none' | 'low' | 'medium' | 'high' | 'critical' = 'none';
    
    activeAlerts.forEach(alert => {
      const levels = ['none', 'low', 'medium', 'high', 'critical'];
      const currentIndex = levels.indexOf(globalLevel);
      const alertIndex = levels.indexOf(alert.level);
      
      if (alertIndex > currentIndex) {
        globalLevel = alert.level;
      }
    });

    return {
      globalLevel,
      activeAlerts,
      notificationCount: activeAlerts.length,
      shouldBlink: ['high', 'critical'].includes(globalLevel)
    };
  }, [currentData, isLoaded, loading, error, getAlertLevel, getRecommendation]);

  // Mettre à jour lastUpdate quand les alertes changent
  useEffect(() => {
    if (alerts.activeAlerts.length > 0) {
      setLastUpdate(new Date());
    }
  }, [alerts.activeAlerts.length, alerts.globalLevel]);

  return {
    ...alerts,
    lastUpdate
  };
};

/**
 * Hook simplifié pour obtenir seulement le niveau d'alerte global
 */
export const useGlobalAlertLevel = () => {
  const { globalLevel, shouldBlink } = useRealTimeAlerts();
  return { alertLevel: globalLevel, shouldBlink };
};

/**
 * Hook pour les notifications détaillées
 */
export const useDetailedAlerts = () => {
  const { activeAlerts, lastUpdate } = useRealTimeAlerts();
  
  // Filtrer les alertes pour ne garder que les niveaux moyens, élevés et critiques
  const filteredAlerts = useMemo(() => {
    return activeAlerts.filter(alert => 
      alert.level === 'medium' || alert.level === 'high' || alert.level === 'critical'
    );
  }, [activeAlerts]);
  
  // Grouper les alertes filtrées par niveau de criticité
  const groupedAlerts = useMemo(() => {
    const groups = {
      critical: [] as AlertInfo[],
      high: [] as AlertInfo[],
      medium: [] as AlertInfo[]
    };

    filteredAlerts.forEach(alert => {
      groups[alert.level as keyof typeof groups].push(alert);
    });

    return groups;
  }, [filteredAlerts]);

  return {
    activeAlerts: filteredAlerts, // Retourner les alertes filtrées
    groupedAlerts,
    notificationCount: filteredAlerts.length, // Compter seulement les alertes filtrées
    lastUpdate,
    hasCriticalAlerts: groupedAlerts.critical.length > 0,
    hasHighAlerts: groupedAlerts.high.length > 0,
    hasMediumAlerts: groupedAlerts.medium.length > 0
  };
};