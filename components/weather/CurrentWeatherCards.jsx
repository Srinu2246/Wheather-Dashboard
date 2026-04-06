"use client";

import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Sunrise,
  Sunset,
  CloudRain,
  Gauge,
  Activity,
  CircleDot,
} from 'lucide-react';
import WeatherCard from './WeatherCard';
import { formatTemperature } from './TemperatureToggle';

export default function CurrentWeatherCards({ weatherData, airQualityData, unit }) {
  if (!weatherData || !weatherData.daily) {
    return null;
  }

  const { current, daily } = weatherData;
  const airCurrent = airQualityData?.current || {};

  const formatTime = (timeString) => {
    if (!timeString) return '--';
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getAQILevel = (aqi) => {
    if (!aqi) return 'N/A';
    if (aqi <= 20) return 'Good';
    if (aqi <= 40) return 'Fair';
    if (aqi <= 60) return 'Moderate';
    if (aqi <= 80) return 'Poor';
    if (aqi <= 100) return 'Very Poor';
    return 'Extremely Poor';
  };

  const tempUnit = unit === 'celsius' ? '°C' : '°F';

  return (
    <div className="space-y-6">
      {/* Temperature Section */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Thermometer className="h-5 w-5" />
          Temperature
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <WeatherCard
            title="Current Temperature"
            value={formatTemperature(current?.temperature_2m || 0, unit)}
            unit={tempUnit}
            variant="temperature"
            icon={Thermometer}
          />
          <WeatherCard
            title="Maximum"
            value={formatTemperature(daily.temperature_2m_max?.[0] || 0, unit)}
            unit={tempUnit}
            variant="temperature"
            icon={Thermometer}
            description="Today's high"
          />
          <WeatherCard
            title="Minimum"
            value={formatTemperature(daily.temperature_2m_min?.[0] || 0, unit)}
            unit={tempUnit}
            variant="temperature"
            icon={Thermometer}
            description="Today's low"
          />
        </div>
      </div>

      {/* Atmospheric Conditions */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Droplets className="h-5 w-5" />
          Atmospheric Conditions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <WeatherCard
            title="Precipitation"
            value={daily.precipitation_sum?.[0]?.toFixed(1) || 0}
            unit="mm"
            variant="humidity"
            icon={CloudRain}
          />
          <WeatherCard
            title="Relative Humidity"
            value={current?.relative_humidity_2m || '--'}
            unit="%"
            variant="humidity"
            icon={Droplets}
          />
          <WeatherCard
            title="UV Index"
            value={daily.uv_index_max?.[0]?.toFixed(1) || '--'}
            variant="sun"
            icon={Sun}
            description={daily.uv_index_max?.[0] > 6 ? 'High - Use protection' : 'Moderate'}
          />
        </div>
      </div>

      {/* Sun Cycle */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Sun className="h-5 w-5" />
          Sun Cycle
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <WeatherCard
            title="Sunrise"
            value={formatTime(daily.sunrise?.[0])}
            variant="sun"
            icon={Sunrise}
          />
          <WeatherCard
            title="Sunset"
            value={formatTime(daily.sunset?.[0])}
            variant="sun"
            icon={Sunset}
          />
        </div>
      </div>

      {/* Wind & Air */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Wind className="h-5 w-5" />
          Wind & Air
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <WeatherCard
            title="Max Wind Speed"
            value={daily.wind_speed_10m_max?.[0]?.toFixed(1) || '--'}
            unit="km/h"
            variant="wind"
            icon={Wind}
          />
          <WeatherCard
            title="Precipitation Probability"
            value={daily.precipitation_probability_max?.[0] || 0}
            unit="%"
            variant="humidity"
            icon={CloudRain}
            description="Chance of rain"
          />
        </div>
      </div>

      {/* Air Quality */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Air Quality Metrics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <WeatherCard
            title="Air Quality Index"
            value={airCurrent.european_aqi || '--'}
            variant="air"
            icon={Gauge}
            description={getAQILevel(airCurrent.european_aqi)}
          />
          <WeatherCard
            title="PM10"
            value={airCurrent.pm10?.toFixed(1) || '--'}
            unit="µg/m³"
            variant="air"
            icon={CircleDot}
          />
          <WeatherCard
            title="PM2.5"
            value={airCurrent.pm2_5?.toFixed(1) || '--'}
            unit="µg/m³"
            variant="air"
            icon={CircleDot}
          />
          <WeatherCard
            title="Carbon Monoxide"
            value={airCurrent.carbon_monoxide?.toFixed(0) || '--'}
            unit="µg/m³"
            variant="air"
            icon={Activity}
          />
          <WeatherCard
            title="Nitrogen Dioxide"
            value={airCurrent.nitrogen_dioxide?.toFixed(1) || '--'}
            unit="µg/m³"
            variant="air"
            icon={Activity}
          />
          <WeatherCard
            title="Sulphur Dioxide"
            value={airCurrent.sulphur_dioxide?.toFixed(1) || '--'}
            unit="µg/m³"
            variant="air"
            icon={Activity}
          />
        </div>
      </div>
    </div>
  );
}
