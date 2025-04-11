import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // Import useOutletContext and useNavigate
import {
  UserIcon,
  MapPinIcon,
  CalendarDaysIcon,
  TagIcon,
  ChevronRightIcon,
  ArrowTrendingUpIcon,
  HeartIcon,
  BeakerIcon, // Placeholder for Biomarkers section icon
  DocumentTextIcon, // Placeholder for Summary section icon
  ListBulletIcon, // Placeholder for Consultation Overview
  IdentificationIcon, // Placeholder for Key Health Facts
  BriefcaseIcon, // Placeholder for Health Events
  WifiIcon, // Placeholder for Wearables
} from '@heroicons/react/24/outline';
// Removed Link import
import { CheckCircleIcon, XCircleIcon, ChevronRightIcon as ChevronRightSolidIcon } from '@heroicons/react/24/solid';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'; // Added LineChart, Line

// --- Mock Data ---
// Removed mockHealthEvents

const mockWearablesData = {
  stepCount: {
    value: '1,235',
    period: 'Last 7 days',
    trend: 'up', // 'up', 'down', or null
    chartData: [
      { name: 'M', steps: 800 }, { name: 'T', steps: 1100 }, { name: 'W', steps: 950 },
      { name: 'T', steps: 1300 }, { name: 'F', steps: 1500 }, { name: 'S', steps: 1800 },
      { name: 'S', steps: 1235 },
    ],
  },
  heartRate: {
    // Update value to reflect latest average, for example
    value: '72 bpm', // Example: Latest average
    period: 'Last 7 days',
    trend: null,
    // Add avgHr and restingHr to chartData
    chartData: [
      { name: 'M', avgHr: 75, restingHr: 65 },
      { name: 'T', avgHr: 73, restingHr: 63 },
      { name: 'W', avgHr: 70, restingHr: 60 },
      { name: 'T', avgHr: 71, restingHr: 61 },
      { name: 'F', avgHr: 74, restingHr: 64 },
      { name: 'S', avgHr: 76, restingHr: 66 },
      { name: 'S', avgHr: 72, restingHr: 62 }, // Latest values
    ],
  },
};

const mockBloodResults = [
    { name: 'Testosterone', value: '450', unit: 'ng/dL', referenceRange: '270-1070', date: 'Feb 12, 2025', type: 'Hormone' },
    { name: 'CRP', value: '16.3', unit: 'µmol/L', referenceRange: '<5', date: 'May 22, 2025', type: 'Inflammation' },
    { name: 'Hemoglobin', value: '15.2', unit: 'g/dL', referenceRange: '13.4 - 17.0', date: 'Jan 5, 2025', type: 'Blood Count' },
    { name: 'Glucose', value: '5.1', unit: 'mmol/L', referenceRange: '3.9 - 5.5', date: 'Jan 5, 2025', type: 'Metabolic' },
];
// --- End Mock Data ---


// Helper function to determine if a blood value is out of range
const isOutOfRange = (valueStr, rangeStr) => {
  if (!valueStr || !rangeStr) return false;
  // Handle ranges like "<5" or ">10"
  if (rangeStr.startsWith('<')) {
    const limit = parseFloat(rangeStr.substring(1));
    const value = parseFloat(valueStr);
    return !isNaN(value) && !isNaN(limit) && value >= limit;
  }
  if (rangeStr.startsWith('>')) {
     const limit = parseFloat(rangeStr.substring(1));
     const value = parseFloat(valueStr);
     return !isNaN(value) && !isNaN(limit) && value <= limit;
  }
  // Handle standard ranges "lower - upper"
  const value = parseFloat(valueStr);
  const rangeMatch = rangeStr.match(/([\d.]+)\s*-\s*([\d.]+)/);
  if (!rangeMatch || isNaN(value)) return false;
  const lower = parseFloat(rangeMatch[1]);
  const upper = parseFloat(rangeMatch[2]);
  return value < lower || value > upper;
};

// Helper to format date string (simple example)
const formatDate = (dateString) => {
  if (!dateString) return 'Date unknown';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString; // Return original if parsing fails
  }
};

