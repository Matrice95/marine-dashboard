'use client';

import React, { useState, useEffect } from 'react';
import { WindChart } from '@/components/charts/WindChart';
import { WaveChart } from '@/components/charts/WaveChart';
import { CurrentChart } from '@/components/charts/CurrentChart';
import { WaterLevelChart } from '@/components/charts/WaterLevelChart';
import { EnsembleForecastChart } from '@/components/charts/EnsembleForecastChart';
import { RealTimeWeatherCard } from '@/components/RealTimeWeatherCard';
import { OffshoreMap } from '@/components/OffshoreMap';
import { GlobalHeader } from '@/components/GlobalHeader';
import { DashboardHeader } from '@/components/DashboardHeader';
import { useSettings } from '@/hooks/useSettings';
import { WeatherUtils } from '@/utils/weather';
import { MarineWeatherData } from '@/types/weather';
import { useTranslation } from '@/contexts/TranslationContext';

const MarineDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [weatherData, setWeatherData] = useState<MarineWeatherData | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  
  const { getGlobalAlertLevel, isLoaded } = useSettings();
  
  // Calculer le niveau d'alerte dynamiquement
  const alertLevel = isLoaded && weatherData ? getGlobalAlertLevel(weatherData as unknown as Record<string, unknown>) : 'none';

  // Simulation de données en temps réel
  const generateMockData = (): MarineWeatherData => {
    return {
      wind: WeatherUtils.generateMockWindData(5),
      waves: WeatherUtils.generateMockWaveData(5),
      currents: WeatherUtils.generateMockCurrentData(5),
      waterLevel: WeatherUtils.generateMockWaterLevelData(5),
      ensemble: WeatherUtils.generateMockEnsembleData(5),
    };
  };

  // Charger les données initiales
  useEffect(() => {
    setWeatherData(generateMockData());
  }, []);

  // Fonction de rafraîchissement
  const refreshData = async () => {
    setIsLoading(true);
    
    // Simulation d'un appel API
    setTimeout(() => {
      setWeatherData(generateMockData());
      setLastUpdate(new Date());
      setIsLoading(false);
      
      // Le niveau d'alerte sera calculé automatiquement par getGlobalAlertLevel
    }, 1000);
  };

  // Auto-refresh toutes les 10 minutes (simulation)
  useEffect(() => {
    const interval = setInterval(() => {
      setWeatherData(generateMockData());
      setLastUpdate(new Date());
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(interval);
  }, []);

  if (!weatherData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données météorologiques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
      {/* En-tête globale MarineWatch Pro */}
      <GlobalHeader 
        onRefresh={refreshData}
        isRefreshing={isLoading}
        alertLevel={alertLevel}
        notificationCount={3}
      />

      {/* En-tête du tableau de bord */}
      <DashboardHeader 
        platformName="Plateforme Marine Alpha"
        platformCoordinates={{ lat: 46.2276, lng: -2.9513 }}
        lastUpdate={lastUpdate}
        onDownloadPDF={() => {
          // Fonction de génération PDF personnalisée
          console.log('Génération du rapport PDF...');
        }}
      />

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          
          {/* Section 0: Données en Temps Réel */}
          <RealTimeWeatherCard data={weatherData} />
          
          {/* Section 0.5: Carte de Position Offshore */}
          <OffshoreMap data={weatherData} />
          
          {/* Section 1: Vents */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-green-500 rounded-lg p-2">
                <span className="text-white font-bold text-lg">1</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {t('charts.sections.windData')}
              </h2>
            </div>
            <WindChart data={weatherData.wind} />
          </section>

          {/* Section 2: Vagues */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-500 rounded-lg p-2">
                <span className="text-white font-bold text-lg">2</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {t('charts.sections.waveData')}
              </h2>
            </div>
            <WaveChart data={weatherData.waves} />
          </section>

          {/* Section 3: Courants et Marée */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-red-500 rounded-lg p-2">
                <span className="text-white font-bold text-lg">3</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {t('charts.sections.currentsAndTide')}
              </h2>
            </div>
            <CurrentChart data={weatherData.currents} />
          </section>

          {/* Section 4: Niveau d'Eau */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-cyan-500 rounded-lg p-2">
                <span className="text-white font-bold text-lg">4</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {t('charts.sections.waterLevel')}
              </h2>
            </div>
            <WaterLevelChart data={weatherData.waterLevel} />
          </section>

          {/* Section 5: Ensemble Forecast */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-purple-500 rounded-lg p-2">
                <span className="text-white font-bold text-lg">5</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {t('charts.sections.ensembleForecast')}
              </h2>
            </div>
            <EnsembleForecastChart data={weatherData.ensemble} />
          </section>

        </div>
      </main>

      {/* Pied de page */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              {t('footer.title')}
            </p>
            <p className="text-xs mt-1">
              {t('footer.autoUpdate')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MarineDashboard;