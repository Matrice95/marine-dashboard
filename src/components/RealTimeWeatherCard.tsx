'use client';

import React from 'react';
import { 
  Wind, 
  Waves, 
  Thermometer, 
  Eye, 
  Sun, 
  Moon, 
  Zap, 
  CloudRain, 
  Navigation, 
  Droplets, 
  Gauge,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { MarineWeatherData } from '@/types/weather';
import { useTranslation } from '@/contexts/TranslationContext';

interface RealTimeWeatherCardProps {
  data: MarineWeatherData;
  lastUpdate?: Date;
  className?: string;
}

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

export const RealTimeWeatherCard: React.FC<RealTimeWeatherCardProps> = ({ 
  data, 
  lastUpdate, 
  className = '' 
}) => {
  const { t } = useTranslation();
  
  // Récupérer les dernières données (les plus récentes)
  const latestWind = data.wind[data.wind.length - 1];
  const latestWaves = data.waves[data.waves.length - 1];
  const latestCurrents = data.currents[data.currents.length - 1];

  // Fonction pour déterminer la criticité et les couleurs
  const getCriticalityInfo = (value: number, thresholds: { low: number; medium: number; high: number }) => {
    if (value >= thresholds.high) return { level: 'critical' as const, bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    if (value >= thresholds.medium) return { level: 'high' as const, bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' };
    if (value >= thresholds.low) return { level: 'medium' as const, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' };
    return { level: 'low' as const, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };
  };

  // Simulation de données supplémentaires pour la démonstration
  const currentTime = new Date();
  const sunriseTime = new Date(currentTime);
  sunriseTime.setHours(6, 45, 0, 0);
  const sunsetTime = new Date(currentTime);
  sunsetTime.setHours(19, 30, 0, 0);

  // Calcul des métriques avec criticité
  const windCriticality = getCriticalityInfo(latestWind.windSpeed10m, { low: 10, medium: 20, high: 30 });
  const gustCriticality = getCriticalityInfo(latestWind.windGust10m, { low: 15, medium: 25, high: 35 });
  const waveCriticality = getCriticalityInfo(latestWaves.significantHeight, { low: 1, medium: 2, high: 3 });
  const currentCriticality = getCriticalityInfo(latestCurrents.totalSpeed * 1.943844, { low: 1, medium: 2, high: 3 }); // Conversion m/s to kt

  // Helper functions for risk levels
  const lightningRisk = Math.random();
  const lightningLevel = lightningRisk > 0.8 ? 'high' : lightningRisk > 0.5 ? 'medium' : 'low';
  const lightningColors = lightningLevel === 'high' ? 
    { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' } :
    lightningLevel === 'medium' ? 
    { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' } :
    { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };

  const fogRisk = Math.random();
  const fogLevel = fogRisk > 0.7 ? 'high' : fogRisk > 0.4 ? 'medium' : 'low';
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

  const metrics: WeatherMetric[] = [
    {
      label: t('realTimeWeather.parameters.windSpeed'),
      value: latestWind.windSpeed10m.toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.surface10m'),
      icon: <Wind className="w-6 h-6" />,
      criticality: windCriticality.level,
      bgColor: windCriticality.bg,
      textColor: windCriticality.text,
      borderColor: windCriticality.border
    },
    {
      label: t('realTimeWeather.parameters.windGust'),
      value: latestWind.windGust10m.toFixed(1),
      unit: 'kt',
      description: t('realTimeWeather.descriptions.maxInstant'),
      icon: <Activity className="w-6 h-6" />,
      criticality: gustCriticality.level,
      bgColor: gustCriticality.bg,
      textColor: gustCriticality.text,
      borderColor: gustCriticality.border
    },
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
    {
      label: t('realTimeWeather.parameters.seaTemperature'),
      value: (18 + Math.random() * 4).toFixed(1),
      unit: '°C',
      description: t('realTimeWeather.descriptions.seaSurface'),
      icon: <Thermometer className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    },
    {
      label: t('realTimeWeather.parameters.airTemperature'),
      value: (20 + Math.random() * 6).toFixed(1),
      unit: '°C',
      description: t('realTimeWeather.descriptions.surface2m'),
      icon: <Thermometer className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200'
    },
    {
      label: t('realTimeWeather.parameters.visibility'),
      value: (8 + Math.random() * 7).toFixed(1),
      unit: 'km',
      description: t('realTimeWeather.descriptions.horizontal'),
      icon: <Eye className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-700',
      borderColor: 'border-cyan-200'
    },
    {
      label: t('realTimeWeather.parameters.sunrise'),
      value: sunriseTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      unit: '',
      description: t('realTimeWeather.descriptions.localTime'),
      icon: <Sun className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200'
    },
    {
      label: t('realTimeWeather.parameters.sunset'),
      value: sunsetTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      unit: '',
      description: t('realTimeWeather.descriptions.localTime'),
      icon: <Moon className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200'
    },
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
    },
    {
      label: t('realTimeWeather.parameters.humidity'),
      value: (60 + Math.random() * 30).toFixed(0),
      unit: '%',
      description: t('realTimeWeather.descriptions.relative2m'),
      icon: <Droplets className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    },
    {
      label: t('realTimeWeather.parameters.pressure'),
      value: (1010 + Math.random() * 20).toFixed(0),
      unit: 'hPa',
      description: t('realTimeWeather.descriptions.atmospheric'),
      icon: <Gauge className="w-6 h-6" />,
      criticality: 'low',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-700',
      borderColor: 'border-indigo-200'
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
                ? lastUpdate.toLocaleTimeString('fr-FR') 
                : new Date(latestWind.timestamp).toLocaleTimeString('fr-FR')
            }
          </div>
        </div>
        <p className="text-gray-600 mt-2">
          {t('realTimeWeather.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-4">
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