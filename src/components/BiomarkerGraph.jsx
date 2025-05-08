import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
  Legend
} from 'recharts';
import { format } from 'date-fns';

/**
 * BiomarkerGraph component for displaying historical biomarker values
 * 
 * @param {Object} props
 * @param {Array} props.historicalValues - Array of objects with value and date properties
 * @param {string} props.unit - The unit of measurement for the biomarker
 * @param {string} props.referenceRange - The reference range for the biomarker
 */
const BiomarkerGraph = ({ historicalValues = [], unit = '', referenceRange = '' }) => {
  const [refAreaLeft, setRefAreaLeft] = useState('');
  const [refAreaRight, setRefAreaRight] = useState('');
  const [zoomedData, setZoomedData] = useState(null);

  // Parse reference range to get min and max values
  const getReferenceValues = () => {
    if (!referenceRange) return null;
    
    // Handle different reference range formats
    if (referenceRange.includes('-')) {
      const [min, max] = referenceRange.split('-').map(val => parseFloat(val.trim()));
      return { min, max };
    } else if (referenceRange.includes('<')) {
      const max = parseFloat(referenceRange.replace('<', '').trim());
      return { min: null, max };
    } else if (referenceRange.includes('>')) {
      const min = parseFloat(referenceRange.replace('>', '').trim());
      return { min, max: null };
    }
    
    return null;
  };

  const referenceValues = getReferenceValues();

  // Format data for the chart
  const chartData = (zoomedData || historicalValues).map(item => ({
    ...item,
    date: format(new Date(item.date), 'MMM dd, yyyy'),
    value: parseFloat(item.value)
  })).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Handle zoom start
  const handleMouseDown = (e) => {
    if (!e) return;
    setRefAreaLeft(e.activeLabel);
  };

  // Handle zoom move
  const handleMouseMove = (e) => {
    if (!e || !refAreaLeft) return;
    setRefAreaRight(e.activeLabel);
  };

  // Handle zoom end and calculate new domain
  const handleMouseUp = () => {
    if (!refAreaLeft || !refAreaRight) {
      setRefAreaLeft('');
      setRefAreaRight('');
      return;
    }

    // Ensure left and right are in correct order
    let left = refAreaLeft;
    let right = refAreaRight;
    
    if (left > right) {
      [left, right] = [right, left];
    }

    // Find indices of the selected area
    const leftIndex = chartData.findIndex(item => item.date === left);
    const rightIndex = chartData.findIndex(item => item.date === right);
    
    if (leftIndex !== -1 && rightIndex !== -1) {
      // Set zoomed data
      setZoomedData(chartData.slice(leftIndex, rightIndex + 1));
    }

    // Clear reference area
    setRefAreaLeft('');
    setRefAreaRight('');
  };

  // Reset zoom
  const handleResetZoom = () => {
    setZoomedData(null);
  };

  // If no data is available
  if (!historicalValues || historicalValues.length === 0) {
    return (
      <div className="bg-gray-100 p-8 rounded flex items-center justify-center">
        <p className="text-gray-500">No historical data available</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-600">
          {zoomedData && (
            <button 
              onClick={handleResetZoom}
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
            >
              Reset Zoom
            </button>
          )}
        </div>
        <div className="text-sm text-gray-600">
          <span className="italic">Drag to zoom, double-click to reset</span>
        </div>
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 10, bottom: 30 }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onDoubleClick={handleResetZoom}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              angle={-45} 
              textAnchor="end" 
              height={70}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              domain={['auto', 'auto']}
              label={{ 
                value: unit, 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle' }
              }}
            />
            <Tooltip 
              formatter={(value) => [`${value} ${unit}`, 'Value']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#8884d8" 
              activeDot={{ r: 8 }} 
              name="Biomarker Value"
              strokeWidth={2}
            />
            
            {/* Reference range lines */}
            {referenceValues?.min && (
              <ReferenceLine 
                y={referenceValues.min} 
                stroke="rgba(255, 0, 0, 0.5)" 
                strokeDasharray="3 3" 
                label={{ 
                  value: `Min: ${referenceValues.min}`, 
                  position: 'insideBottomRight',
                  fill: 'rgba(255, 0, 0, 0.8)'
                }} 
              />
            )}
            {referenceValues?.max && (
              <ReferenceLine 
                y={referenceValues.max} 
                stroke="rgba(255, 0, 0, 0.5)" 
                strokeDasharray="3 3" 
                label={{ 
                  value: `Max: ${referenceValues.max}`, 
                  position: 'insideTopRight',
                  fill: 'rgba(255, 0, 0, 0.8)'
                }} 
              />
            )}
            
            {/* Zoom selection area */}
            {refAreaLeft && refAreaRight && (
              <ReferenceArea 
                x1={refAreaLeft} 
                x2={refAreaRight} 
                strokeOpacity={0.3} 
                fill="#8884d8" 
                fillOpacity={0.3} 
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 text-sm text-gray-600">
        <p>
          <strong>Interactive Features:</strong> Drag horizontally to zoom into a specific time period. 
          Double-click or use the reset button to view the full timeline.
        </p>
        {referenceValues && (
          <p className="mt-2">
            <strong>Reference Range:</strong> {referenceRange} {unit}
          </p>
        )}
      </div>
    </div>
  );
};

export default BiomarkerGraph;