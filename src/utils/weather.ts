// Utilitaires pour la conversion d'unités et formatage

import { WindData, WaveData, CurrentData, WaterLevelData, EnsembleForecast } from '@/types/weather';

export class WeatherUtils {
  // Conversion de nœuds vers m/s
  static knotsToMs(knots: number): number {
    return knots * 0.514444;
  }

  // Conversion de m/s vers nœuds
  static msToKnots(ms: number): number {
    return ms / 0.514444;
  }

  // Conversion de mètres vers pieds
  static metersToFeet(meters: number): number {
    return meters * 3.28084;
  }

  // Conversion de pieds vers mètres
  static feetToMeters(feet: number): number {
    return feet / 3.28084;
  }

  // Formatage de la direction du vent en texte
  static windDirectionToText(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  // Génération des couleurs pour les graphiques
  static getWindSpeedColor(speed: number): string {
    if (speed < 10) return '#22c55e'; // vert
    if (speed < 20) return '#eab308'; // jaune
    if (speed < 30) return '#f97316'; // orange
    return '#ef4444'; // rouge
  }

  static getWaveHeightColor(height: number): string {
    if (height < 1) return '#3b82f6'; // bleu clair
    if (height < 2) return '#1d4ed8'; // bleu
    if (height < 4) return '#7c3aed'; // violet
    return '#dc2626'; // rouge
  }

  // Génération de données de test
  static generateMockWindData(days: number = 5): WindData[] {
    const data = [];
    const now = new Date();
    // Commencer à partir de minuit du jour actuel
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    for (let day = 0; day < days; day++) {
      for (const hour of [0, 6, 12, 18]) {
        const timestamp = new Date(startOfDay.getTime() + day * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);
        const timeIndex = day * 4 + hour / 6; // Index pour les patterns
        
        data.push({
          timestamp: timestamp.toISOString(),
          windSpeed10m: 8 + Math.random() * 15 + Math.sin(timeIndex / 8) * 5,
          windGust10m: 12 + Math.random() * 20 + Math.sin(timeIndex / 8) * 7,
          windSpeed50m: 10 + Math.random() * 18 + Math.sin(timeIndex / 8) * 6,
          windGust50m: 15 + Math.random() * 25 + Math.sin(timeIndex / 8) * 8,
          windDirection: 180 + Math.sin(timeIndex / 4) * 60 + Math.random() * 40
        });
      }
    }
    
    return data;
  }

  static generateMockWaveData(days: number = 5): WaveData[] {
    const data = [];
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    for (let day = 0; day < days; day++) {
      for (const hour of [0, 6, 12, 18]) {
        const timestamp = new Date(startOfDay.getTime() + day * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);
        const timeIndex = day * 4 + hour / 6;
        const baseHeight = 1.5 + Math.sin(timeIndex / 12) * 0.8;
        
        data.push({
          timestamp: timestamp.toISOString(),
          significantHeight: baseHeight + Math.random() * 0.5,
          maxHeight: (baseHeight + Math.random() * 0.5) * 1.6,
          swellHeight: baseHeight * 0.7 + Math.random() * 0.3,
          windWaveHeight: baseHeight * 0.4 + Math.random() * 0.2,
          waveDirection: 200 + Math.sin(timeIndex / 6) * 40 + Math.random() * 30,
          wavePeriod: 8 + Math.random() * 4 + Math.sin(timeIndex / 9) * 2
        });
      }
    }
    
    return data;
  }

  static generateMockCurrentData(days: number = 5): CurrentData[] {
    const data = [];
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    for (let day = 0; day < days; day++) {
      for (const hour of [0, 6, 12, 18]) {
        const timestamp = new Date(startOfDay.getTime() + day * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);
        const timeIndex = day * 4 + hour / 6;
        const tidalComponent = 0.3 + Math.sin(timeIndex / 2) * 0.25; // cycle de marée plus rapide
        const residualComponent = 0.1 + Math.random() * 0.15;
        
        data.push({
          timestamp: timestamp.toISOString(),
          totalSpeed: tidalComponent + residualComponent + Math.random() * 0.1,
          residualComponent,
          tidalComponent,
          currentDirection: 135 + Math.sin(timeIndex / 6) * 45 + Math.random() * 30
        });
      }
    }
    
    return data;
  }

  static generateMockWaterLevelData(days: number = 5): WaterLevelData[] {
    const data = [];
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    for (let day = 0; day < days; day++) {
      for (const hour of [0, 6, 12, 18]) {
        const timestamp = new Date(startOfDay.getTime() + day * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);
        const timeIndex = day * 4 + hour / 6;
        // Cycle de marée semi-diurne (2 marées par jour)
        const tideLevel = 1.8 + Math.sin(timeIndex / 2) * 1.2 + Math.cos(timeIndex / 2) * 0.3;
        
        data.push({
          timestamp: timestamp.toISOString(),
          heightAboveLAT: Math.max(0.2, tideLevel + Math.random() * 0.1)
        });
      }
    }
    
    return data;
  }

  static generateMockEnsembleData(days: number = 5): EnsembleForecast[] {
    const data = [];
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    for (let day = 0; day < days; day++) {
      for (const hour of [0, 6, 12, 18]) {
        const timestamp = new Date(startOfDay.getTime() + day * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);
        const timeIndex = day * 4 + hour / 6;
        const meanSpeed = 15 + Math.sin(timeIndex / 8) * 8 + Math.random() * 3;
        const uncertainty = 3 + Math.random() * 4;
        
        data.push({
          timestamp: timestamp.toISOString(),
          windSpeed50mMean: meanSpeed,
          uncertainty5_95: [meanSpeed - uncertainty * 2, meanSpeed + uncertainty * 2] as [number, number],
          uncertainty25_75: [meanSpeed - uncertainty, meanSpeed + uncertainty] as [number, number],
          windDirectionMean: 220 + Math.sin(timeIndex / 4) * 60 + Math.random() * 40,
          windDirectionUncertainty: [-25 - Math.random() * 15, 25 + Math.random() * 15] as [number, number]
        });
      }
    }
    
    return data;
  }
}