"use client";

import { useState, useEffect, useCallback } from 'react';
import { format, subMonths, subYears, subWeeks, startOfDay, endOfDay } from 'date-fns';
import { Loader2, RefreshCw, Calendar } from 'lucide-react';
import { useLocation } from '../../context/LocationContext';
import { getHistoricalWeather, getHistoricalAirQuality } from '../../services/weatherApi';
import DateRangePicker from './DateRangePicker';
import HistoricalCharts from './HistoricalCharts';
import { Button } from '../ui/button';

export default function HistoricalWeatherPage() {
  const { location, loading: locationLoading } = useLocation();
  const today = new Date();
  const oneMonthAgo = subMonths(today, 1);

  const [dateRange, setDateRange] = useState({
    from: oneMonthAgo,
    to: today,
  });
  const [weatherData, setWeatherData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadTime, setLoadTime] = useState(null);

  const fetchData = useCallback(async () => {
    if (!location || !dateRange?.from || !dateRange?.to) return;

    const startTime = performance.now();
    setLoading(true);
    setError(null);

    try {
      const startDate = format(dateRange.from, 'yyyy-MM-dd');
      const endDate = format(dateRange.to, 'yyyy-MM-dd');
      
      const [weather, airQuality] = await Promise.all([
        getHistoricalWeather(location.latitude, location.longitude, startDate, endDate),
        getHistoricalAirQuality(location.latitude, location.longitude, startDate, endDate),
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
  }, [location, dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const setQuickRange = (range) => {
    const end = new Date();
    let start;
    
    switch (range) {
      case 'week':
        start = subWeeks(end, 1);
        break;
      case 'month':
        start = subMonths(end, 1);
        break;
      case '3months':
        start = subMonths(end, 3);
        break;
      case '6months':
        start = subMonths(end, 6);
        break;
      case 'year':
        start = subYears(end, 1);
        break;
      case '2years':
        start = subYears(end, 2);
        break;
      default:
        return;
    }
    
    setDateRange({ from: start, to: end });
  };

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
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
          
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

        {/* Quick Range Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Quick select:</span>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('week')}>
            1 Week
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('month')}>
            1 Month
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('3months')}>
            3 Months
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('6months')}>
            6 Months
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('year')}>
            1 Year
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange('2years')}>
            2 Years
          </Button>
        </div>
      </div>

      {/* Date Info */}
      {dateRange?.from && dateRange?.to && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            Showing data from{' '}
            <span className="font-medium text-foreground">{format(dateRange.from, 'PPP')}</span>
            {' to '}
            <span className="font-medium text-foreground">{format(dateRange.to, 'PPP')}</span>
          </span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-destructive">
          Error loading historical data: {error}
        </div>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading historical data...</p>
        </div>
      )}

      {/* Content */}
      {!loading && !error && weatherData && (
        <HistoricalCharts 
          weatherData={weatherData} 
          airQualityData={airQualityData}
        />
      )}
    </div>
  );
}
