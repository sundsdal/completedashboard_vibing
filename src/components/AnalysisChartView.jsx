import React, { useState, useMemo, useEffect } from 'react'; // Import useState, useEffect
import {
  ResponsiveContainer,
  ComposedChart, // Import ComposedChart
  // LineChart, // No longer the main container
  // ScatterChart, // Not needed as separate container
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Brush,
  ZAxis // Needed for Scatter size/shape if desired
} from 'recharts';
import { format, parseISO } from 'date-fns';

// Helper to format date for XAxis tick
const formatXAxisTick = (isoDateString) => {
    try {
        // Show Month/Year for wider ranges, Day/Month for shorter? Needs logic based on data range.
        // Simple format for now:
        return format(parseISO(isoDateString), 'MMM yyyy');
    } catch (e) {
        return isoDateString; // Fallback
    }
};

// Custom Tooltip Content
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const date = format(new Date(label), 'PPpp'); // Format date nicely

    return (
      <div className="bg-gray-800/90 text-white p-3 rounded shadow-lg border border-gray-700 text-xs">
        <p className="font-semibold mb-1">{date}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="capitalize">
            {`${entry.name}: ${entry.value} ${entry.payload.unit || ''}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};


const AnalysisChartView = ({ dataSeries1, dataSeries2, metric1Info, metric2Info, size = "full" }) => { // Add size prop, default to "full"
  const isSingleMetric = !metric2Info; // Check if only one metric is provided

  // Combine and process data for charting
  // We need a single array sorted by date for Recharts to work correctly, especially with Brush
  const combinedData = useMemo(() => {
    const combined = [
      ...(dataSeries1 || []).map(d => ({ ...d, dateValue: parseISO(d.date).getTime(), metric1Value: parseFloat(d.value), unit: metric1Info.unit })),
      // Only add metric2 data if it exists
      ...(!isSingleMetric && dataSeries2 ? dataSeries2.map(d => ({ ...d, dateValue: parseISO(d.date).getTime(), metric2Value: parseFloat(d.value), unit: metric2Info.unit })) : [])
    ];

    // Group by date to handle potential overlaps (e.g., hourly and daily on same day)
    const grouped = combined.reduce((acc, curr) => {
        acc[curr.dateValue] = { ...acc[curr.dateValue], ...curr };
        return acc;
    }, {});

    // Convert back to array and sort
    const sorted = Object.values(grouped).sort((a, b) => a.dateValue - b.dateValue);

    // Ensure numeric values, handle potential NaN
    return sorted.map(d => ({
        ...d,
        metric1Value: isNaN(d.metric1Value) ? null : d.metric1Value, // Use null for gaps in line chart
        metric2Value: isSingleMetric || isNaN(d.metric2Value) ? null : d.metric2Value, // Ensure metric2Value is null if single metric
    }));

  }, [dataSeries1, dataSeries2, metric1Info, metric2Info]);

  // Assign Y-axis IDs consistently
  const yAxis1Id = 'yAxis1'; // Metric 1 (Left)
  const yAxis2Id = 'yAxis2'; // Metric 2 (Right)

  // Determine rendering properties based on metric types
  const metric1IsLine = metric1Info?.type === 'wearable'; // Add optional chaining
  const metric2IsLine = !isSingleMetric && metric2Info?.type === 'wearable'; // Check isSingleMetric and optional chaining
  const metric1IsScatter = metric1Info?.type === 'bloodTest'; // Add optional chaining
  const metric2IsScatter = !isSingleMetric && metric2Info?.type === 'bloodTest'; // Check isSingleMetric and optional chaining

  if (!combinedData || combinedData.length === 0) {
    return <div className="text-center text-gray-500 p-10">No data available for the selected comparison.</div>;
  }

  // Calculate initial domain for the entire dataset
  const fullTimeDomain = useMemo(() => (
      combinedData.length > 0 ? [combinedData[0].dateValue, combinedData[combinedData.length - 1].dateValue] : [0, 0]
  ), [combinedData]);

  // State to manage the visible domain controlled by the Brush
  // State to manage the visible domain controlled by the Brush
  const [visibleTimeDomain, setVisibleTimeDomain] = useState(null); // Initialize as null
  const [brushIndices, setBrushIndices] = useState(null); // State for brush start/end indices

  // Set initial brush position and visible domain
  useEffect(() => {
    if (combinedData.length > 0) {
        // Default to showing the full data range initially
        const startIndex = 0;
        const endIndex = combinedData.length - 1;

        setBrushIndices({ startIndex, endIndex });
        setVisibleTimeDomain([combinedData[startIndex].dateValue, combinedData[endIndex].dateValue]);
    } else {
        // Reset if no data
        setBrushIndices(null);
        setVisibleTimeDomain(null);
    }
  }, [combinedData]); // Recalculate when data changes


  // Handler for Brush changes (handles both zoom and pan)
  const handleBrushChange = (indices) => {
    // indices directly contains { startIndex, endIndex }
    if (indices && combinedData.length > 0) {
        const { startIndex, endIndex } = indices;
        // Ensure indices are valid
        if (startIndex >= 0 && endIndex < combinedData.length && startIndex <= endIndex) {
            const newDomain = [combinedData[startIndex].dateValue, combinedData[endIndex].dateValue];
            setVisibleTimeDomain(newDomain);
            setBrushIndices({ startIndex, endIndex }); // Keep track of indices
        }
        // Don't reset to full domain here, let the user control the brush fully
    }
    // If indices are null/undefined (e.g., brush cleared), we might reset, but often not desired
  };


  return (
    <div className={`${size === 'compact' ? 'h-24' : 'h-[500px]'} w-full bg-white ${size === 'compact' ? 'p-1' : 'p-4'} rounded-lg shadow`}>
       <ResponsiveContainer width="100%" height="100%">
         {/* Use ComposedChart as the main container */}
         <ComposedChart
           data={combinedData}
           margin={size === 'compact'
             ? { top: 5, right: 5, left: -25, bottom: 0 } // Minimal margins for compact
             : { top: 5, right: 30, left: 20, bottom: 40 } // Original margins
           }
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="dateValue"
            type="number" // Use number because dateValue is timestamp
            scale="time"
            domain={visibleTimeDomain || ['auto', 'auto']} // Use state or default if null
            allowDataOverflow={true} // Important for zoom
            tickFormatter={(timestamp) => format(new Date(timestamp), size === 'compact' ? 'MMM' : 'MMM yyyy')} // Simpler format for compact
            stroke="#6b7280"
            fontSize={size === 'compact' ? 8 : 10} // Smaller font for compact
            dy={size === 'compact' ? 2 : 5}
            // Hide ticks completely in compact mode? Or just simplify? Let's simplify for now.
            // tick={size === 'compact' ? false : true} // Option to hide ticks
          />
          {/* Y Axis 1 (Left) */}
          <YAxis
            yAxisId={yAxis1Id}
            orientation="left"
            stroke="#8B5CF6"
            fontSize={size === 'compact' ? 8 : 10}
            dx={size === 'compact' ? -2 : -5}
            domain={['auto', 'auto']}
            // Hide label in compact mode
            label={size === 'compact' ? undefined : { value: `${metric1Info.name} (${metric1Info.unit})`, angle: -90, position: 'insideLeft', fill: '#8B5CF6', fontSize: 11, dy: 40 }}
            // Hide ticks completely in compact mode?
            // tick={size === 'compact' ? false : true}
          />
          {/* Y Axis 2 (Right) - Only render if not single metric */}
          {!isSingleMetric && (
            <YAxis
              yAxisId={yAxis2Id}
              orientation="right"
              stroke="#10B981"
              fontSize={size === 'compact' ? 8 : 10}
              dx={size === 'compact' ? 2 : 5}
              domain={['auto', 'auto']}
              // Hide label in compact mode
              label={size === 'compact' ? undefined : { value: `${metric2Info.name} (${metric2Info.unit})`, angle: 90, position: 'insideRight', fill: '#10B981', fontSize: 11, dy: -40 }}
              // Hide ticks completely in compact mode?
              // tick={size === 'compact' ? false : true}
            />
          )}

          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          {/* Conditionally render Legend */}
          {size !== 'compact' && <Legend verticalAlign="top" height={30} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />}

          {/* Render Metric 1 */}
          {metric1IsLine && (
            <Line
              yAxisId={yAxis1Id} // Always left axis for metric 1
              type="monotone"
              dataKey="metric1Value"
              name={metric1Info.name}
              stroke="#8B5CF6" // Color for axis 1
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
              connectNulls={false}
            />
          )}
          {metric1IsScatter && (
            <Scatter
              yAxisId={yAxis1Id} // Always left axis for metric 1
              dataKey="metric1Value"
              name={metric1Info.name}
              fill="#8B5CF6" // Color for axis 1
              shape="circle"
            />
          )}

          {/* Render Metric 2 - Only if not single metric */}
          {!isSingleMetric && metric2IsLine && (
            <Line
              yAxisId={yAxis2Id}
              type="monotone"
              dataKey="metric2Value"
              name={metric2Info.name}
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
              connectNulls={false}
            />
          )}
          {!isSingleMetric && metric2IsScatter && (
            <Scatter
              yAxisId={yAxis2Id}
              dataKey="metric2Value"
              name={metric2Info.name}
              fill="#10B981"
              shape="triangle"
            />
          )}
          {/* Also render a line connecting the scatter points if it's scatter data */}
          {metric1IsScatter && (
             <Line
               yAxisId={yAxis1Id}
               type="monotone" // Or linear, step, etc.
               dataKey="metric1Value"
               name={`${metric1Info.name} (Trend)`} // Indicate it's a connecting line
               stroke="#8B5CF6" // Match Y-axis color
               strokeWidth={1}
               strokeDasharray="3 3" // Dashed line style
               dot={false} // No dots on the line itself
               activeDot={false}
               connectNulls={true} // Connect across null values
               legendType="none" // Hide this connecting line from legend
             />
           )}
           {/* Connecting line for metric2 scatter points - Only if not single metric */}
           {!isSingleMetric && metric2IsScatter && (
             <Line
               yAxisId={yAxis2Id}
               type="monotone"
               dataKey="metric2Value"
               name={`${metric2Info.name} (Trend)`}
               stroke="#10B981"
               strokeWidth={1}
               strokeDasharray="3 3"
               dot={false}
               activeDot={false}
               connectNulls={true}
               legendType="none"
              />
           )}
            {/* NOTE: The connecting line for scatter plots might need adjustment or removal
                 if it causes issues within ComposedChart, but let's test first. */}

           {/* Conditionally render Brush */}
           {size !== 'compact' && (
             <Brush
                dataKey="dateValue"
                height={30}
                stroke="#8B5CF6"
                fill="#f3e8ff"
                startIndex={brushIndices?.startIndex}
                endIndex={brushIndices?.endIndex}
                tickFormatter={(timestamp) => format(new Date(timestamp), 'MMM dd')}
                onChange={handleBrushChange}
              >
                {/* Minimal chart inside brush */}
                <ComposedChart>
                   {metric1IsLine && <Line dataKey="metric1Value" stroke="#8B5CF6" dot={false} />}
                   {metric1IsScatter && <Scatter dataKey="metric1Value" fill="#8B5CF6" shape="circle" />}
                   {!isSingleMetric && metric2IsLine && <Line dataKey="metric2Value" stroke="#10B981" dot={false} />}
                   {!isSingleMetric && metric2IsScatter && <Scatter dataKey="metric2Value" fill="#10B981" shape="triangle" />}
                </ComposedChart>
              </Brush>
           )}

         </ComposedChart>
       </ResponsiveContainer>

       {/* Conditionally render Debug Tables */}
       {size !== 'compact' && (
         <div className={`mt-4 ${isSingleMetric ? '' : 'grid grid-cols-2 gap-4'} text-xs`}>
           {/* Metric 1 Table */}
           <div>
             <h4 className="font-semibold mb-1">{metric1Info.name} (dataSeries1)</h4>
             <table className="w-full border-collapse border border-gray-300">
               {/* ... table content ... */}
               <thead>
                 <tr className="bg-gray-100">
                   <th className="border border-gray-300 p-1">Date</th>
                   <th className="border border-gray-300 p-1">Value</th>
                 </tr>
               </thead>
               <tbody>
                 {(dataSeries1 || []).map((d, i) => (
                   <tr key={i}>
                     <td className="border border-gray-300 p-1">{d.date}</td>
                     <td className="border border-gray-300 p-1">{d.value}</td>
                   </tr>
                 ))}
                 {(dataSeries1 || []).length === 0 && (
                   <tr>
                     <td colSpan="2" className="border border-gray-300 p-1 text-center text-gray-500">No data</td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
           {/* Metric 2 Table */}
           {!isSingleMetric && (
             <div>
               <h4 className="font-semibold mb-1">{metric2Info.name} (dataSeries2)</h4>
               <table className="w-full border-collapse border border-gray-300">
                 {/* ... table content ... */}
                 <thead>
                   <tr className="bg-gray-100">
                     <th className="border border-gray-300 p-1">Date</th>
                     <th className="border border-gray-300 p-1">Value</th>
                   </tr>
                 </thead>
                 <tbody>
                   {(dataSeries2 || []).map((d, i) => (
                     <tr key={i}>
                       <td className="border border-gray-300 p-1">{d.date}</td>
                       <td className="border border-gray-300 p-1">{d.value}</td>
                     </tr>
                   ))}
                   {(dataSeries2 || []).length === 0 && (
                     <tr>
                       <td colSpan="2" className="border border-gray-300 p-1 text-center text-gray-500">No data</td>
                     </tr>
                   )}
                 </tbody>
               </table>
             </div>
           )}
         </div>
       )}
     </div>
   );
 };

export default AnalysisChartView;
