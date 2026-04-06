"use client";

import { useState } from 'react';
import { format, subYears, differenceInDays } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '../../lib/utils';

export default function DateRangePicker({ dateRange, onDateRangeChange, className }) {
  const [open, setOpen] = useState(false);

  const today = new Date();
  const twoYearsAgo = subYears(today, 2);

  const handleSelect = (range) => {
    if (range?.from && range?.to) {
      const daysDiff = differenceInDays(range.to, range.from);
      if (daysDiff > 730) { // Max 2 years
        return;
      }
    }
    onDateRangeChange(range);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !dateRange && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {format(dateRange.from, "LLL dd, y")} -{" "}
                  {format(dateRange.to, "LLL dd, y")}
                </>
              ) : (
                format(dateRange.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={dateRange?.from}
            selected={dateRange}
            onSelect={handleSelect}
            numberOfMonths={2}
            disabled={(date) => date > today || date < twoYearsAgo}
          />
          <div className="p-3 border-t">
            <p className="text-xs text-muted-foreground">
              Select a range up to 2 years. Data available from {format(twoYearsAgo, "MMM yyyy")}.
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