// Updated Chart Component for Wearables (handles both bar and line)
const WearableChart = ({ data, type = 'bar' }) => {
  const chartMargin = { top: 10, right: 5, left: -25, bottom: 0 }; // Adjusted left margin for YAxis labels if shown

  const renderTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-700/80 text-white p-1.5 rounded shadow-lg text-xs">
          <p className="font-semibold">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };


  if (type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={90}> {/* Reduced height */}
        <LineChart data={data} margin={chartMargin}>
          <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} dy={5} />
          <YAxis axisLine={false} tickLine={false} fontSize={10} dx={-5} domain={['dataMin - 5', 'dataMax + 5']} />
          <Tooltip content={renderTooltip} />
          {/* Add Legend if desired */}
          {/* <Legend verticalAlign="top" height={30} iconSize={10} wrapperStyle={{ fontSize: '10px' }} /> */}
          <Line type="monotone" dataKey="avgHr" name="Avg HR" stroke="#8B5CF6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" dataKey="restingHr" name="Resting HR" stroke="#a8a29e" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // Default to Bar Chart (for steps)
  return (
    <ResponsiveContainer width="100%" height={90}> {/* Reduced height */}
      <BarChart data={data} margin={chartMargin}>
        <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} dy={5} />
        <YAxis hide={true} />
        <Tooltip content={renderTooltip} cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }} />
        <Bar dataKey="steps" name="Steps" fill="#A855F7" radius={[4, 4, 0, 0]} barSize={10}>
           {data.map((entry, index) => (
             <Cell key={`cell-${index}`} fill={index === data.length - 1 ? '#8B5CF6' : '#D8B4FE'} />
           ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};


const SummaryDashboard = () => {
  // Get data from Outlet context provided by MainLayout
  const { dashboardData, source } = useOutletContext();
  const navigate = useNavigate(); // Hook for navigation

  // Extract data from dashboardData, providing defaults
  const analysisResult = dashboardData?.analysisResult || {};
  const singleLineSummary = dashboardData?.singleLineSummaryText || 'Summary not available.';
  const mainPoints = dashboardData?.mainPointsList || [];
  // Indices might still be useful if passed in state, but let's rely on full data for now
  // const selectedEventIndices = dashboardData?.selectedEventIndices || [];
  // const selectedBiomarkerIndices = dashboardData?.selectedBiomarkerIndices || [];

  // Define navigation handlers locally
  const handleShowAllEvents = () => navigate('/events');
  const handleShowAllBiomarkers = () => navigate('/biomarkers');
  // Get full lists from the extracted analysisResult
  const allBloodResults = analysisResult.bloodResults || [];
  const allMedicalTimeline = analysisResult.medicalTimeline || [];
  const keyFacts = analysisResult.keyFacts || {};

  // Filter lists based on selected indices for dashboard display
  // Simplify dashboard display logic: Show first few items from the full lists
  // Remove reliance on selected indices for this view, as they might not be passed
  const dashboardBloodResults = allBloodResults.slice(0, 4); // Show first 4 biomarkers
  const dashboardMedicalTimeline = allMedicalTimeline.slice(0, 5); // Show first 5 events

  // Use mock data for wearables only
  const wearablesData = mockWearablesData;

  // Helper to render Key Health Facts items
  const renderKeyFact = (label, value, icon) => {
    if (!value || (Array.isArray(value) && value.length === 0)) return null;
    const displayValue = Array.isArray(value) ? value.join(', ') : value;
    return (
      <div className="flex items-start space-x-2">
        {icon && React.cloneElement(icon, { className: "h-5 w-5 text-gray-500 mt-0.5" })}
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-sm font-medium text-gray-800">{displayValue}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4"> {/* Reduced main spacing */}

      {/* Row 1: Summary and Consultation Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Summary */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow flex items-start space-x-4"> {/* p-4 */}
          <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
            <DocumentTextIcon className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Summary</h3>
            <p className="text-xl font-medium text-gray-800">{singleLineSummary || 'Summary not available.'}</p>
          </div>
        </div>

        {/* Consultation Overview */}
        <div className="bg-white p-4 rounded-lg shadow"> {/* p-4 */}
           <div className="flex justify-between items-center mb-2"> {/* mb-2 */}
             <h3 className="text-xs font-semibold text-gray-500 uppercase">Consultation Overview</h3>
             <a href="#" className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center">
               See onboarding survey <ChevronRightIcon className="h-3 w-3 ml-1" />
             </a>
           </div>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700 marker:text-gray-400"> {/* space-y-1 */}
            {mainPoints && mainPoints.length > 0
              ? mainPoints.map((point, i) => <li key={i}>{point}</li>)
              : <li>No main points available.</li>}
          </ol>
        </div>
      </div>

      {/* Row 2: Key Health Facts, Health Events, Wearables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Key Health Facts */}
        <div className="bg-white p-4 rounded-lg shadow"> {/* p-4 */}
          <div className="flex justify-between items-center mb-3"> {/* mb-3 */}
            <h3 className="text-xs font-semibold text-gray-500 uppercase">Key health facts</h3>
            <a href="#" className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center">
              See all <ChevronRightIcon className="h-3 w-3 ml-1" />
            </a>
          </div>
          <div className="space-y-3"> {/* space-y-3 */}
            {renderKeyFact('Height', keyFacts?.height || 'N/A', <UserIcon />)}
            {renderKeyFact('Weight', keyFacts?.weight || 'N/A', <UserIcon />)}
            {renderKeyFact('Smoking', keyFacts?.smoking || 'N/A', <UserIcon />)}
            {renderKeyFact('Drinking', keyFacts?.drinking || 'N/A', <UserIcon />)}
            {renderKeyFact('Allergies', keyFacts?.allergies, <TagIcon />)}
            {renderKeyFact('Vaccinations', keyFacts?.vaccines, <TagIcon />)}
            {/* Add more facts as needed */}
          </div>
        </div>

        {/* Health Events */}
        <div className="bg-white p-4 rounded-lg shadow"> {/* p-4 */}
          <div className="flex justify-between items-center mb-3"> {/* mb-3 */}
            <h3 className="text-xs font-semibold text-gray-500 uppercase">Health events</h3>
            {/* Use local handler for navigation */}
            <button onClick={handleShowAllEvents} className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center focus:outline-none">
              See all <ChevronRightIcon className="h-3 w-3 ml-1" />
            </button>
          </div>
          <div className="space-y-3"> {/* space-y-3 */}
            {/* Use the filtered dashboardMedicalTimeline */}
            {dashboardMedicalTimeline.length > 0 ? (
              dashboardMedicalTimeline.map((event, i) => {
                // Summarize description to max 5 words
                const words = (event.eventDescription || '').split(' ');
                const summary = words.slice(0, 5).join(' ') + (words.length > 5 ? '...' : '');

                // Determine icon and tag color based on eventType (add more types as needed)
                let eventIcon = <CalendarDaysIcon className="h-4 w-4 text-gray-500" />;
                let tagColor = 'bg-gray-100 text-gray-700';
                const typeLower = event.eventType?.toLowerCase();

                if (typeLower?.includes('consultation') || typeLower?.includes('appointment')) {
                  eventIcon = <UserIcon className="h-4 w-4 text-yellow-600" />;
                  tagColor = 'bg-yellow-100 text-yellow-700';
                } else if (typeLower?.includes('imaging') || typeLower?.includes('x-ray') || typeLower?.includes('scan')) {
                  eventIcon = <BeakerIcon className="h-4 w-4 text-blue-600" />;
                  tagColor = 'bg-blue-100 text-blue-700';
                } else if (typeLower?.includes('surgery')) {
                  eventIcon = <BriefcaseIcon className="h-4 w-4 text-red-600" />;
                  tagColor = 'bg-red-100 text-red-700';
                } else if (typeLower?.includes('dental')) {
                   eventIcon = <UserIcon className="h-4 w-4 text-green-600" />; // Re-using UserIcon for Dental
                   tagColor = 'bg-green-100 text-green-700';
                } else if (typeLower?.includes('medication')) {
                   eventIcon = <TagIcon className="h-4 w-4 text-indigo-600" />; // Using TagIcon for medication
                   tagColor = 'bg-indigo-100 text-indigo-700';
                }

                return (
                  <div key={i} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      {eventIcon}
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-center mb-0.5">
                        {/* Display summarized description */}
                        <p className="text-sm font-medium text-gray-800">{summary || 'Event description missing'}</p>
                        {/* Display eventType tag */}
                        {event.eventType && (
                          <span className={`text-xs px-1.5 py-0.5 rounded ${tagColor} whitespace-nowrap`}>
                            {event.eventType}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{formatDate(event.date)}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-gray-500">No health events available.</p>
            )}
          </div>
        </div>

        {/* Wearables Data */}
        <div className="bg-white p-4 rounded-lg shadow"> {/* p-4 */}
          <div className="flex justify-between items-center mb-3"> {/* mb-3 */}
            <h3 className="text-xs font-semibold text-gray-500 uppercase">Wearables data</h3>
            <a href="#" className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center">
              See all <ChevronRightIcon className="h-3 w-3 ml-1" />
            </a>
          </div>
          <div className="space-y-4"> {/* space-y-4 */}
            {/* Step Count */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <p className="text-sm font-medium text-gray-800">Step count</p>
                <div className="flex items-center space-x-1">
                  <span className="text-lg font-semibold text-gray-900">{wearablesData.stepCount.value}</span>
                  {wearablesData.stepCount.trend === 'up' && <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />}
                  {/* Add down trend icon if needed */}
                  <ChevronRightSolidIcon className="h-4 w-4 text-gray-400 cursor-pointer" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-2">{wearablesData.stepCount.period}</p>
              <WearableChart data={wearablesData.stepCount.chartData} />
            </div>
            {/* Heart Rate - Now uses Line Chart */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <p className="text-sm font-medium text-gray-800">Heart rate</p>
                 <div className="flex items-center space-x-1">
                   {/* Display latest average HR */}
                  <span className="text-lg font-semibold text-gray-900">{wearablesData.heartRate.value}</span>
                  {/* Add trend icons if needed */}
                  <ChevronRightSolidIcon className="h-4 w-4 text-gray-400 cursor-pointer" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-2">{wearablesData.heartRate.period}</p>
              {/* Pass type='line' to render LineChart */}
              <WearableChart data={wearablesData.heartRate.chartData} type="line" />
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Biomarkers */}
      {/* Render section if there are results to show (either selected or fallback) */}
      {dashboardBloodResults && dashboardBloodResults.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow"> {/* p-4 */}
          <div className="flex justify-between items-center mb-3"> {/* mb-3 */}
            <h3 className="text-xs font-semibold text-gray-500 uppercase">Biomarkers</h3>
             {/* Use local handler for navigation */}
            <button onClick={handleShowAllBiomarkers} className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center focus:outline-none">
              See all <ChevronRightIcon className="h-3 w-3 ml-1" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"> {/* gap-3 */}
             {/* Use the filtered dashboardBloodResults */}
            {dashboardBloodResults.map((result, i) => {
              const outOfRange = isOutOfRange(result.value, result.referenceRange);
              const status = outOfRange ? 'Out of range' : 'Normal';
              const statusColor = outOfRange ? 'text-red-600' : 'text-green-600';
              const statusIcon = outOfRange
                ? <XCircleIcon className={`h-4 w-4 ${statusColor}`} />
                : <CheckCircleIcon className={`h-4 w-4 ${statusColor}`} />;

              return (
                <div key={i} className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition-shadow duration-200">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-800">{result.name || 'Unnamed Test'}</p>
                    <div className={`flex items-center space-x-1 text-xs font-medium ${statusColor}`}>
                      {statusIcon}
                      <span>{status}</span>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">
                    {result.value || '-'}
                    <span className="text-base font-normal text-gray-500 ml-1">{result.unit || ''}</span>
                  </p>
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>{formatDate(result.date) || 'Date unknown'}</span> {/* Assuming date exists */}
                    <ChevronRightSolidIcon className="h-4 w-4 text-gray-400 cursor-pointer" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default SummaryDashboard;
