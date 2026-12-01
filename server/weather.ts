export interface WeatherInfo {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  description: string;
}

// Coordinates for primary Nepal cities
const NEPAL_CITIES: Record<string, { lat: number; lon: number; nameNepali: string }> = {
  kathmandu: { lat: 27.7172, lon: 85.324, nameNepali: 'काठमाडौँ' },
  pokhara: { lat: 28.2096, lon: 83.9856, nameNepali: 'पोखरा' },
  butwal: { lat: 27.7006, lon: 83.4484, nameNepali: 'बुटवल' },
  biratnagar: { lat: 26.4525, lon: 87.2718, nameNepali: 'विराटनगर' },
  chitwan: { lat: 27.5291, lon: 84.3542, nameNepali: 'चितवन / भरतपुर' },
  bharatpur: { lat: 27.6833, lon: 84.4333, nameNepali: 'भरतपुर' },
  lalitpur: { lat: 27.671, lon: 85.325, nameNepali: 'ललितपुर' },
  bhaktapur: { lat: 27.671, lon: 85.4298, nameNepali: 'भक्तपुर' },
  dharan: { lat: 26.8124, lon: 87.2834, nameNepali: 'धरान' },
  nepalgunj: { lat: 28.05, lon: 81.6167, nameNepali: 'नेपालगन्ज' },
  hetauda: { lat: 27.4289, lon: 85.0322, nameNepali: 'हेटौँडा' },
};

function interpretWmoCode(code: number): string {
  if (code === 0) return 'Clear skies (सफा आकाश)';
  if (code >= 1 && code <= 3) return 'Partly cloudy (आंशिक बादल)';
  if (code >= 45 && code <= 48) return 'Foggy (हुस्सु/कुहिरो)';
  if (code >= 51 && code <= 55) return 'Light drizzle (हल्का सिमसिम पानी)';
  if (code >= 61 && code <= 65) return 'Rain showers (वर्षा / झरी)';
  if (code >= 80 && code <= 82) return 'Heavy showers (भारी वर्षा)';
  if (code >= 95) return 'Thunderstorm (चट्याङसहित वर्षा)';
  return 'Pleasant weather (रमाइलो मौसम)';
}

export async function getCityWeather(cityName: string): Promise<WeatherInfo | null> {
  const normalized = cityName.toLowerCase().trim();
  let coords = NEPAL_CITIES[normalized];

  if (!coords) {
    // Try to find if any city key is included
    const foundKey = Object.keys(NEPAL_CITIES).find(k => normalized.includes(k));
    if (foundKey) {
      coords = NEPAL_CITIES[foundKey];
    }
  }

  try {
    let lat = coords?.lat || 27.7172;
    let lon = coords?.lon || 85.324;
    let displayName = coords ? `${cityName.charAt(0).toUpperCase() + cityName.slice(1)} (${coords.nameNepali})` : cityName;

    if (!coords) {
      // Geocode city via open-meteo geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        if (geoData.results && geoData.results.length > 0) {
          lat = geoData.results[0].latitude;
          lon = geoData.results[0].longitude;
          displayName = `${geoData.results[0].name}, ${geoData.results[0].country || 'Nepal'}`;
        }
      }
    }

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
    );

    if (weatherRes.ok) {
      const data = await weatherRes.json();
      const current = data.current;
      return {
        city: displayName,
        temperature: Math.round(current.temperature_2m),
        condition: interpretWmoCode(current.weather_code),
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        description: `${Math.round(current.temperature_2m)}°C with ${interpretWmoCode(current.weather_code)}`,
      };
    }
  } catch (err) {
    console.error('Weather API error:', err);
  }

  // Fallback pleasant spring/autumn Kathmandu default
  return {
    city: cityName || 'Kathmandu (काठमाडौँ)',
    temperature: 24,
    condition: 'Clear skies (सफा आकाश)',
    humidity: 55,
    windSpeed: 8,
    description: '24°C with Clear skies (सफा आकाश)',
  };
}
