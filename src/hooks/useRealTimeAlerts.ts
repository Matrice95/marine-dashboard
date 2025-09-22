'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCurrentWeatherData } from './useWeatherData';
import { useSettings } from './useSettings';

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
  const { getAlertLevel, getRecommendation, isLoaded } = useSettings();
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

    // Analyser chaque paramètre critique
    const parameters = [
      {
        key: 'windSpeed' as const,
        value: wind.windSpeed10m,
        unit: 'kt',
        label: 'Vitesse du vent'
      },
      {
        key: 'windGust' as const,
        value: wind.windGust10m,
        unit: 'kt',
        label: 'Rafales'
      },
      {
        key: 'waveHeight' as const,
        value: waves.significantHeight,
        unit: 'm',
        label: 'Hauteur des vagues'
      },
      {
        key: 'currentSpeed' as const,
        value: currents.totalSpeed * 1.943844, // m/s to kt
        unit: 'kt',
        label: 'Courants marins'
      },
      {
        key: 'seaTemperature' as const,
        value: wind.seaTemperature,
        unit: '°C',
        label: 'Température mer'
      },
      {
        key: 'airTemperature' as const,
        value: wind.airTemperature,
        unit: '°C',
        label: 'Température air'
      },
      {
        key: 'humidity' as const,
        value: wind.humidity,
        unit: '%',
        label: 'Humidité'
      },
      {
        key: 'pressure' as const,
        value: wind.pressure,
        unit: 'hPa',
        label: 'Pression'
      },
      {
        key: 'visibility' as const,
        value: wind.visibility,
        unit: 'km',
        label: 'Visibilité'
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
  const { activeAlerts, notificationCount, lastUpdate } = useRealTimeAlerts();
  
  // Grouper les alertes par niveau de criticité
  const groupedAlerts = useMemo(() => {
    const groups = {
      critical: [] as AlertInfo[],
      high: [] as AlertInfo[],
      medium: [] as AlertInfo[],
      low: [] as AlertInfo[]
    };

    activeAlerts.forEach(alert => {
      if (alert.level !== 'none') {
        groups[alert.level].push(alert);
      }
    });

    return groups;
  }, [activeAlerts]);

  return {
    activeAlerts,
    groupedAlerts,
    notificationCount,
    lastUpdate,
    hasCriticalAlerts: groupedAlerts.critical.length > 0,
    hasHighAlerts: groupedAlerts.high.length > 0
  };
};