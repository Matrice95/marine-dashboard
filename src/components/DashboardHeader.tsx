'use client';

import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Download, 
  MapPin, 
  Clock,
  Calendar,
  FileText
} from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';

interface DashboardHeaderProps {
  platformName?: string;
  platformCoordinates?: { lat: number; lng: number };
  lastUpdate?: Date;
  onDownloadPDF?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  platformName = "CNR International (Côte d'Ivoire SARL)",
  platformCoordinates = { lat: 5.0333, lng: -4.4500 },
  lastUpdate,
  onDownloadPDF
}) => {
  const { t, language } = useTranslation();
  
  // État pour gérer la date côté client
  const [clientTime, setClientTime] = useState<Date | null>(null);
  
  useEffect(() => {
    setClientTime(new Date());
  }, []);
  
  const formatCoordinates = (lat: number, lng: number) => {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : (language === 'fr' ? 'O' : 'W');
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  };

  const formatLastUpdate = (date: Date) => {
    return date.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const generatePDFReport = () => {
    if (onDownloadPDF) {
      onDownloadPDF();
    } else {
      // Génération PDF des données météorologiques
      const element = document.createElement('a');
      const currentDate = clientTime || new Date();
      const reportContent = `
${t('app.title')} - ${t('header.dashboard.platform')}
${t('footer.title')}
${t('header.dashboard.lastUpdate')}: ${formatLastUpdate(currentDate)}
Position: ${formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}

[${language === 'fr' ? 'Ce serait un rapport PDF complet avec toutes les données météorologiques' : 'This would be a complete PDF report with all weather data'}]
      `;
      const file = new Blob([reportContent], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `${language === 'fr' ? 'rapport-meteo' : 'weather-report'}-${platformName.replace(/\s+/g, '-').toLowerCase()}-${currentDate.toISOString().split('T')[0]}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          
          {/* Section titre et sous-titre */}
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg p-2">
                <Cloud className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {t('header.dashboard.title')}
              </h1>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">{t('header.dashboard.platform')}</span>
                <span className="text-gray-400">•</span>
                <span className="text-sm">
                  {formatCoordinates(platformCoordinates.lat, platformCoordinates.lng)}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{t('header.dashboard.lastUpdate')}: {lastUpdate ? formatLastUpdate(lastUpdate) : (clientTime ? formatLastUpdate(clientTime) : '...')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section boutons et informations */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            
            {/* Indicateur de fraîcheur des données */}
            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-700 font-medium">
                  {t('header.dashboard.realTimeData')}
                </span>
              </div>
              <div className="text-xs text-green-600 mt-1">
                {t('header.dashboard.autoUpdate')}
              </div>
            </div>

            {/* Bouton Télécharger PDF */}
            <button
              onClick={generatePDFReport}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 group"
            >
              <Download className="w-5 h-5 group-hover:animate-bounce" />
              <span className="font-medium">{t('header.dashboard.downloadPDF')}</span>
            </button>
          </div>
        </div>

        {/* Barre de statut étendue */}
        <div className="mt-6 bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{t('header.dashboard.surveillancePeriod')}:</span>
              <span className="font-medium text-gray-800">5 {t('header.dashboard.days')}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{t('header.dashboard.dataType')}:</span>
              <span className="font-medium text-gray-800">{t('header.dashboard.ensembleForecast')}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{t('header.dashboard.timeResolution')}:</span>
              <span className="font-medium text-gray-800">{t('header.dashboard.hourly')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};