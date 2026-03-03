/**
 * Hook React pour récupérer et gérer les données météorologiques marines avec fallback hiérarchique
 * Priorité : Open-Meteo Marine → NOAA → Météo-France via Open-Meteo
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { WeatherDataState, ApiError, MarineWeatherData } from '@/types/weather';
import { fetchAllWeatherData, transformCombinedData, transformToLegacyFormat, fetchCurrentWeatherData } from '@/services/openMeteoApi';

// Store global pour synchroniser les timestamps entre les hooks
let globalLastUpdate: Date | null = null;
const updateCallbacks = new Set<(date: Date) => void>();
const refreshCallbacks = new Set<() => void>();

const setGlobalLastUpdate = (date: Date) => {
  globalLastUpdate = date;
  updateCallbacks.forEach(callback => callback(date));
};

const subscribeToGlobalUpdate = (callback: (date: Date) => void) => {
  updateCallbacks.add(callback);
  return () => { updateCallbacks.delete(callback); };
};

const subscribeToGlobalRefresh = (callback: () => void) => {
  refreshCallbacks.add(callback);
  return () => { refreshCallbacks.delete(callback); };
};

export const triggerGlobalRefresh = () => {
  console.log('🔄 Déclenchement du rafraîchissement global synchronisé');
  refreshCallbacks.forEach(callback => callback());
};

interface UseWeatherDataOptions {
  refreshInterval?: number; // Intervalle de rafraîchissement en millisecondes (défaut: 15 minutes)
  retryAttempts?: number; // Nombre de tentatives en cas d'erreur (défaut: 3)
  retryDelay?: number; // Délai entre les tentatives en millisecondes (défaut: 5 secondes)
  enableAutoRefresh?: boolean; // Activer le rafraîchissement automatique (défaut: true)
}

const DEFAULT_OPTIONS: UseWeatherDataOptions = {
  refreshInterval: 15 * 60 * 1000, // 15 minutes (synchronisé avec la logique du tableau de bord)
  retryAttempts: 3,
  retryDelay: 5000, // 5 secondes
  enableAutoRefresh: true
};

export function useWeatherData(options: UseWeatherDataOptions = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  const [state, setState] = useState<WeatherDataState>({
    data: null,
    loading: true,
    error: null,
    lastUpdate: globalLastUpdate
  });

  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Récupère les données depuis Open-Meteo avec gestion d'erreurs
   */
  const fetchData = useCallback(async (isRetry = false) => {
    try {
      // Annuler la requête précédente si elle existe
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      abortControllerRef.current = new AbortController();
      
      if (!isRetry) {
        setState((prev: WeatherDataState) => ({ ...prev, loading: true, error: null }));
      }

      console.log('🌊 Récupération des données avec fallback hiérarchique...', {
        isRetry,
        retryCount: retryCountRef.current,
        timestamp: new Date().toISOString(),
        forceRefresh: !isRetry
      });

      const rawData = await fetchAllWeatherData();
      console.log('📦 Données brutes reçues:', {
        hasMarine: !!rawData.marine,
        hasWeather: !!rawData.weather,
        marineTimeLength: rawData.marine?.hourly?.time?.length || 0,
        weatherTimeLength: rawData.weather?.hourly?.time?.length || 0
      });
      
      console.log('🔄 Transformation des données combinées...');
      
      const combinedData = transformCombinedData(rawData.marine, rawData.weather);
      const transformedData = transformToLegacyFormat(combinedData, rawData.ensemble);

      // Vérification de la validité des données
      if (!transformedData.wind || transformedData.wind.length === 0) {
        throw new Error('Données météorologiques invalides reçues');
      }

      const updateTime = new Date();
      setGlobalLastUpdate(updateTime);

      setState({
        data: transformedData,
        loading: false,
        error: null,
        lastUpdate: updateTime
      });

      retryCountRef.current = 0; // Reset retry counter on success
      
      console.log('✅ Données récupérées avec succès via fallback hiérarchique', {
        windDataPoints: transformedData.wind.length,
        waveDataPoints: transformedData.waves.length,
        currentDataPoints: transformedData.currents.length,
        ensembleDataPoints: transformedData.ensemble.length,
        waterLevelDataPoints: transformedData.waterLevel.length,
        hasAtmosphericData: !!rawData.weather,
        firstTimestamp: transformedData.wind[0]?.timestamp,
        lastTimestamp: transformedData.wind[transformedData.wind.length - 1]?.timestamp
      });

    } catch (error) {
      // Ignorer les erreurs d'abort
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('🚫 Requête annulée');
        return;
      }

      const apiError: ApiError = {
        message: error instanceof Error ? error.message : 'Erreur inconnue lors de la récupération des données météo',
        status: error instanceof Error && 'status' in error ? (error as { status: number }).status : undefined,
        timestamp: new Date()
      };

        console.error('❌ Erreur lors de la récupération des données avec fallback hiérarchique:', apiError);      retryCountRef.current++;

      if (retryCountRef.current < opts.retryAttempts!) {
        const delaySeconds = opts.retryDelay! / 1000;
        console.log(`🔄 Tentative ${retryCountRef.current + 1}/${opts.retryAttempts} dans ${delaySeconds}s...`);
        
        retryTimeoutRef.current = setTimeout(() => {
          fetchData(true);
        }, opts.retryDelay);
      } else {
        const errorMessage = `Échec après ${opts.retryAttempts} tentatives: ${apiError.message}`;
        console.error('🚨 Échec définitif:', errorMessage);
        
        setState((prev: WeatherDataState) => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
        retryCountRef.current = 0;
      }
    }
  }, [opts.retryAttempts, opts.retryDelay]);

  /**
   * Force le rechargement des données
   */
  const refetch = useCallback(() => {
    console.log('🔄 Rechargement forcé des données...');
    
    // Clear any pending retry
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
    
    retryCountRef.current = 0;
    fetchData();
  }, [fetchData]);

  // S'abonner aux mises à jour et rafraîchissements globaux
  useEffect(() => {
    const unsubscribeUpdate = subscribeToGlobalUpdate((date) => {
      setState(prev => ({ ...prev, lastUpdate: date }));
    });
    
    const unsubscribeRefresh = subscribeToGlobalRefresh(() => {
      fetchData();
    });
    
    return () => {
      unsubscribeUpdate();
      unsubscribeRefresh();
    };
  }, [fetchData]);

  /**
   * Initialisation et gestion des intervalles
   */
  useEffect(() => {
    console.log('🚀 Initialisation du hook useWeatherData avec fallback hiérarchique', {
      refreshInterval: opts.refreshInterval,
      enableAutoRefresh: opts.enableAutoRefresh,
      retryAttempts: opts.retryAttempts
    });

    // Récupération initiale des données
    fetchData();

    // Configuration de l'intervalle de rafraîchissement
    if (opts.enableAutoRefresh && opts.refreshInterval && opts.refreshInterval > 0) {
      console.log(`⏰ Configuration du rafraîchissement automatique: ${opts.refreshInterval / 60000} minutes`);
      
      refreshIntervalRef.current = setInterval(() => {
        console.log('🔄 Rafraîchissement automatique des données avec fallback hiérarchique...');
        fetchData();
      }, opts.refreshInterval);
    }

    // Cleanup lors du démontage du composant
    return () => {
      console.log('🧹 Nettoyage du hook useWeatherData...');
      
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData, opts.refreshInterval, opts.enableAutoRefresh, opts.retryAttempts]);

  /**
   * Gestion de la visibilité de la page (arrêt/reprise automatique)
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page cachée - arrêter le rafraîchissement
        console.log('👁️ Page cachée - pause du rafraîchissement');
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
          refreshIntervalRef.current = null;
        }
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      } else {
        // Page visible - reprendre le rafraîchissement et refetch
        console.log('👁️ Page visible - reprise du rafraîchissement');
        if (opts.enableAutoRefresh && opts.refreshInterval && opts.refreshInterval > 0 && !refreshIntervalRef.current) {
          refetch(); // Immediate refetch
          refreshIntervalRef.current = setInterval(() => {
            fetchData();
          }, opts.refreshInterval);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchData, refetch, opts.refreshInterval, opts.enableAutoRefresh]);

  // Calculer si les données sont obsolètes
  const isStale = state.lastUpdate ? 
    (Date.now() - state.lastUpdate.getTime()) > (opts.refreshInterval || 600000) : false;

  return {
    ...state,
    refetch,
    isStale,
    retryCount: retryCountRef.current,
    isConnected: !state.error || state.data !== null
  };
}

/**
 * Hook simplifié pour récupérer UNIQUEMENT les données temps réel (instant T)
 * SÉPARÉ des données de graphiques
 */
export function useCurrentWeatherData() {
  const [state, setState] = useState<{
    currentData: MarineWeatherData | null;
    loading: boolean;
    error: string | null;
    lastUpdate: Date | null;
  }>({
    currentData: null,
    loading: true,
    error: null,
    lastUpdate: globalLastUpdate
  });

  // S'abonner aux mises à jour globales
  useEffect(() => {
    return subscribeToGlobalUpdate((date) => {
      setState(prev => ({ ...prev, lastUpdate: date }));
    });
  }, []);

  const fetchCurrentData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      console.log('🔴 TEMPS RÉEL: Récupération des données actuelles...');
      const result = await fetchCurrentWeatherData();
      
      if (result.error || !result.currentData) {
        throw new Error(result.error || 'Pas de données temps réel');
      }
      
      // Transformer en format legacy pour compatibilité
      const currentData = {
        wind: [{
          timestamp: result.currentData.time,
          windSpeed10m: result.currentData.windSpeed10m,
          windGust10m: result.currentData.windGust10m,
          windSpeed50m: result.currentData.windSpeed50m,
          windGust50m: result.currentData.windGust50m,
          windDirection: result.currentData.windDirection,
          windDirection10m: result.currentData.windDirection10m,
          windDirection50m: result.currentData.windDirection50m,
          airTemperature: result.currentData.airTemperature,
          seaTemperature: result.currentData.seaSurfaceTemperature,
          humidity: result.currentData.humidity,
          pressure: result.currentData.pressure,
          visibility: result.currentData.visibility,
          seaLevel: result.currentData.seaLevelHeight // Ajouter le niveau de la mer
        }],
        waves: [{
          timestamp: result.currentData.time,
          significantHeight: result.currentData.waveHeight,
          maxHeight: result.currentData.waveHeight * 1.86, // Approximation Rayleigh: Hmax ≈ 1.86 × Hs
          swellHeight: result.currentData.swellWaveHeight,
          windWaveHeight: result.currentData.windWaveHeight,
          waveDirection: result.currentData.waveDirection,
          wavePeriod: result.currentData.wavePeriod,
          windWaveDirection: result.currentData.windWaveDirection,
          windWavePeriod: result.currentData.windWavePeriod,
          swellDirection: result.currentData.swellWaveDirection,
          swellPeriod: result.currentData.swellWavePeriod
        }],
        currents: [{
          timestamp: result.currentData.time,
          totalSpeed: result.currentData.oceanCurrentVelocity,
          residualComponent: result.currentData.oceanCurrentVelocity * 0.7,
          tidalComponent: result.currentData.oceanCurrentVelocity * 0.3,
          residualSpeed: result.currentData.oceanCurrentVelocity * 0.7, // Alias pour résiduel
          tidalSpeed: result.currentData.oceanCurrentVelocity * 0.3, // Alias pour marée
          currentDirection: result.currentData.oceanCurrentDirection
        }],
        waterLevel: [{
          timestamp: result.currentData.time,
          heightAboveLAT: result.currentData.seaLevelHeight,
          waterLevel: result.currentData.seaLevelHeight,
          seaLevelMSL: result.currentData.seaLevelHeight
        }],
        ensemble: []
      };
      
      const updateTime = new Date();
      setGlobalLastUpdate(updateTime);
      
      setState({
        currentData,
        loading: false,
        error: null,
        lastUpdate: updateTime
      });
      
      console.log('✅ TEMPS RÉEL: Données transformées avec succès');
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue temps réel';
      console.error('❌ TEMPS RÉEL: Erreur:', errorMessage);
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }));
    }
  }, []);

  // S'abonner aux rafraîchissements globaux
  useEffect(() => {
    return subscribeToGlobalRefresh(() => {
      console.log('🔴 TEMPS RÉEL: Rafraîchissement global déclenché');
      fetchCurrentData();
    });
  }, [fetchCurrentData]);

  useEffect(() => {
    console.log('🔴 TEMPS RÉEL: Initialisation hook données actuelles');
    fetchCurrentData();
    
    // Rafraîchissement pour le temps réel (toutes les 15 minutes)
    const interval = setInterval(fetchCurrentData, 15 * 60 * 1000);
    
    return () => {
      clearInterval(interval);
    };
  }, [fetchCurrentData]);

  return {
    ...state,
    refetch: fetchCurrentData
  };
}

/**
 * Hook simplifié original - maintenant SEULEMENT pour les graphiques
 */
export function useCurrentWeatherDataOld() {
  const { data, loading, error, lastUpdate } = useWeatherData({
    refreshInterval: 5 * 60 * 1000, // 5 minutes pour les données actuelles
    enableAutoRefresh: true
  });

  // Retourne uniquement les données les plus récentes
  const currentData = data ? {
    wind: data.wind.slice(-1)[0],
    waves: data.waves.slice(-1)[0],
    currents: data.currents.slice(-1)[0],
    waterLevel: data.waterLevel.slice(-1)[0]
  } : null;

  return {
    currentData,
    loading,
    error,
    lastUpdate
  };
}

/**
 * Hook pour les données de prévision (sans auto-refresh fréquent)
 */
export function useForecastData() {
  return useWeatherData({
    refreshInterval: 30 * 60 * 1000, // 30 minutes pour les prévisions
    enableAutoRefresh: true,
    retryAttempts: 5 // Plus de tentatives pour les prévisions
  });
}

export type { UseWeatherDataOptions };
