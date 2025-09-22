'use client';

import { useState } from 'react';
import { fetchAllWeatherData, transformOpenMeteoData } from '@/services/openMeteoApi';

export default function DebugPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addLog = (message: string) => {
    console.log(message);
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testApiFlow = async () => {
    setIsLoading(true);
    setLogs([]);
    
    try {
      addLog('🔍 Début du test du flux API...');

      addLog('📡 Étape 1: Appel fetchAllWeatherData...');
      const rawData = await fetchAllWeatherData();
      
      addLog(`📦 Données reçues: marine=${!!rawData.marine}, weather=${!!rawData.weather}`);
      addLog(`📦 Marine time length: ${rawData.marine?.hourly?.time?.length || 'undefined'}`);
      addLog(`📦 Weather time length: ${rawData.weather?.hourly?.time?.length || 'undefined'}`);
      
      if (rawData.marine) {
        addLog(`📦 Marine keys: ${Object.keys(rawData.marine).join(', ')}`);
        if (rawData.marine.hourly) {
          addLog(`📦 Marine hourly keys: ${Object.keys(rawData.marine.hourly).join(', ')}`);
        }
      }
      
      if (rawData.weather) {
        addLog(`📦 Weather keys: ${Object.keys(rawData.weather).join(', ')}`);
        if (rawData.weather.hourly) {
          addLog(`📦 Weather hourly keys: ${Object.keys(rawData.weather.hourly).join(', ')}`);
        }
      }

      addLog('🔄 Étape 2: Appel transformOpenMeteoData...');
      addLog(`🔄 Paramètres: marine type=${typeof rawData.marine}, weather type=${typeof rawData.weather}`);
      
      const transformedData = transformOpenMeteoData({
        marine: rawData.marine,
        weather: rawData.weather
      });

      addLog('✅ Transformation réussie !');
      addLog(`✅ Wind data points: ${transformedData.wind?.length || 0}`);
      addLog(`✅ Wave data points: ${transformedData.waves?.length || 0}`);
      addLog(`✅ Current data points: ${transformedData.currents?.length || 0}`);

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      const errorStack = error instanceof Error ? error.stack : 'Pas de stack trace';
      addLog(`❌ ERREUR: ${errorMessage}`);
      addLog(`❌ Stack: ${errorStack}`);
      console.error('Erreur complète:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Debug API Marine Dashboard</h1>
      
      <button
        onClick={testApiFlow}
        disabled={isLoading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4 disabled:opacity-50"
      >
        {isLoading ? 'Test en cours...' : 'Tester le flux API'}
      </button>

      <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
        <h2 className="font-bold mb-2">Logs:</h2>
        {logs.length === 0 ? (
          <p className="text-gray-500">Aucun log. Cliquez sur &quot;Tester le flux API&quot; pour commencer.</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="text-sm font-mono mb-1">
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}