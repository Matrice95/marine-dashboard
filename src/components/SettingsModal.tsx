'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wind, 
  Waves, 
  Thermometer, 
  Eye, 
  Droplets, 
  Gauge,
  Navigation,
  Activity,
  Save,
  RotateCcw,
  AlertTriangle,
  Info,
  CheckCircle
} from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';

interface ThresholdConfig {
  low: number;
  medium: number;
  high: number;
  critical: number;
  unit: string;
  recommendations: {
    low: string;
    medium: string;
    high: string;
    critical: string;
  };
}

interface SettingsData {
  windSpeed: ThresholdConfig;
  windGust: ThresholdConfig;
  waveHeight: ThresholdConfig;
  visibility: ThresholdConfig;
  currentSpeed: ThresholdConfig;
  seaTemperature: ThresholdConfig;
  airTemperature: ThresholdConfig;
  humidity: ThresholdConfig;
  pressure: ThresholdConfig;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: SettingsData) => void;
  currentSettings?: SettingsData;
}

const defaultSettings: SettingsData = {
  windSpeed: {
    low: 10, medium: 20, high: 30, critical: 40,
    unit: 'kt',
    recommendations: {
      low: 'Conditions normales - Navigation sécurisée',
      medium: 'Attention - Surveiller les conditions',
      high: 'Vigilance renforcée - Limiter les activités extérieures',
      critical: 'DANGER - Évacuation recommandée'
    }
  },
  windGust: {
    low: 15, medium: 25, high: 35, critical: 45,
    unit: 'kt',
    recommendations: {
      low: 'Rafales modérées - Pas de restriction',
      medium: 'Rafales notables - Prudence sur les ponts',
      high: 'Rafales dangereuses - Éviter les zones exposées',
      critical: 'Rafales extrêmes - Confinement obligatoire'
    }
  },
  waveHeight: {
    low: 1, medium: 2, high: 3, critical: 4,
    unit: 'm',
    recommendations: {
      low: 'Mer calme - Toutes activités autorisées',
      medium: 'Mer agitée - Prudence lors des transferts',
      high: 'Mer forte - Suspendre les opérations sensibles',
      critical: 'Mer très forte - Arrêt de toutes activités'
    }
  },
  visibility: {
    low: 10, medium: 5, high: 2, critical: 1,
    unit: 'km',
    recommendations: {
      low: 'Visibilité excellente - Pas de restriction',
      medium: 'Visibilité réduite - Renforcer la veille',
      high: 'Visibilité faible - Navigation assistée uniquement',
      critical: 'Visibilité nulle - Arrêt de la navigation'
    }
  },
  currentSpeed: {
    low: 1, medium: 2, high: 3, critical: 4,
    unit: 'kt',
    recommendations: {
      low: 'Courants faibles - Navigation normale',
      medium: 'Courants modérés - Adapter la trajectoire',
      high: 'Courants forts - Prudence extrême',
      critical: 'Courants dangereux - Éviter les manœuvres'
    }
  },
  seaTemperature: {
    low: 15, medium: 10, high: 5, critical: 0,
    unit: '°C',
    recommendations: {
      low: 'Température normale - Pas de précaution spéciale',
      medium: 'Eau froide - Équipements de protection',
      high: 'Eau très froide - Limitation du temps d\'exposition',
      critical: 'Eau glaciale - Interdiction de mise à l\'eau'
    }
  },
  airTemperature: {
    low: 35, medium: 40, high: 45, critical: 50,
    unit: '°C',
    recommendations: {
      low: 'Température acceptable - Surveillance hydratation',
      medium: 'Forte chaleur - Pauses fréquentes',
      high: 'Chaleur excessive - Travail par rotation',
      critical: 'Canicule - Arrêt des travaux extérieurs'
    }
  },
  humidity: {
    low: 30, medium: 70, high: 85, critical: 95,
    unit: '%',
    recommendations: {
      low: 'Air sec - Risque de déshydratation',
      medium: 'Humidité normale - Confort acceptable',
      high: 'Forte humidité - Inconfort, réduire l\'effort',
      critical: 'Humidité extrême - Risque de coup de chaleur'
    }
  },
  pressure: {
    low: 1000, medium: 980, high: 960, critical: 940,
    unit: 'hPa',
    recommendations: {
      low: 'Pression stable - Conditions météo favorables',
      medium: 'Baisse de pression - Surveiller l\'évolution',
      high: 'Forte baisse - Tempête probable',
      critical: 'Effondrement - Cyclone imminent'
    }
  }
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentSettings
}) => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<SettingsData>(currentSettings || defaultSettings);
  const [activeTab, setActiveTab] = useState<keyof SettingsData>('windSpeed');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (currentSettings) {
      setSettings(currentSettings);
    }
  }, [currentSettings]);

  const updateThreshold = (
    parameter: keyof SettingsData,
    level: keyof ThresholdConfig['recommendations'],
    value: number
  ) => {
    setSettings(prev => ({
      ...prev,
      [parameter]: {
        ...prev[parameter],
        [level]: value
      }
    }));
    setHasChanges(true);
  };

  const updateRecommendation = (
    parameter: keyof SettingsData,
    level: keyof ThresholdConfig['recommendations'],
    text: string
  ) => {
    setSettings(prev => ({
      ...prev,
      [parameter]: {
        ...prev[parameter],
        recommendations: {
          ...prev[parameter].recommendations,
          [level]: text
        }
      }
    }));
    setHasChanges(true);
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(settings);
    setHasChanges(false);
    onClose();
  };

  const getParameterConfig = (key: keyof SettingsData) => {
    const configs = {
      windSpeed: { icon: Wind, label: 'Vitesse du vent', color: 'blue' },
      windGust: { icon: Activity, label: 'Rafales', color: 'indigo' },
      waveHeight: { icon: Waves, label: 'Hauteur des vagues', color: 'cyan' },
      visibility: { icon: Eye, label: 'Visibilité', color: 'purple' },
      currentSpeed: { icon: Navigation, label: 'Vitesse des courants', color: 'green' },
      seaTemperature: { icon: Thermometer, label: 'Température mer', color: 'blue' },
      airTemperature: { icon: Thermometer, label: 'Température air', color: 'orange' },
      humidity: { icon: Droplets, label: 'Humidité', color: 'teal' },
      pressure: { icon: Gauge, label: 'Pression', color: 'gray' }
    };
    return configs[key];
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'border-green-300 bg-green-50';
      case 'medium': return 'border-yellow-300 bg-yellow-50';
      case 'high': return 'border-orange-300 bg-orange-50';
      case 'critical': return 'border-red-300 bg-red-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'medium': return <Info className="w-4 h-4 text-yellow-600" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return null;
    }
  };

  if (!isOpen) return null;

  const currentParam = settings[activeTab];
  const paramConfig = getParameterConfig(activeTab);
  const ParamIcon = paramConfig.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* En-tête */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 flex-shrink-0">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <div className="bg-white bg-opacity-20 rounded-lg p-2">
                <AlertTriangle className="w-6 h-6" />
              </div>
                            {t('settings.title')}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="mt-2 text-blue-100">
            Configurez les valeurs seuils et les recommandations pour chaque paramètre météorologique
          </p>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar - Liste des paramètres */}
          <div className="w-1/3 bg-gray-50 border-r border-gray-200 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Paramètres</h3>
              <div className="space-y-2">
                {Object.entries(settings).map(([key, config]) => {
                  const paramConfig = getParameterConfig(key as keyof SettingsData);
                  const ParamIcon = paramConfig.icon;
                  
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveTab(key as keyof SettingsData)}
                      className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${
                        activeTab === key
                          ? 'bg-blue-100 border border-blue-300 text-blue-800'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <ParamIcon className="w-5 h-5" />
                      <div>
                        <div className="font-medium">{paramConfig.label}</div>
                        <div className="text-sm opacity-75">
                          Seuil critique: {config.critical} {config.unit}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <ParamIcon className="w-6 h-6 text-blue-600" />
                  {paramConfig.label}
                </h3>
                <p className="text-gray-600 mt-1">
                  Configurez les seuils et recommandations pour ce paramètre
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Seuils */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">Valeurs Seuils</h4>
                  <div className="space-y-4">
                    {(['low', 'medium', 'high', 'critical'] as const).map((level) => (
                      <div key={level} className={`p-4 rounded-lg border ${getLevelColor(level)}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {getLevelIcon(level)}
                          <span className="font-medium capitalize">
                            {level === 'low' ? 'Faible' : 
                             level === 'medium' ? 'Modéré' :
                             level === 'high' ? 'Élevé' : 'Critique'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={currentParam[level]}
                            onChange={(e) => updateThreshold(activeTab, level, parseFloat(e.target.value) || 0)}
                            className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center"
                          />
                          <span className="text-gray-600">{currentParam.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommandations */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">Recommandations</h4>
                  <div className="space-y-4">
                    {(['low', 'medium', 'high', 'critical'] as const).map((level) => (
                      <div key={level} className={`p-4 rounded-lg border ${getLevelColor(level)}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {getLevelIcon(level)}
                          <span className="font-medium capitalize">
                            {level === 'low' ? 'Faible' : 
                             level === 'medium' ? 'Modéré' :
                             level === 'high' ? 'Élevé' : 'Critique'}
                          </span>
                        </div>
                        <textarea
                          value={currentParam.recommendations[level]}
                          onChange={(e) => updateRecommendation(activeTab, level, e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-lg text-sm resize-none"
                          rows={2}
                          placeholder="Entrez la recommandation..."
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pied de page */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-200 flex-shrink-0">
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};