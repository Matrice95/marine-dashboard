'use client';

import { useState } from 'react';
import { fetchAllWeatherData, transformOpenMeteoData } from '@/services/openMeteoApi';

// Disable TypeScript checks for this verification page
/* eslint-disable @typescript-eslint/no-explicit-any */

export default function DataVerificationPage() {
  const [verificationResults, setVerificationResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const verifyDataSources = async () => {
    setIsLoading(true);
    setVerificationResults(null);
    
    try {
      console.log('🔍 Vérification des sources de données...');

      // 1. Récupérer les données brutes des APIs
      const rawData = await fetchAllWeatherData();
      
      // 2. Transformer les données
      const transformedData = transformOpenMeteoData({
        marine: rawData.marine,
        weather: rawData.weather
      });

      // 3. Analyser chaque section
      const verification = {
        timestamp: new Date().toISOString(),
        
        // Conditions météorologiques réelles
        weatherConditions: {
          source: "Météo-France API via Open-Meteo",
          dataPoints: transformedData.wind.length,
          firstEntry: {
            timestamp: transformedData.wind[0]?.timestamp,
            airTemperature: transformedData.wind[0]?.airTemperature,
            humidity: transformedData.wind[0]?.humidity,
            pressure: transformedData.wind[0]?.pressure,
            visibility: transformedData.wind[0]?.visibility
          },
          verified: !!(transformedData.wind[0]?.airTemperature && transformedData.wind[0]?.pressure)
        },

        // Données de vent
        windData: {
          source: "Météo-France API (wind_speed_10m, wind_speed_50m, wind_direction_10m, wind_direction_50m, wind_gusts_10m)",
          dataPoints: transformedData.wind.length,
          firstEntry: {
            timestamp: transformedData.wind[0]?.timestamp,
            windSpeed10m: transformedData.wind[0]?.windSpeed10m,
            windSpeed50m: transformedData.wind[0]?.windSpeed50m,
            windDirection10m: transformedData.wind[0]?.windDirection10m,
            windDirection50m: transformedData.wind[0]?.windDirection50m,
            windGust10m: transformedData.wind[0]?.windGust10m,
            windGust50m: transformedData.wind[0]?.windGust50m
          },
          hasRealWind50m: transformedData.wind.filter(d => d.windSpeed50m > 0).length,
          verified: !!(transformedData.wind[0]?.windSpeed10m && transformedData.wind[0]?.windDirection10m)
        },

        // Données de vagues
        waveData: {
          source: "Open-Meteo Marine API (wave_height, wave_direction, wave_period, wind_wave_*, swell_wave_*)",
          dataPoints: transformedData.waves.length,
          firstEntry: {
            timestamp: transformedData.waves[0]?.timestamp,
            significantHeight: transformedData.waves[0]?.significantHeight,
            maxHeight: transformedData.waves[0]?.maxHeight,
            waveDirection: transformedData.waves[0]?.waveDirection,
            wavePeriod: transformedData.waves[0]?.wavePeriod,
            windWaveHeight: transformedData.waves[0]?.windWaveHeight,
            windWaveDirection: transformedData.waves[0]?.windWaveDirection,
            swellHeight: transformedData.waves[0]?.swellHeight,
            swellDirection: transformedData.waves[0]?.swellDirection
          },
          verified: !!(transformedData.waves[0]?.significantHeight && transformedData.waves[0]?.waveDirection)
        },

        // Courants et marée
        currentData: {
          source: "Open-Meteo Marine API (ocean_current_velocity, ocean_current_direction)",
          dataPoints: transformedData.currents.length,
          firstEntry: {
            timestamp: transformedData.currents[0]?.timestamp,
            currentSpeed: transformedData.currents[0]?.currentSpeed,
            currentDirection: transformedData.currents[0]?.currentDirection,
            totalSpeed: transformedData.currents[0]?.totalSpeed,
            tidalComponent: transformedData.currents[0]?.tidalComponent,
            residualComponent: transformedData.currents[0]?.residualComponent
          },
          verified: !!(transformedData.currents[0]?.currentSpeed !== undefined && transformedData.currents[0]?.currentDirection !== undefined)
        },

        // Niveau d'eau
        waterLevelData: {
          source: "Open-Meteo Marine API (sea_level_height_msl) - VRAIES DONNÉES",
          dataPoints: transformedData.waterLevel.length,
          firstEntry: {
            timestamp: transformedData.waterLevel[0]?.timestamp,
            waterLevel: transformedData.waterLevel[0]?.waterLevel,
            heightAboveLAT: transformedData.waterLevel[0]?.heightAboveLAT,
            seaLevelMSL: transformedData.waterLevel[0]?.seaLevelMSL
          },
          verified: !!(transformedData.waterLevel[0]?.waterLevel !== undefined)
        },

        // Ensemble forecast - vent
        ensembleForecast: {
          source: "Météo-France API avec simulation d'incertitudes",
          dataPoints: transformedData.ensemble.length,
          firstEntry: {
            timestamp: transformedData.ensemble[0]?.timestamp,
            windSpeed10mMean: transformedData.ensemble[0]?.windSpeed10mMean,
            windSpeed50mMean: transformedData.ensemble[0]?.windSpeed50mMean,
            windDirectionMean: transformedData.ensemble[0]?.windDirectionMean,
            uncertainty5_95: transformedData.ensemble[0]?.uncertainty5_95,
            uncertainty25_75: transformedData.ensemble[0]?.uncertainty25_75,
            windDirectionUncertainty: transformedData.ensemble[0]?.windDirectionUncertainty
          },
          verified: !!(transformedData.ensemble[0]?.windSpeed10mMean !== undefined && transformedData.ensemble[0]?.windDirectionMean !== undefined)
        },

        // Sources API vérifiées
        apiSources: {
          marineAPI: {
            url: "https://marine-api.open-meteo.com/v1/marine",
            parameters: Object.keys(rawData.marine.hourly),
            dataCount: rawData.marine.hourly.time.length
          },
          weatherAPI: {
            url: "https://api.open-meteo.com/v1/meteofrance", 
            parameters: Object.keys(rawData.weather.hourly),
            dataCount: rawData.weather.hourly.time.length
          }
        }
      };

      setVerificationResults(verification);

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      setVerificationResults({ error: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Vérification des Sources de Données API</h1>
      
      <button
        onClick={verifyDataSources}
        disabled={isLoading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded mb-6 disabled:opacity-50"
      >
        {isLoading ? 'Vérification en cours...' : 'Vérifier les Sources de Données'}
      </button>

      {verificationResults && (
        <div className="space-y-6">
          {verificationResults.error ? (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <strong>Erreur:</strong> {verificationResults.error}
            </div>
          ) : (
            <>
              {/* Résumé des sources API */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h2 className="text-xl font-bold mb-3">📡 Sources API Vérifiées</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold">Marine API (Open-Meteo)</h3>
                    <p className="text-sm">Points de données: {verificationResults.apiSources.marineAPI.dataCount}</p>
                    <p className="text-xs text-gray-600">Paramètres: {verificationResults.apiSources.marineAPI.parameters.join(', ')}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold">Weather API (Météo-France)</h3>
                    <p className="text-sm">Points de données: {verificationResults.apiSources.weatherAPI.dataCount}</p>
                    <p className="text-xs text-gray-600">Paramètres: {verificationResults.apiSources.weatherAPI.parameters.join(', ')}</p>
                  </div>
                </div>
              </div>

              {/* Vérification des sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Conditions météorologiques */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.weatherConditions.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.weatherConditions.verified ? '✅' : '❌'} Conditions Météorologiques
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.weatherConditions.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.weatherConditions.dataPoints}</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Température: {verificationResults.weatherConditions.firstEntry.airTemperature}°C<br/>
                    Humidité: {verificationResults.weatherConditions.firstEntry.humidity}%<br/>
                    Pression: {verificationResults.weatherConditions.firstEntry.pressure}hPa<br/>
                    Visibilité: {verificationResults.weatherConditions.firstEntry.visibility}km
                  </div>
                </div>

                {/* Données de vent */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.windData.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.windData.verified ? '✅' : '❌'} Données de Vent
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.windData.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.windData.dataPoints}</p>
                  <p className="text-sm mb-2"><strong>Données vent 50m réelles:</strong> {verificationResults.windData.hasRealWind50m} points</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Vent 10m: {verificationResults.windData.firstEntry.windSpeed10m}kt<br/>
                    Vent 50m: {verificationResults.windData.firstEntry.windSpeed50m}kt<br/>
                    Direction 10m: {verificationResults.windData.firstEntry.windDirection10m}°<br/>
                    Direction 50m: {verificationResults.windData.firstEntry.windDirection50m}°
                  </div>
                </div>

                {/* Données de vagues */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.waveData.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.waveData.verified ? '✅' : '❌'} Données de Vagues
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.waveData.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.waveData.dataPoints}</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Hauteur significative: {verificationResults.waveData.firstEntry.significantHeight}m<br/>
                    Direction: {verificationResults.waveData.firstEntry.waveDirection}°<br/>
                    Période: {verificationResults.waveData.firstEntry.wavePeriod}s<br/>
                    Vagues de vent: {verificationResults.waveData.firstEntry.windWaveHeight}m<br/>
                    Houle: {verificationResults.waveData.firstEntry.swellHeight}m
                  </div>
                </div>

                {/* Courants et marée */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.currentData.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.currentData.verified ? '✅' : '❌'} Courants et Marée
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.currentData.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.currentData.dataPoints}</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Vitesse courant: {verificationResults.currentData.firstEntry.currentSpeed}m/s<br/>
                    Direction: {verificationResults.currentData.firstEntry.currentDirection}°<br/>
                    Composante tidale: {verificationResults.currentData.firstEntry.tidalComponent}m/s<br/>
                    Composante résiduelle: {verificationResults.currentData.firstEntry.residualComponent}m/s
                  </div>
                </div>

                {/* Niveau d'eau */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.waterLevelData.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.waterLevelData.verified ? '✅' : '❌'} Niveau d&apos;Eau - VRAIES DONNÉES API
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.waterLevelData.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.waterLevelData.dataPoints}</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Niveau MSL: {verificationResults.waterLevelData.firstEntry.seaLevelMSL}m<br/>
                    Niveau d&apos;eau: {verificationResults.waterLevelData.firstEntry.waterLevel}m<br/>
                    Hauteur au-dessus LAT: {verificationResults.waterLevelData.firstEntry.heightAboveLAT}m
                  </div>
                </div>

                {/* Ensemble forecast */}
                <div className={`p-4 rounded-lg border-2 ${verificationResults.ensembleForecast.verified ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h3 className="font-bold text-lg mb-2">
                    {verificationResults.ensembleForecast.verified ? '✅' : '❌'} Ensemble Forecast - Vent
                  </h3>
                  <p className="text-sm mb-2"><strong>Source:</strong> {verificationResults.ensembleForecast.source}</p>
                  <p className="text-sm mb-2"><strong>Points de données:</strong> {verificationResults.ensembleForecast.dataPoints}</p>
                  <div className="text-xs bg-white p-2 rounded">
                    <strong>Premier échantillon:</strong><br/>
                    Vent moyen 10m: {verificationResults.ensembleForecast.firstEntry.windSpeed10mMean}kt<br/>
                    Vent moyen 50m: {verificationResults.ensembleForecast.firstEntry.windSpeed50mMean}kt<br/>
                    Direction probable: {verificationResults.ensembleForecast.firstEntry.windDirectionMean}°<br/>
                    Incertitude 5-95%: [{verificationResults.ensembleForecast.firstEntry.uncertainty5_95?.[0]?.toFixed(1)}, {verificationResults.ensembleForecast.firstEntry.uncertainty5_95?.[1]?.toFixed(1)}]
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>Heure de vérification:</strong> {new Date(verificationResults.timestamp).toLocaleString()}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}