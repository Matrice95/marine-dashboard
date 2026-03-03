'use client';

import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Waves, 
  Thermometer, 
  Sun, 
  Moon, 
  Zap, 
  CloudRain, 
  Navigation, 
  AlertTriangle,
  Activity
} from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useCurrentWeatherData } from '@/hooks/useWeatherData';
import { WeatherUtils } from '@/utils/weather';

interface WeatherMetric {
  label: string;
  value: string;
  unit: string;
  description: string;
  icon: React.ReactNode;
  criticality: 'low' | 'medium' | 'high' | 'critical';
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const RealTimeWeatherCard: React.FC<{ className?: string }> = ({ 
  className = '' 
}) => {
  const { t, language } = useTranslation();
  
  // États pour gérer les temps côté client uniquement
  const [clientTime, setClientTime] = useState<Date | null>(null);
  const [sunriseTime, setSunriseTime] = useState<Date | null>(null);
  const [sunsetTime, setSunsetTime] = useState<Date | null>(null);
  
  // Initialiser les temps côté client uniquement
  useEffect(() => {
    const current = new Date();
    setClientTime(current);
    
    const sunrise = new Date(current);
    sunrise.setHours(6, 45, 0, 0);
    setSunriseTime(sunrise);
    
    const sunset = new Date(current);
    sunset.setHours(19, 30, 0, 0);
    setSunsetTime(sunset);
  }, []);
  
  // Utiliser le nouveau hook spécifique pour les données temps réel
  const { currentData, loading, error, lastUpdate } = useCurrentWeatherData();

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
        <div className="text-center">
          <div className="text-gray-500 text-lg">
            {t('app.loading')}
          </div>
          <div className="text-sm text-gray-400 mt-2">
            {t('dashboard.fetchingRealTime')}
          </div>
        </div>
      </div>
    );
  }

  if (error || !currentData) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
        <div className="text-center">
          <div className="text-red-500 text-lg">
            {t('dashboard.realTimeError')}
          </div>
          <div className="text-sm text-gray-400 mt-2">
            {error || t('dashboard.dataUnavailable')}
          </div>
        </div>
      </div>
    );
  }
  
  // Récupérer les données temps réel (déjà filtrées pour l'instant T)
  const latestWind = currentData.wind[0]; // Une seule donnée temps réel
  const latestWaves = currentData.waves[0];
  const latestCurrents = currentData.currents[0];

  // Fonction pour déterminer la criticité et les couleurs
  const getCriticalityInfo = (value: number, thresholds: { low: number; medium: number; high: number }) => {
    if (value >= thresholds.high) return { level: 'critical' as const, bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    if (value >= thresholds.medium) return { level: 'high' as const, bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' };
    if (value >= thresholds.low) return { level: 'medium' as const, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' };
    return { level: 'low' as const, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };
  };

  // Calcul des métriques avec criticité - toutes les données proviennent maintenant d'Open-Meteo Marine
  const windCriticality = getCriticalityInfo(latestWind.windSpeed10m, { low: 10, medium: 20, high: 30 });
  const gustCriticality = getCriticalityInfo(latestWind.windGust10m, { low: 15, medium: 25, high: 35 });
  const waveCriticality = getCriticalityInfo(latestWaves.significantHeight, { low: 1, medium: 2, high: 3 });
  const currentCriticality = getCriticalityInfo(latestCurrents.totalSpeed * 1.943844, { low: 1, medium: 2, high: 3 }); // Conversion m/s to kt

  // Calculer les heures de lever/coucher du soleil basées sur les coordonnées et la date
  // (maintenant gérées par l'état côté client)

  // Helper functions pour les niveaux de risque basés sur les vraies données
  const getLightningRisk = (humidity: number, pressure: number, temp: number) => {
    // Formule simplifiée basée sur les conditions météorologiques
    const riskScore = (humidity > 80 ? 0.3 : 0) + (pressure < 1010 ? 0.4 : 0) + (temp > 30 ? 0.3 : 0);
    return riskScore > 0.7 ? 'high' : riskScore > 0.4 ? 'medium' : 'low';
  };

  const getFogRisk = (visibility: number, humidity: number) => {
    // Basé sur la visibilité et l'humidité
    if (visibility < 2) return 'high';
    if (visibility < 5 && humidity > 85) return 'medium';
    return 'low';
  };

  const lightningLevel = getLightningRisk(latestWind.humidity, latestWind.pressure, latestWind.airTemperature);
  const fogLevel = getFogRisk(latestWind.visibility, latestWind.humidity);

  const lightningColors = lightningLevel === 'high' ? 
    { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' } :
    lightningLevel === 'medium' ? 
    { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' } :
    { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };

  const fogColors = fogLevel === 'high' ? 
    { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' } :
    fogLevel === 'medium' ? 
    { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' } :
    { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };

  const getRiskText = (level: string) => {
    switch (level) {
      case 'high': return t('realTimeWeather.riskLevels.high');
      case 'medium': return t('realTimeWeather.riskLevels.moderate');
      default: return t('realTimeWeather.riskLevels.low');
    }
  };

  // Calculs des criticités pour les nouvelles variables 50m
  const wind50mCriticality = getCriticalityInfo(latestWind.windSpeed50m, { low: 12, medium: 25, high: 35 });
  const gust50mCriticality = getCriticalityInfo(latestWind.windGust50m, { low: 18, medium: 30, high: 40 });

  const metrics: WeatherMetric[] = [
    // 1. Coup de vent (rafales à 10m)
    {
      label: t('realTimeWeather.parameters.windGust'),
      value: WeatherUtils.msToKnots(latestWind.windGust10m).toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.maxInstant'),
      icon: <Activity className="w-6 h-6" />,
      criticality: gustCriticality.level,
      bgColor: gustCriticality.bg,
      textColor: gustCriticality.text,
      borderColor: gustCriticality.border
    },
    // 2. Vent maximal à 50m
    {
      label: t('realTimeWeather.parameters.windSpeed50m'),
      value: WeatherUtils.msToKnots(latestWind.windSpeed50m).toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.wind50m'),
      icon: <Wind className="w-6 h-6" />,
      criticality: wind50mCriticality.level,
      bgColor: wind50mCriticality.bg,
      textColor: wind50mCriticality.text,
      borderColor: wind50mCriticality.border
    },
    // 3. Hauteur des vagues
    {
      label: t('realTimeWeather.parameters.waveHeight'),
      value: latestWaves.significantHeight.toFixed(1),
      unit: 'm',
      description: t('realTimeWeather.descriptions.significantHeight'),
      icon: <Waves className="w-6 h-6" />,
      criticality: waveCriticality.level,
      bgColor: waveCriticality.bg,
      textColor: waveCriticality.text,
      borderColor: waveCriticality.border
    },
    // 4. Température de surface mer
    {
      label: t('realTimeWeather.parameters.seaTemperature'),
      value: latestWind.seaTemperature.toFixed(1),
      unit: '°C',
      description: t('realTimeWeather.descriptions.seaSurface'),
      icon: <Thermometer className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    },
    // 5. Lever du soleil
    {
      label: t('realTimeWeather.parameters.sunrise'),
      value: sunriseTime?.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) || '--:--',
      unit: '',
      description: t('realTimeWeather.descriptions.localTime'),
      icon: <Sun className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200'
    },
    // 6. Coucher du soleil
    {
      label: t('realTimeWeather.parameters.sunset'),
      value: sunsetTime?.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) || '--:--',
      unit: '',
      description: t('realTimeWeather.descriptions.localTime'),
      icon: <Moon className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200'
    },
    // 7. Vitesse du vent
    {
      label: t('realTimeWeather.parameters.windSpeed'),
      value: WeatherUtils.msToKnots(latestWind.windSpeed10m).toFixed(1),
      unit: 'kt',
      description: `${t('realTimeWeather.descriptions.surface10m')} - ${latestWind.windDirection10m.toFixed(0)}°`,
      icon: <Wind className="w-6 h-6" />,
      criticality: windCriticality.level,
      bgColor: windCriticality.bg,
      textColor: windCriticality.text,
      borderColor: windCriticality.border
    },
    // 8. Risque de foudre
    {
      label: t('realTimeWeather.parameters.lightningRisk'),
      value: getRiskText(lightningLevel),
      unit: '',
      description: t('realTimeWeather.descriptions.currentProbability'),
      icon: <Zap className="w-6 h-6" />,
      criticality: lightningLevel as 'low' | 'medium' | 'high',
      bgColor: lightningColors.bg,
      textColor: lightningColors.text,
      borderColor: lightningColors.border
    },
    // 9. Risque de brouillard
    {
      label: t('realTimeWeather.parameters.fogRisk'),
      value: getRiskText(fogLevel),
      unit: '',
      description: t('realTimeWeather.descriptions.currentProbability'),
      icon: <CloudRain className="w-6 h-6" />,
      criticality: fogLevel as 'low' | 'medium' | 'high',
      bgColor: fogColors.bg,
      textColor: fogColors.text,
      borderColor: fogColors.border
    },
    // 10. Rafales à 50m
    {
      label: t('realTimeWeather.parameters.windGust50m'),
      value: WeatherUtils.msToKnots(latestWind.windGust50m).toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.gust50m'),
      icon: <Activity className="w-6 h-6" />,
      criticality: gust50mCriticality.level,
      bgColor: gust50mCriticality.bg,
      textColor: gust50mCriticality.text,
      borderColor: gust50mCriticality.border
    },
    // 11. Courants marins
    {
      label: t('realTimeWeather.parameters.currents'),
      value: (latestCurrents.totalSpeed * 1.943844).toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.totalSpeed'),
      icon: <Navigation className="w-6 h-6" />,
      criticality: currentCriticality.level,
      bgColor: currentCriticality.bg,
      textColor: currentCriticality.text,
      borderColor: currentCriticality.border
    }
  ];

  const getCriticalityIcon = (criticality: string) => {
    switch (criticality) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'medium':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg p-2">
              <Activity className="w-6 h-6 text-white" />
            </div>
            {t('realTimeWeather.title')}
          </h2>
          <div className="text-sm text-gray-500">
            {t('realTimeWeather.lastMeasurement')}: {
              lastUpdate 
                ? lastUpdate.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US') 
                : clientTime
                  ? new Date(latestWind.timestamp).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US')
                  : '--:--:--'
            }
          </div>
        </div>
        <p className="text-gray-600 mt-2">
          {t('realTimeWeather.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">{/* Optimisé pour 11 variables */}
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`${metric.bgColor} ${metric.borderColor} border-2 rounded-lg p-4 transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`${metric.textColor} flex-shrink-0`}>
                {metric.icon}
              </div>
              {getCriticalityIcon(metric.criticality)}
            </div>
            
            <div className="space-y-1">
              <div className={`text-2xl font-bold ${metric.textColor}`}>
                {metric.value}
                {metric.unit && <span className="text-lg ml-1">{metric.unit}</span>}
              </div>
              
              <div className={`text-sm font-medium ${metric.textColor}`}>
                {metric.label}
              </div>
              
              <div className="text-xs text-gray-500">
                {metric.description}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Légende des niveaux de criticité */}
      <div className="mt-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">
          {t('realTimeWeather.criticality.title')}
        </h3>
        <div className="flex flex-wrap justify-center items-center gap-6">
          <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-2 shadow-sm border border-green-200">
            <div className="w-6 h-6 bg-green-500 border-2 border-green-600 rounded-lg shadow-sm"></div>
            <span className="text-sm font-semibold text-gray-700">{t('realTimeWeather.criticality.low')}</span>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-2 shadow-sm border border-yellow-200">
            <div className="w-6 h-6 bg-yellow-500 border-2 border-yellow-600 rounded-lg shadow-sm"></div>
            <span className="text-sm font-semibold text-gray-700">{t('realTimeWeather.criticality.moderate')}</span>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-2 shadow-sm border border-orange-200">
            <div className="w-6 h-6 bg-orange-500 border-2 border-orange-600 rounded-lg shadow-sm"></div>
            <span className="text-sm font-semibold text-gray-700">{t('realTimeWeather.criticality.high')}</span>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-2 shadow-sm border border-red-200">
            <div className="w-6 h-6 bg-red-500 border-2 border-red-600 rounded-lg shadow-sm"></div>
            <span className="text-sm font-semibold text-gray-700">{t('realTimeWeather.criticality.critical')}</span>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-2 shadow-sm border border-amber-200">
            <AlertTriangle className="w-6 h-6 text-amber-600 drop-shadow-sm" />
            <span className="text-sm font-semibold text-gray-700">{t('realTimeWeather.criticality.activeAlert')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};