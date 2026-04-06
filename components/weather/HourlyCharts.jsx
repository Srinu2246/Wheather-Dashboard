"use client";

import InteractiveChart from './InteractiveChart';
import { formatTemperature } from './TemperatureToggle';

export default function HourlyCharts({ weatherData, airQualityData, unit }) {
  if (!weatherData?.hourly) {
    return null;
  }

  const { hourly } = weatherData;
  const airHourly = airQualityData?.hourly || {};

  const formatHour = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // Prepare temperature data
  const temperatureData = hourly.time?.map((time, index) => ({
    time: formatHour(time),
    Temperature: unit === 'celsius' 
      ? hourly.temperature_2m?.[index] 
      : formatTemperature(hourly.temperature_2m?.[index] || 0, unit),
  })) || [];

  // Prepare humidity data
  const humidityData = hourly.time?.map((time, index) => ({
    time: formatHour(time),
    Humidity: hourly.relative_humidity_2m?.[index] || 0,
  })) || [];

  // Prepare precipitation data
  const precipitationData = hourly.time?.map((time, index) => ({
    time: formatHour(time),
    Precipitation: hourly.precipitation?.[index] || 0,
  })) || [];

  // Prepare visibility data
  const visibilityData = hourly.time?.map((time, index) => ({
    time: formatHour(time),
    Visibility: (hourly.visibility?.[index] || 0) / 1000, // Convert to km
  })) || [];

  // Prepare wind speed data
  const windSpeedData = hourly.time?.map((time, index) => ({
    time: formatHour(time),
    'Wind Speed': hourly.wind_speed_10m?.[index] || 0,
  })) || [];

  // Prepare PM data (combined)
  const pmData = airHourly.time?.map((time, index) => ({
    time: formatHour(time),
    PM10: airHourly.pm10?.[index] || 0,
    'PM2.5': airHourly.pm2_5?.[index] || 0,
  })) || [];

  const tempUnit = unit === 'celsius' ? '°C' : '°F';

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Hourly Forecast Charts</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InteractiveChart
          title={`Temperature (${tempUnit})`}
          data={temperatureData}
          dataKeys={['Temperature']}
          colors={['#f97316']}
          type="area"
          yAxisLabel={tempUnit}
        />

        <InteractiveChart
          title="Relative Humidity (%)"
          data={humidityData}
          dataKeys={['Humidity']}
          colors={['#3b82f6']}
          type="area"
          yAxisLabel="%"
        />

        <InteractiveChart
          title="Precipitation (mm)"
          data={precipitationData}
          dataKeys={['Precipitation']}
          colors={['#06b6d4']}
          type="bar"
          yAxisLabel="mm"
        />

        <InteractiveChart
          title="Visibility (km)"
          data={visibilityData}
          dataKeys={['Visibility']}
          colors={['#8b5cf6']}
          type="line"
          yAxisLabel="km"
        />

        <InteractiveChart
          title="Wind Speed (km/h)"
          data={windSpeedData}
          dataKeys={['Wind Speed']}
          colors={['#64748b']}
          type="area"
          yAxisLabel="km/h"
        />

        <InteractiveChart
          title="PM10 & PM2.5 (µg/m³)"
          data={pmData}
          dataKeys={['PM10', 'PM2.5']}
          colors={['#22c55e', '#ef4444']}
          type="line"
          yAxisLabel="µg/m³"
        />
      </div>
    </div>
  );
}
