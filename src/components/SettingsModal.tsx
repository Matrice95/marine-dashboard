'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wind, 
  Waves, 
  Eye, 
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
import { SettingsData, ThresholdConfig } from '@/hooks/useSettings';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: SettingsData) => void;
  currentSettings?: SettingsData;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentSettings
}) => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<SettingsData>(currentSettings || {} as SettingsData);
  const [activeTab, setActiveTab] = useState<keyof SettingsData>('windSpeed10m');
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
    if (currentSettings) {
      setSettings(currentSettings);
      setHasChanges(true);
    }
  };

  const handleSave = () => {
    onSave(settings);
    setHasChanges(false);
    onClose();
  };

  const getParameterConfig = (key: keyof SettingsData) => {
    const configs = {
      // Nouveaux paramètres de vent
      windSpeed10m: { icon: Wind, label: t('settings.parameterLabels.windSpeed10m'), color: 'blue' },
      windSpeed50m: { icon: Wind, label: t('settings.parameterLabels.windSpeed50m'), color: 'blue' },
      windGust10m: { icon: Activity, label: t('settings.parameterLabels.windGust10m'), color: 'indigo' },
      windGust50m: { icon: Activity, label: t('settings.parameterLabels.windGust50m'), color: 'indigo' },
      // Paramètres de vagues
      waveHeight: { icon: Waves, label: t('settings.parameterLabels.waveHeight'), color: 'cyan' },
      waveHeightMax: { icon: Waves, label: t('settings.parameterLabels.waveHeightMax'), color: 'cyan' },
      swellHeight: { icon: Waves, label: t('settings.parameterLabels.swellHeight'), color: 'teal' },
      windWaveHeight: { icon: Waves, label: t('settings.parameterLabels.windWaveHeight'), color: 'sky' },
      // Paramètres de courants
      currentSpeed: { icon: Navigation, label: t('settings.parameterLabels.currentSpeed'), color: 'green' },
      currentResidual: { icon: Navigation, label: t('settings.parameterLabels.currentResidual'), color: 'green' },
      currentTidal: { icon: Navigation, label: t('settings.parameterLabels.currentTidal'), color: 'emerald' },
      // Autres paramètres
      seaLevel: { icon: Gauge, label: t('settings.parameterLabels.seaLevel'), color: 'blue' },
      visibility: { icon: Eye, label: t('settings.parameterLabels.visibility'), color: 'purple' },
      fogRisk: { icon: Eye, label: t('settings.parameterLabels.fogRisk'), color: 'slate' },
      // Anciens paramètres pour compatibilité
      windSpeed: { icon: Wind, label: t('settings.parameterLabels.windSpeed'), color: 'blue' },
      windGust: { icon: Activity, label: t('settings.parameterLabels.windGust'), color: 'indigo' }
    };
    return configs[key] || { icon: AlertTriangle, label: key, color: 'gray' };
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
            {t('settings.subtitle')}
          </p>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar - Liste des paramètres */}
          <div className="w-1/3 bg-gray-50 border-r border-gray-200 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('settings.parameters')}</h3>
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
                          {t('settings.criticalThreshold')}: {config.critical} {config.unit}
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
                  {t('settings.subtitle')}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Seuils */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">{t('settings.thresholds')}</h4>
                  <div className="space-y-4">
                    {(['low', 'medium', 'high', 'critical'] as const).map((level) => (
                      <div key={level} className={`p-4 rounded-lg border ${getLevelColor(level)}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {getLevelIcon(level)}
                          <span className="font-bold text-black capitalize">
                            {t(`settings.levels.${level}`)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={currentParam[level]}
                            onChange={(e) => updateThreshold(activeTab, level, parseFloat(e.target.value) || 0)}
                            className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center font-bold text-black bg-white"
                          />
                          <span className="text-black font-semibold">{currentParam.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommandations */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-4">{t('settings.recommendations')}</h4>
                  <div className="space-y-4">
                    {(['low', 'medium', 'high', 'critical'] as const).map((level) => (
                      <div key={level} className={`p-4 rounded-lg border ${getLevelColor(level)}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {getLevelIcon(level)}
                          <span className="font-bold text-black capitalize">
                            {t(`settings.levels.${level}`)}
                          </span>
                        </div>
                        <textarea
                          value={currentParam.recommendations[level]}
                          onChange={(e) => updateRecommendation(activeTab, level, e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-lg text-sm resize-none font-medium text-black bg-white placeholder-gray-500"
                          rows={2}
                          placeholder={t('settings.enterRecommendation')}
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
            {t('settings.reset')}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {t('settings.cancel')}
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              {t('settings.save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};