"use client";

import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

export default function TemperatureToggle({ unit, onUnitChange }) {
  return (
    <div className="flex items-center rounded-lg border bg-muted p-1">
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-7 px-3 text-xs",
          unit === 'celsius' && "bg-background shadow-sm"
        )}
        onClick={() => onUnitChange('celsius')}
      >
        °C
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-7 px-3 text-xs",
          unit === 'fahrenheit' && "bg-background shadow-sm"
        )}
        onClick={() => onUnitChange('fahrenheit')}
      >
        °F
      </Button>
    </div>
  );
}

export function celsiusToFahrenheit(celsius) {
  return (celsius * 9/5) + 32;
}

export function formatTemperature(celsius, unit) {
  if (unit === 'fahrenheit') {
    return Math.round(celsiusToFahrenheit(celsius));
  }
  return Math.round(celsius);
}
