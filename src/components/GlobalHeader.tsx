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

interface GlobalHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
  alertLevel?: 'none' | 'low' | 'medium' | 'high' | 'critical';
  notificationCount?: number;
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  onRefresh,
  isRefreshing = false,
  alertLevel = 'low',
  notificationCount = 3
}) => {
  const { language, setLanguage, t } = useTranslation();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  const { settings, saveSettings } = useSettings();

  const handleSettingsSave = (newSettings: SettingsData) => {
    saveSettings(newSettings);
    setShowSettingsModal(false);
  };

  const languages = {
    fr: { label: languageNames.fr, flag: '🇫🇷' },
    en: { label: languageNames.en, flag: '🇬🇧' }
  };

  const getAlertConfig = (level: string) => {
    switch (level) {
      case 'none':
        return { color: 'bg-green-500', icon: CheckCircle, label: t('alerts.levels.none'), pulse: false };
      case 'low':
        return { color: 'bg-yellow-500', icon: AlertCircle, label: t('alerts.levels.low'), pulse: true };
      case 'medium':
        return { color: 'bg-orange-500', icon: AlertTriangle, label: t('alerts.levels.medium'), pulse: true };
      case 'high':
        return { color: 'bg-red-500', icon: AlertTriangle, label: t('alerts.levels.high'), pulse: true };
      case 'critical':
        return { color: 'bg-red-700', icon: XCircle, label: t('alerts.levels.critical'), pulse: true };
      default:
        return { color: 'bg-gray-500', icon: CheckCircle, label: 'Inconnu', pulse: false };
    }
  };

  const alert = getAlertConfig(alertLevel);
  const AlertIcon = alert.icon;

  const mockNotifications = [
    { id: 1, type: 'warning', message: 'Vent fort prévu dans 2h', time: '14:30' },
    { id: 2, type: 'info', message: 'Mise à jour des données', time: '14:15' },
    { id: 3, type: 'alert', message: 'Seuil de vague dépassé', time: '14:00' }
  ];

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
                <div className={`w-4 h-4 rounded-full ${alert.color} ${alert.pulse ? 'animate-pulse' : ''}`}></div>
                {alert.pulse && (
                  <div className={`absolute inset-0 w-4 h-4 rounded-full ${alert.color} animate-ping opacity-75`}></div>
                )}
              </div>
              <div className="text-white">
                <div className="flex items-center gap-2">
                  <AlertIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">{alert.label}</span>
                </div>
              </div>
            </div>

            {/* Cloche de notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-white hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Bell className="w-6 h-6" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </button>

              {/* Menu des notifications */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">{t('navigation.notifications')}</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {mockNotifications.map((notification) => (
                      <div key={notification.id} className="p-3 border-b border-gray-100 hover:bg-gray-50">
                        <div className="flex items-start space-x-3">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            notification.type === 'alert' ? 'bg-red-500' :
                            notification.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                          }`}></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-800">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 text-center">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      {t('navigation.seeAllNotifications')}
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