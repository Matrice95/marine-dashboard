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
import { PDFBulletinModal } from '@/components/PDFBulletinModal';
import { useWeatherData, triggerGlobalRefresh } from '@/hooks/useWeatherData';
import { useRealTimeAlerts } from '@/hooks/useRealTimeAlerts';
import { useTranslation } from '@/contexts/TranslationContext';
import { AlertTriangle } from 'lucide-react';

const MarineDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { data: weatherData, loading, error, lastUpdate } = useWeatherData();
  
  // État pour la modal PDF
  const [showPDFModal, setShowPDFModal] = useState(false);
  
  // État d'hydratation pour éviter les erreurs SSR/Client
  const [isHydrated, setIsHydrated] = useState(false);
  
  // Utiliser les alertes temps réel au lieu de l'ancien système
  const { globalLevel: alertLevel } = useRealTimeAlerts();

  // Effet pour marquer l'hydratation comme terminée
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Fonction de rafraîchissement manual des données
  const refreshData = async () => {
    console.log('🔄 Rafraîchissement manuel des données...');
    console.log('🌊 Forçage d\'une nouvelle récupération API...');
    triggerGlobalRefresh();
  };

  // Affichage de base pendant l'hydratation
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('dashboard.loadingWeather')}</p>
          <p className="text-sm text-gray-500 mt-2">Open-Meteo API • Côte d&apos;Ivoire</p>
        </div>
      </div>
    );
  }

  // Composant de chargement (après hydratation)
  if (loading && !weatherData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('header.dashboard.loadingData')}</p>
          <p className="text-sm text-gray-500 mt-2">Open-Meteo API • Côte d&apos;Ivoire</p>
        </div>
      </div>
    );
  }

  // Composant d'erreur
  if (error && !weatherData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertTriangle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">{t('dashboard.connectionError')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('dashboard.retry')}
          </button>
        </div>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('dashboard.loadingWeather')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
      {/* En-tête globale MarineWatch Pro */}
      <GlobalHeader 
        onRefresh={refreshData}
        isRefreshing={loading}
        alertLevel={alertLevel}
      />

      {/* En-tête du tableau de bord */}
      <DashboardHeader 
        platformName="CNR International (Côte d'Ivoire SARL)"
        platformCoordinates={{ lat: 5.0333, lng: -4.4500 }}
        lastUpdate={lastUpdate || undefined}
        onDownloadPDF={() => setShowPDFModal(true)}
      />

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          
          {/* Section 0: Données en Temps Réel */}
          <RealTimeWeatherCard />
          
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

      {/* Modal PDF */}
      {weatherData && (
        <PDFBulletinModal
          isOpen={showPDFModal}
          onClose={() => setShowPDFModal(false)}
          weatherData={weatherData}
          platformName="CNR International (Côte d'Ivoire SARL)"
          platformCoordinates={{ lat: 5.0333, lng: -4.4500 }}
        />
      )}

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