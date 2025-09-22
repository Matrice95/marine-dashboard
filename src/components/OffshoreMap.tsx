'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import { 
  MapPin, 
  Layers, 
  Wind, 
  Waves, 
  Thermometer, 
  Eye, 
  Droplets, 
  Gauge,
  Navigation,
  Activity,
  Map
} from 'lucide-react';
import { MarineWeatherData } from '@/types/weather';
import { useTranslation } from '@/contexts/TranslationContext';

// Import dynamique de Leaflet pour éviter les erreurs SSR
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface OffshoreMapProps {
  data: MarineWeatherData;
  className?: string;
}

interface PlatformPosition {
  lat: number;
  lng: number;
  name: string;
  type: string;
}

type MapLayer = 'osm' | 'satellite';

export const OffshoreMap: React.FC<OffshoreMapProps> = ({ data, className = '' }) => {
  const { t } = useTranslation();
  const [isLoaded, setIsLoaded] = useState(false);
  const [customIcon, setCustomIcon] = useState<L.DivIcon | null>(null);
  const [activeLayer, setActiveLayer] = useState<MapLayer>('osm');

  // Position de la plateforme offshore (Côte d'Ivoire) - Coordonnées GPS précises
  const platformPosition: PlatformPosition = {
    lat: 5.0333,
    lng: -4.4500,
    name: 'CNR International (Côte d\'Ivoire SARL)',
    type: t('map.popup.type')
  };

  // Récupérer les dernières données météo
  const latestWind = data.wind[data.wind.length - 1];
  const latestWaves = data.waves[data.waves.length - 1];
  const latestCurrents = data.currents[data.currents.length - 1];

  // Données simulées supplémentaires
  const additionalData = {
    seaTemperature: (18 + Math.random() * 4).toFixed(1),
    airTemperature: (20 + Math.random() * 6).toFixed(1),
    visibility: (8 + Math.random() * 7).toFixed(1),
    humidity: (60 + Math.random() * 30).toFixed(0),
    pressure: (1010 + Math.random() * 20).toFixed(0)
  };

  useEffect(() => {
    // Charger Leaflet côté client uniquement
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        // Créer une icône personnalisée pour la plateforme
        const icon = L.divIcon({
          className: 'custom-platform-marker',
          html: `
            <div style="
              background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
              border: 3px solid white;
              border-radius: 50%;
              width: 30px;
              height: 30px;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 4px 12px rgba(0,0,0,0.3);
              animation: pulse 2s infinite;
            ">
              <div style="
                width: 8px;
                height: 8px;
                background: white;
                border-radius: 50%;
              "></div>
            </div>
            <style>
              @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
              }
            </style>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -15]
        });

        setCustomIcon(icon);
        setIsLoaded(true);
      });
    }
  }, []);

  const getMapUrl = (layer: MapLayer) => {
    switch (layer) {
      case 'osm':
        return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      case 'satellite':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      default:
        return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    }
  };

  const getMapAttribution = (layer: MapLayer) => {
    switch (layer) {
      case 'osm':
        return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
      case 'satellite':
        return '&copy; <a href="https://www.esri.com/">Esri</a>';
      default:
        return '';
    }
  };

  if (!isLoaded) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement de la carte...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-lg p-2">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            {t('map.title')}
          </h2>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <Layers className="w-4 h-4" />
                        {t('map.interactiveMaps')}
          </div>
        </div>
        <p className="text-gray-600 mt-2">
          {t('map.subtitle')}
        </p>
      </div>

      {/* Contrôles de couches personnalisés */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveLayer('osm')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeLayer === 'osm'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <Map className="w-4 h-4 inline mr-2" />
          {t('map.layers.openStreetMap')}
        </button>
        <button
          onClick={() => setActiveLayer('satellite')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeLayer === 'satellite'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <Layers className="w-4 h-4 inline mr-2" />
          {t('map.layers.satellite')}
        </button>
      </div>

      <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-300">
        <MapContainer
          center={[platformPosition.lat, platformPosition.lng]}
          zoom={9}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution={getMapAttribution(activeLayer)}
            url={getMapUrl(activeLayer)}
          />

          {customIcon && (
            <Marker position={[platformPosition.lat, platformPosition.lng]} icon={customIcon}>
              <Popup maxWidth={400} className="custom-popup">
                <div className="p-4 min-w-[350px]">
                  <div className="mb-4 border-b border-gray-200 pb-3">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      {platformPosition.name}
                    </h3>
                    <p className="text-sm text-gray-600">{platformPosition.type}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      📍 {platformPosition.lat.toFixed(4)}°N, {Math.abs(platformPosition.lng).toFixed(4)}°O
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Wind className="w-4 h-4 text-blue-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.wind')}</div>
                          <div className="text-xs text-gray-600">
                            {latestWind.windSpeed10m.toFixed(1)} kt
                          </div>
                          <div className="text-xs text-gray-500">
                            {latestWind.windDirection}°
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Waves className="w-4 h-4 text-cyan-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.waves')}</div>
                          <div className="text-xs text-gray-600">
                            {latestWaves.significantHeight.toFixed(1)} m
                          </div>
                          <div className="text-xs text-gray-500">
                            {t('map.popup.period')}: {latestWaves.wavePeriod.toFixed(1)}s
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Thermometer className="w-4 h-4 text-orange-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.temperature')}</div>
                          <div className="text-xs text-gray-600">
                            {t('map.popup.air')}: {additionalData.airTemperature}°C
                          </div>
                          <div className="text-xs text-gray-500">
                            {t('map.popup.sea')}: {additionalData.seaTemperature}°C
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-purple-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.visibility')}</div>
                          <div className="text-xs text-gray-600">
                            {additionalData.visibility} km
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.humidity')}</div>
                          <div className="text-xs text-gray-600">
                            {additionalData.humidity}%
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-indigo-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.pressure')}</div>
                          <div className="text-xs text-gray-600">
                            {additionalData.pressure} hPa
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Navigation className="w-4 h-4 text-green-600" />
                        <div>
                          <div className="text-sm font-medium">{t('map.popup.currents')}</div>
                          <div className="text-xs text-gray-600">
                            {(latestCurrents.totalSpeed * 1.943844).toFixed(1)} kt
                          </div>
                          <div className="text-xs text-gray-500">
                            {latestCurrents.currentDirection}°
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 text-center">
                      {t('map.popup.lastUpdate')}: {new Date(latestWind.timestamp).toLocaleString('fr-FR')}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Informations de navigation */}
      <div className="mt-4 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-gray-800">{t('map.info.position')}:</span>
            <span className="text-gray-700">
              {platformPosition.lat.toFixed(4)}°N, {Math.abs(platformPosition.lng).toFixed(4)}°O
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-green-600" />
            <span className="font-semibold text-gray-800">{t('map.info.controls')}:</span>
            <span className="text-gray-700">
              {t('map.info.useLayerSelector')}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-600" />
            <span className="font-semibold text-gray-800">{t('map.info.data')}:</span>
            <span className="text-gray-700">
              {t('map.info.clickMarker')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};