// Utilitaires pour la conversion d'unités et formatage

export class WeatherUtils {
  // Conversion de km/h vers m/s (unité API Open-Meteo → unité SI)
  static kmhToMs(kmh: number): number {
    return kmh / 3.6;
  }

  // Conversion de m/s vers km/h
  static msToKmh(ms: number): number {
    return ms * 3.6;
  }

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
}