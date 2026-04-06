"use client";

import { useState, useRef, useCallback } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
  Brush,
  ReferenceArea,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export default function InteractiveChart({
  title,
  data,
  dataKeys,
  colors = ['#3b82f6', '#10b981'],
  type = 'line',
  yAxisLabel,
  xAxisDataKey = 'time',
  height = 300,
  showBrush = true,
}) {
  const [zoomDomain, setZoomDomain] = useState({ left: 'dataMin', right: 'dataMax' });
  const [refAreaLeft, setRefAreaLeft] = useState(null);
  const [refAreaRight, setRefAreaRight] = useState(null);
  const [isZooming, setIsZooming] = useState(false);

  const handleMouseDown = useCallback((e) => {
    if (e && e.activeLabel) {
      setRefAreaLeft(e.activeLabel);
      setIsZooming(true);
    }
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (isZooming && e && e.activeLabel) {
      setRefAreaRight(e.activeLabel);
    }
  }, [isZooming]);

  const handleMouseUp = useCallback(() => {
    if (refAreaLeft && refAreaRight && refAreaLeft !== refAreaRight) {
      const leftIndex = data.findIndex(d => d[xAxisDataKey] === refAreaLeft);
      const rightIndex = data.findIndex(d => d[xAxisDataKey] === refAreaRight);
      
      if (leftIndex !== -1 && rightIndex !== -1) {
        const [left, right] = leftIndex < rightIndex 
          ? [refAreaLeft, refAreaRight] 
          : [refAreaRight, refAreaLeft];
        setZoomDomain({ left, right });
      }
    }
    setRefAreaLeft(null);
    setRefAreaRight(null);
    setIsZooming(false);
  }, [refAreaLeft, refAreaRight, data, xAxisDataKey]);

  const handleReset = () => {
    setZoomDomain({ left: 'dataMin', right: 'dataMax' });
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    
    return (
      <div className="bg-popover border rounded-lg shadow-lg p-3">
        <p className="font-medium text-sm mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
          </p>
        ))}
      </div>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
    };

    const commonAxisProps = {
      xAxis: (
        <XAxis 
          dataKey={xAxisDataKey} 
          tick={{ fontSize: 12 }} 
          domain={[zoomDomain.left, zoomDomain.right]}
          allowDataOverflow
        />
      ),
      yAxis: (
        <YAxis 
          tick={{ fontSize: 12 }} 
          label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
        />
      ),
    };

    if (type === 'area') {
      return (
        <AreaChart {...commonProps}>
          <defs>
            {dataKeys.map((key, index) => (
              <linearGradient key={key} id={`gradient-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors[index] || colors[0]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={colors[index] || colors[0]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          {commonAxisProps.xAxis}
          {commonAxisProps.yAxis}
          <Tooltip content={<CustomTooltip />} />
          {dataKeys.length > 1 && <Legend />}
          {dataKeys.map((key, index) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stroke={colors[index] || colors[0]}
              fill={`url(#gradient-${key})`}
              strokeWidth={2}
            />
          ))}
          {refAreaLeft && refAreaRight && (
            <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="#3b82f6" fillOpacity={0.2} />
          )}
          {showBrush && <Brush dataKey={xAxisDataKey} height={30} stroke="#8884d8" />}
        </AreaChart>
      );
    }

    if (type === 'bar') {
      return (
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          {commonAxisProps.xAxis}
          {commonAxisProps.yAxis}
          <Tooltip content={<CustomTooltip />} />
          {dataKeys.length > 1 && <Legend />}
          {dataKeys.map((key, index) => (
            <Bar key={key} dataKey={key} fill={colors[index] || colors[0]} />
          ))}
          {refAreaLeft && refAreaRight && (
            <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="#3b82f6" fillOpacity={0.2} />
          )}
          {showBrush && <Brush dataKey={xAxisDataKey} height={30} stroke="#8884d8" />}
        </BarChart>
      );
    }

    return (
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        {commonAxisProps.xAxis}
        {commonAxisProps.yAxis}
        <Tooltip content={<CustomTooltip />} />
        {dataKeys.length > 1 && <Legend />}
        {dataKeys.map((key, index) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colors[index] || colors[0]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
        {refAreaLeft && refAreaRight && (
          <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="#3b82f6" fillOpacity={0.2} />
        )}
        {showBrush && <Brush dataKey={xAxisDataKey} height={30} stroke="#8884d8" />}
      </LineChart>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground mb-2">Drag to zoom, use brush to scroll</p>
        <div className="w-full overflow-x-auto">
          <div style={{ minWidth: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
