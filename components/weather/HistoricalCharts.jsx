"use client";

import InteractiveChart from "./InteractiveChart";

export default function HistoricalCharts({ weatherData, airQualityData }) {
  if (!weatherData?.daily) {
    return null;
  }

  const { daily } = weatherData;
  const airHourly = airQualityData?.hourly || {};

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  };

  const formatTimeIST = (timeString) => {
    if (!timeString) return "--";
    const date = new Date(timeString);
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  // Temperature data (Mean, Max, Min)
  const temperatureData =
    daily.time?.map((date, index) => ({
      time: formatDate(date),
      Mean: daily.temperature_2m_mean?.[index] || 0,
      Max: daily.temperature_2m_max?.[index] || 0,
      Min: daily.temperature_2m_min?.[index] || 0,
    })) || [];

  // Sun cycle data
  const sunCycleData =
    daily.time?.map((date, index) => {
      const sunriseTime = daily.sunrise?.[index];
      const sunsetTime = daily.sunset?.[index];

      // Convert to minutes from midnight for chart
      const getMinutes = (timeStr) => {
        if (!timeStr) return 0;
        const d = new Date(timeStr);
        return d.getHours() * 60 + d.getMinutes();
      };

      return {
        time: formatDate(date),
        "Sunrise (min)": getMinutes(sunriseTime),
        "Sunset (min)": getMinutes(sunsetTime),
        sunriseLabel: formatTimeIST(sunriseTime),
        sunsetLabel: formatTimeIST(sunsetTime),
      };
    }) || [];

  // Precipitation data
  const precipitationData =
    daily.time?.map((date, index) => ({
      time: formatDate(date),
      Precipitation: daily.precipitation_sum?.[index] || 0,
    })) || [];

  // Wind data
  const windData =
    daily.time?.map((date, index) => ({
      time: formatDate(date),
      "Max Wind Speed": daily.wind_speed_10m_max?.[index] || 0,
      "Wind Direction": daily.wind_direction_10m_dominant?.[index] || 0,
    })) || [];

  // Air quality PM data - aggregate hourly to daily
  const aggregatePMData = () => {
    if (!airHourly.time || airHourly.time.length === 0) return [];

    const dailyPM = {};
    airHourly.time.forEach((time, index) => {
      const date = time.split("T")[0];
      if (!dailyPM[date]) {
        dailyPM[date] = { pm10: [], pm25: [] };
      }
      if (airHourly.pm10?.[index])
        dailyPM[date].pm10.push(airHourly.pm10[index]);
      if (airHourly.pm2_5?.[index])
        dailyPM[date].pm25.push(airHourly.pm2_5[index]);
    });

    return Object.entries(dailyPM).map(([date, values]) => ({
      time: formatDate(date),
      PM10:
        values.pm10.length > 0
          ? values.pm10.reduce((a, b) => a + b, 0) / values.pm10.length
          : 0,
      "PM2.5":
        values.pm25.length > 0
          ? values.pm25.reduce((a, b) => a + b, 0) / values.pm25.length
          : 0,
    }));
  };

  const pmData = aggregatePMData();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Historical Weather Trends</h2>

      <div className="grid grid-cols-1 gap-6">
        <InteractiveChart
          title="Temperature Trends (°C)"
          data={temperatureData}
          dataKeys={["Mean", "Max", "Min"]}
          colors={["#f97316", "#ef4444", "#3b82f6"]}
          type="line"
          yAxisLabel="°C"
          height={350}
        />

        <InteractiveChart
          title="Sun Cycle (IST)"
          data={sunCycleData}
          dataKeys={["Sunrise (min)", "Sunset (min)"]}
          colors={["#fbbf24", "#f97316"]}
          type="area"
          yAxisLabel="Time (min from midnight)"
          height={350}
        />

        <InteractiveChart
          title="Precipitation Total (mm)"
          data={precipitationData}
          dataKeys={["Precipitation"]}
          colors={["#06b6d4"]}
          type="bar"
          yAxisLabel="mm"
          height={350}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <InteractiveChart
            title="Max Wind Speed (km/h)"
            data={windData}
            dataKeys={["Max Wind Speed"]}
            colors={["#64748b"]}
            type="area"
            yAxisLabel="km/h"
            height={300}
          />

          <InteractiveChart
            title="Dominant Wind Direction (°)"
            data={windData}
            dataKeys={["Wind Direction"]}
            colors={["#8b5cf6"]}
            type="line"
            yAxisLabel="Degrees"
            height={300}
          />
        </div>

        {pmData.length > 0 && (
          <InteractiveChart
            title="Air Quality - PM10 & PM2.5 Trends (µg/m³)"
            data={pmData}
            dataKeys={["PM10", "PM2.5"]}
            colors={["#22c55e", "#ef4444"]}
            type="line"
            yAxisLabel="µg/m³"
            height={350}
          />
        )}
      </div>
    </div>
  );
}
