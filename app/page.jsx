"use client";

import { LocationProvider } from "../context/LocationContext";
import Header from "../components/weather/Header";
import CurrentWeatherPage from "../components/weather/CurrentWeatherPage";

export default function Home() {
  return (
    <LocationProvider>
      <div className="min-h-screen">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-lg">
              Current Weather
            </h1>
            <p className="text-white/80 mt-1 drop-shadow-md">
              Real-time weather data and hourly forecasts
            </p>
          </div>
          <CurrentWeatherPage />
        </main>
      </div>
    </LocationProvider>
  );
}
