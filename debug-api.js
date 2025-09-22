// Script de debug pour identifier l'erreur "Cannot read properties of undefined"

async function testApiCalls() {
  console.log('🔍 Test des appels API...');

  try {
    // Test API Marine
    console.log('\n=== Test API Marine ===');
    const marineUrl = "https://marine-api.open-meteo.com/v1/marine?latitude=5.0333&longitude=-4.4500&hourly=wave_height,wave_direction,wave_period,wave_direction,wind_wave_height,wind_wave_direction,wind_wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,ocean_current_velocity,ocean_current_direction,sea_surface_temperature&forecast_days=5&timezone=Africa/Abidjan";
    
    const marineResponse = await fetch(marineUrl);
    const marineData = await marineResponse.json();
    
    console.log('📊 Marine Response Status:', marineResponse.status);
    console.log('📊 Marine Data Keys:', Object.keys(marineData));
    console.log('📊 Marine Hourly Keys:', marineData.hourly ? Object.keys(marineData.hourly) : 'NO HOURLY');
    console.log('📊 Marine Time Length:', marineData.hourly?.time?.length || 'NO TIME');
    console.log('📊 Marine First Time:', marineData.hourly?.time?.[0] || 'NO FIRST TIME');

    // Test API Météo-France
    console.log('\n=== Test API Météo-France ===');
    const weatherUrl = "https://api.open-meteo.com/v1/meteofrance?latitude=5.0333&longitude=-4.4500&hourly=temperature_2m,relative_humidity_2m,surface_pressure,visibility,wind_speed_10m,wind_speed_50m,wind_direction_10m,wind_direction_50m,wind_gusts_10m&forecast_days=5&timezone=Africa/Abidjan";
    
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();
    
    console.log('📊 Weather Response Status:', weatherResponse.status);
    console.log('📊 Weather Data Keys:', Object.keys(weatherData));
    console.log('📊 Weather Hourly Keys:', weatherData.hourly ? Object.keys(weatherData.hourly) : 'NO HOURLY');
    console.log('📊 Weather Time Length:', weatherData.hourly?.time?.length || 'NO TIME');
    console.log('📊 Weather First Time:', weatherData.hourly?.time?.[0] || 'NO FIRST TIME');

    // Test de transformation simplifiée
    console.log('\n=== Test de transformation ===');
    
    if (!marineData.hourly?.time || !weatherData.hourly?.time) {
      console.error('❌ Problème: données hourly.time manquantes');
      console.log('Marine hourly.time exists:', !!marineData.hourly?.time);
      console.log('Weather hourly.time exists:', !!weatherData.hourly?.time);
      return;
    }

    const minLength = Math.min(marineData.hourly.time.length, weatherData.hourly.time.length);
    console.log('📊 Longueur minimale pour transformation:', minLength);

    // Test d'accès à l'index 0
    console.log('\n=== Test accès index 0 ===');
    console.log('Marine time[0]:', marineData.hourly.time[0]);
    console.log('Weather time[0]:', weatherData.hourly.time[0]);
    console.log('Marine wave_height[0]:', marineData.hourly.wave_height?.[0]);
    console.log('Weather wind_speed_10m[0]:', weatherData.hourly.wind_speed_10m?.[0]);

    console.log('✅ Test terminé avec succès');

  } catch (error) {
    console.error('❌ Erreur pendant le test:', error);
  }
}

// Lancer le test
testApiCalls();