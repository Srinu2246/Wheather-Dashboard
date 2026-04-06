const BASE_URL = "https://api.open-meteo.com/v1";
const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1";

export const getCoordinates = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        // Fallback to default location (New Delhi, India)
        resolve({
          latitude: 28.6139,
          longitude: 77.209,
        });
      },
      { enableHighAccuracy: true, timeout: 5000 },
    );
  });
};

export const getCurrentWeather = async (latitude, longitude, date = null) => {
  const today = date || new Date().toISOString().split("T")[0];

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
    daily:
      "temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
    hourly:
      "temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m",
    timezone: "Asia/Kolkata",
    start_date: today,
    end_date: today,
  });

  const response = await fetch(`${BASE_URL}/forecast?${params}`);
  if (!response.ok) throw new Error("Failed to fetch weather data");
  return response.json();
};

export const getAirQuality = async (latitude, longitude, date = null) => {
  const today = date || new Date().toISOString().split("T")[0];

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      "european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide",
    hourly: "pm10,pm2_5",
    timezone: "Asia/Kolkata",
    start_date: today,
    end_date: today,
  });

  const response = await fetch(`${AIR_QUALITY_URL}/air-quality?${params}`);
  if (!response.ok) throw new Error("Failed to fetch air quality data");
  return response.json();
};

export const getHistoricalWeather = async (
  latitude,
  longitude,
  startDate,
  endDate,
) => {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    daily:
      "temperature_2m_mean,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant",
    timezone: "Asia/Kolkata",
    start_date: startDate,
    end_date: endDate,
  });

  const response = await fetch(
    `https://archive-api.open-meteo.com/v1/archive?${params}`,
  );
  if (!response.ok) throw new Error("Failed to fetch historical weather data");
  return response.json();
};

export const getHistoricalAirQuality = async (
  latitude,
  longitude,
  startDate,
  endDate,
) => {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    hourly: "pm10,pm2_5",
    timezone: "Asia/Kolkata",
    start_date: startDate,
    end_date: endDate,
  });

  const response = await fetch(`${AIR_QUALITY_URL}/air-quality?${params}`);
  if (!response.ok)
    throw new Error("Failed to fetch historical air quality data");
  return response.json();
};

export const getLocationName = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
    );
    if (!response.ok) return "Unknown Location";
    const data = await response.json();
    return (
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.state ||
      "Unknown Location"
    );
  } catch {
    return "Unknown Location";
  }
};
