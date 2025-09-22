// Test pour reproduire l'erreur exacte de l'application

// Import des fonctions depuis le service
import { fetchAllWeatherData, transformOpenMeteoData } from './src/services/openMeteoApi.js';

async function testAppFlow() {
  console.log('🔍 Test du flux exact de l\'application...');

  try {
    console.log('\n=== Step 1: fetchAllWeatherData ===');
    const rawData = await fetchAllWeatherData();
    
    console.log('📦 Données brutes reçues:', {
      hasMarine: !!rawData.marine,
      hasWeather: !!rawData.weather,
      marineTimeLength: rawData.marine?.hourly?.time?.length || 0,
      weatherTimeLength: rawData.weather?.hourly?.time?.length || 0,
      rawDataStructure: {
        marineKeys: rawData.marine ? Object.keys(rawData.marine) : null,
        weatherKeys: rawData.weather ? Object.keys(rawData.weather) : null
      }
    });
    
    console.log('\n=== Step 2: Appel transformOpenMeteoData ===');
    console.log('🔄 Appel transformOpenMeteoData avec:', {
      marine: !!rawData.marine,
      weather: !!rawData.weather,
      marineType: typeof rawData.marine,
      weatherType: typeof rawData.weather
    });
    
    const transformedData = transformOpenMeteoData({
      marine: rawData.marine,
      weather: rawData.weather
    });

    console.log('\n=== Step 3: Résultat transformation ===');
    console.log('✅ Transformation réussie!');
    console.log('📊 Données transformées:', {
      hasWind: !!transformedData.wind,
      windLength: transformedData.wind?.length || 0,
      hasWaves: !!transformedData.waves,
      wavesLength: transformedData.waves?.length || 0,
      hasCurrents: !!transformedData.currents,
      currentsLength: transformedData.currents?.length || 0
    });

  } catch (error) {
    console.error('❌ Erreur reproduite:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
  }
}

// Lancer le test
testAppFlow();