"use client";

import { LocationProvider } from '../../context/LocationContext';
import Header from '../../components/weather/Header';
import HistoricalWeatherPage from '../../components/weather/HistoricalWeatherPage';

export default function Historical() {
  return (
    <LocationProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Historical Weather</h1>
            <p className="text-muted-foreground mt-1">
              Analyze weather trends over time (up to 2 years)
            </p>
          </div>
          <HistoricalWeatherPage />
        </main>
      </div>
    </LocationProvider>
  );
}
