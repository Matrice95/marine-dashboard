'use client';

import React, { useState } from 'react';
import { 
  Bell, 
  Settings, 
  RefreshCw, 
  LogOut, 
  Globe, 
  ChevronDown,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { SettingsModal } from './SettingsModal';
import { useSettings, type SettingsData } from '@/hooks/useSettings';
import { useTranslation, type Language, languageNames } from '@/contexts/TranslationContext';
import { useDetailedAlerts } from '@/hooks/useRealTimeAlerts';

interface GlobalHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
  alertLevel?: 'none' | 'low' | 'medium' | 'high' | 'critical';
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  onRefresh,
  isRefreshing = false,
  alertLevel = 'low'
}) => {
  const { language, setLanguage, t } = useTranslation();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  const { settings, saveSettings } = useSettings();
  
  // Récupérer les alertes détaillées pour les notifications
  const { activeAlerts, groupedAlerts, hasCriticalAlerts, hasHighAlerts } = useDetailedAlerts();
  
  // Calculer le nombre total d'alertes actives
  const realNotificationCount = activeAlerts.length;
  
  // Déterminer si la cloche doit clignoter (alertes critiques ou élevées)
  const realShouldBlink = hasCriticalAlerts || hasHighAlerts;

  const handleSettingsSave = (newSettings: SettingsData) => {
    saveSettings(newSettings);
    setShowSettingsModal(false);
  };

  const languages = {
    fr: { label: languageNames.fr, flag: '🇫🇷' },
    en: { label: languageNames.en, flag: '🇬🇧' }
  };

  const getAlertConfig = (level: string) => {
    const baseConfig = {
      'none': { color: 'bg-green-500', icon: CheckCircle, label: t('alerts.levels.none'), pulse: false },
      'low': { color: 'bg-yellow-500', icon: AlertCircle, label: t('alerts.levels.low'), pulse: true },
      'medium': { color: 'bg-orange-500', icon: AlertTriangle, label: t('alerts.levels.medium'), pulse: true },
      'high': { color: 'bg-red-500', icon: AlertTriangle, label: t('alerts.levels.high'), pulse: true },
      'critical': { color: 'bg-red-700', icon: XCircle, label: t('alerts.levels.critical'), pulse: true }
    };

    const config = baseConfig[level as keyof typeof baseConfig] || baseConfig.none;
    
    // Ajouter animation plus intense pour les niveaux critiques
    const shouldBlinkNow = realShouldBlink && (level === 'high' || level === 'critical');
    
    return {
      ...config,
      pulse: config.pulse || shouldBlinkNow,
      extraClasses: shouldBlinkNow ? 'animate-bounce' : ''
    };
  };

  const alert = getAlertConfig(alertLevel);
  const AlertIcon = alert.icon;

  return (
    <header className="bg-gradient-to-r from-blue-900 via-blue-800 to-cyan-800 shadow-xl border-b-2 border-blue-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo et titre à gauche */}
          <div className="flex items-center space-x-4">
            <div className="bg-white rounded-lg p-2 shadow-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {t('app.title')}
              </h1>
              <p className="text-blue-200 text-sm">
                {t('app.subtitle')}
              </p>
            </div>
          </div>

          {/* Indicateur d'alerte et notifications au centre */}
          <div className="flex items-center space-x-6">
            {/* Indicateur d'alerte */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className={`w-4 h-4 rounded-full ${alert.color} ${alert.pulse ? 'animate-pulse' : ''} ${alert.extraClasses || ''}`}></div>
                {alert.pulse && (
                  <div className={`absolute inset-0 w-4 h-4 rounded-full ${alert.color} animate-ping opacity-75`}></div>
                )}
              </div>
              <div className="text-white">
                <div className="flex items-center gap-2">
                  <AlertIcon className={`w-4 h-4 ${alert.extraClasses || ''}`} />
                  <span className="text-sm font-medium">{alert.label}</span>
                </div>
              </div>
            </div>

            {/* Cloche de notifications avec animation */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 text-white hover:bg-blue-700 rounded-lg transition-colors ${
                  realNotificationCount > 0 && (hasCriticalAlerts || hasHighAlerts) ? 'animate-pulse' : ''
                }`}
              >
                <Bell className={`w-6 h-6 ${
                  realNotificationCount > 0 && realShouldBlink ? 'animate-bounce' : ''
                }`} />
                {realNotificationCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ${
                    realShouldBlink ? 'animate-ping' : 'animate-pulse'
                  }`}>
                    {realNotificationCount > 9 ? '9+' : realNotificationCount}
                  </span>
                )}
              </button>

              {/* Menu des notifications avec vraies alertes */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">{t('navigation.notifications')}</h3>
                    {realNotificationCount > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        {realNotificationCount} alerte{realNotificationCount > 1 ? 's' : ''} active{realNotificationCount > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {realNotificationCount === 0 ? (
                      <div className="p-8 text-center">
                        <div className="text-gray-400 mb-2">
                          <CheckCircle className="w-12 h-12 mx-auto opacity-50" />
                        </div>
                        <p className="text-gray-500 text-sm">Aucune alerte active</p>
                        <p className="text-gray-400 text-xs mt-1">Toutes les conditions sont normales</p>
                      </div>
                    ) : (
                      <div className="p-2">
                        {/* Alertes critiques en premier */}
                        {groupedAlerts.critical.map((alert, index) => (
                          <div key={`critical-${index}`} className="p-3 m-2 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-red-800">{alert.parameter}</span>
                                  <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">CRITIQUE</span>
                                </div>
                                <p className="text-sm text-red-700 mt-1">
                                  Valeur: {alert.value.toFixed(1)} {alert.unit}
                                </p>
                                <p className="text-xs text-red-600 mt-2">{alert.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {/* Alertes élevées */}
                        {groupedAlerts.high.map((alert, index) => (
                          <div key={`high-${index}`} className="p-3 m-2 bg-orange-50 border border-orange-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-orange-800">{alert.parameter}</span>
                                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">ÉLEVÉ</span>
                                </div>
                                <p className="text-sm text-orange-700 mt-1">
                                  Valeur: {alert.value.toFixed(1)} {alert.unit}
                                </p>
                                <p className="text-xs text-orange-600 mt-2">{alert.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {/* Alertes moyennes */}
                        {groupedAlerts.medium.map((alert, index) => (
                          <div key={`medium-${index}`} className="p-3 m-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-yellow-800">{alert.parameter}</span>
                                  <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">MOYEN</span>
                                </div>
                                <p className="text-sm text-yellow-700 mt-1">
                                  Valeur: {alert.value.toFixed(1)} {alert.unit}
                                </p>
                                <p className="text-xs text-yellow-600 mt-2">{alert.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {/* Alertes faibles */}
                        {groupedAlerts.low.map((alert, index) => (
                          <div key={`low-${index}`} className="p-3 m-2 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-blue-800">{alert.parameter}</span>
                                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">FAIBLE</span>
                                </div>
                                <p className="text-sm text-blue-700 mt-1">
                                  Valeur: {alert.value.toFixed(1)} {alert.unit}
                                </p>
                                <p className="text-xs text-blue-600 mt-2">{alert.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="p-3 text-center border-t border-gray-200">
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Fermer les notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contrôles à droite */}
          <div className="flex items-center space-x-3">
            {/* Sélecteur de langue */}
            <div className="relative">
              <button
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                className="flex items-center space-x-2 px-3 py-2 text-white hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm">{languages[language].flag}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {showLanguageMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  {Object.entries(languages).map(([code, lang]) => (
                    <button
                      key={code}
                      onClick={() => {
                        setLanguage(code as Language);
                        setShowLanguageMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 first:rounded-t-lg last:rounded-b-lg"
                    >
                      <span>{lang.flag}</span>
                      <span className="text-gray-800">{lang.label}</span>
                      {language === code && (
                        <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bouton Réglages */}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-2 text-white hover:bg-blue-700 rounded-lg transition-colors"
              title={t('navigation.settings')}
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Bouton Rafraîchissement */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 text-white hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
              title={t('navigation.refresh')}
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Bouton Déconnexion */}
            <button
              className="p-2 text-white hover:bg-blue-700 rounded-lg transition-colors"
              title={t('navigation.logout')}
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Barre d'alerte étendue si niveau critique */}
      {alertLevel === 'critical' && (
        <div className="bg-red-600 text-white py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2">
            <XCircle className="w-5 h-5 animate-pulse" />
            <span className="font-semibold">{t('alerts.criticalAlert')}</span>
            <span className="text-red-200">•</span>
            <span>{t('alerts.dangerousConditions')}</span>
          </div>
        </div>
      )}

      {/* Modal des réglages */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onSave={handleSettingsSave}
        currentSettings={settings}
      />
    </header>
  );
};