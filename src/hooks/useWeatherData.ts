/**
 * Hook React pour récupérer et gérer les données météorologiques marines depuis Open-Meteo
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { WeatherDataState, ApiError } from '@/types/weather';
import { fetchAllWeatherData, transformOpenMeteoData, testApiConnection } from '@/services/openMeteoApi';

interface UseWeatherDataOptions {
  refreshInterval?: number; // Intervalle de rafraîchissement en millisecondes (défaut: 10 minutes)
  retryAttempts?: number; // Nombre de tentatives en cas d'erreur (défaut: 3)
  retryDelay?: number; // Délai entre les tentatives en millisecondes (défaut: 5 secondes)
  enableAutoRefresh?: boolean; // Activer le rafraîchissement automatique (défaut: true)
}

const DEFAULT_OPTIONS: UseWeatherDataOptions = {
  refreshInterval: 10 * 60 * 1000, // 10 minutes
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
    lastUpdate: null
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

      console.log('🌊 Récupération des données Open-Meteo...', {
        isRetry,
        retryCount: retryCountRef.current,
        timestamp: new Date().toISOString(),
        forceRefresh: !isRetry
      });

      // Test de connectivité avant la récupération complète
      const isConnected = await testApiConnection();
      if (!isConnected) {
        throw new Error('Impossible de se connecter à l\'API Open-Meteo');
      }

      const rawData = await fetchAllWeatherData();
      console.log('📦 Données brutes reçues:', {
        hasMarine: !!rawData.marine,
        hasWeather: !!rawData.weather,
        marineTimeLength: rawData.marine?.hourly?.time?.length || 0,
        weatherTimeLength: rawData.weather?.hourly?.time?.length || 0,
        rawDataStructure: {
          marineKeys: rawData.marine ? Object.keys(rawData.marine) : null,
          weatherKeys: rawData.weather ? Object.keys(rawData.weather) : null
        }
      });
      
      console.log('🔄 Appel transformOpenMeteoData avec:', {
        marine: !!rawData.marine,
        weather: !!rawData.weather,
        marineType: typeof rawData.marine,
        weatherType: typeof rawData.weather
      });
      
      const transformedData = transformOpenMeteoData({
        marine: rawData.marine,
        weather: rawData.weather
      });

      // Vérification de la validité des données
      if (!transformedData.wind || transformedData.wind.length === 0) {
        throw new Error('Données météorologiques invalides reçues');
      }

      setState({
        data: transformedData,
        loading: false,
        error: null,
        lastUpdate: new Date()
      });

      retryCountRef.current = 0; // Reset retry counter on success
      
      console.log('✅ Données Open-Meteo récupérées avec succès', {
        windDataPoints: transformedData.wind.length,
        waveDataPoints: transformedData.waves.length,
        currentDataPoints: transformedData.currents.length,
        ensembleDataPoints: transformedData.ensemble.length,
        waterLevelDataPoints: transformedData.waterLevel.length,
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

      console.error('❌ Erreur lors de la récupération des données Open-Meteo:', apiError);

      retryCountRef.current++;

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

  /**
   * Initialisation et gestion des intervalles
   */
  useEffect(() => {
    console.log('🚀 Initialisation du hook useWeatherData', {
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
        console.log('🔄 Rafraîchissement automatique des données Open-Meteo...');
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
 * Hook simplifié pour récupérer uniquement les données actuelles
 */
export function useCurrentWeatherData() {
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
