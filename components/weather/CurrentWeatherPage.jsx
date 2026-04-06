"use client";

import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { Loader2, RefreshCw } from 'lucide-react';
import { useLocation } from '../../context/LocationContext';
import { getCurrentWeather, getAirQuality } from '../../services/weatherApi';
import DatePicker from './DatePicker';
import TemperatureToggle from './TemperatureToggle';
import CurrentWeatherCards from './CurrentWeatherCards';
import HourlyCharts from './HourlyCharts';
import { Button } from '../ui/button';

export default function CurrentWeatherPage() {
  const { location, loading: locationLoading } = useLocation();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tempUnit, setTempUnit] = useState('celsius');
  const [weatherData, setWeatherData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadTime, setLoadTime] = useState(null);

  const fetchData = useCallback(async () => {
    if (!location) return;

    const startTime = performance.now();
    setLoading(true);
    setError(null);

    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const [weather, airQuality] = await Promise.all([
        getCurrentWeather(location.latitude, location.longitude, dateStr),
        getAirQuality(location.latitude, location.longitude, dateStr),
      ]);
      
      setWeatherData(weather);
      setAirQualityData(airQuality);
      
      const endTime = performance.now();
      setLoadTime(Math.round(endTime - startTime));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [location, selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (locationLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Detecting your location...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <DatePicker date={selectedDate} onDateChange={setSelectedDate} />
          <TemperatureToggle unit={tempUnit} onUnitChange={setTempUnit} />
        </div>
        
        <div className="flex items-center gap-4">
          {loadTime && (
            <span className="text-xs text-muted-foreground">
              Loaded in {loadTime}ms
              {loadTime <= 500 && <span className="text-green-600 ml-1">(Fast)</span>}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Date Info */}
      <div className="text-sm text-muted-foreground">
        Showing weather for: <span className="font-medium text-foreground">{format(selectedDate, 'PPPP')}</span>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-destructive">
          Error loading weather data: {error}
        </div>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading weather data...</p>
        </div>
      )}

      {/* Content */}
      {!loading && !error && weatherData && (
        <>
          <CurrentWeatherCards 
            weatherData={weatherData} 
            airQualityData={airQualityData}
            unit={tempUnit}
          />
          <HourlyCharts 
            weatherData={weatherData} 
            airQualityData={airQualityData}
            unit={tempUnit}
          />
        </>
      )}
    </div>
  );
}
