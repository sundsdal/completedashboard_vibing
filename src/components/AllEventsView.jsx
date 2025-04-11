import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // Import useOutletContext and useNavigate
// Removed Link import
import { ArrowLeftIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';

// Helper to format date string (copied from SummaryDashboard for now, consider moving to utils)
const formatDate = (dateString) => {
  if (!dateString) return 'Date unknown';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString; // Return original if parsing fails
  }
};

const AllEventsView = () => {
  // Get data from Outlet context
  const { dashboardData } = useOutletContext();
  const navigate = useNavigate();

  // Extract timeline, provide default
  const medicalTimeline = dashboardData?.analysisResult?.medicalTimeline || [];

  // Handler for back button
  const handleBack = () => navigate('/');
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">All Health Events</h3>
        {/* Back button */}
        {/* Use local handler for navigation */}
        <button onClick={handleBack} className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center focus:outline-none">
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Dashboard
        </button>
      </div>
      <div className="space-y-4">
        {medicalTimeline.length > 0 ? (
          medicalTimeline.map((event, i) => (
            <div key={i} className="flex items-start space-x-3 border-b border-gray-100 pb-3 last:border-b-0 last:pb-0">
              <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                 {/* Basic icon, could be enhanced if type is consistently available */}
                 <CalendarDaysIcon className="h-4 w-4 text-gray-500" />
              </div>
              <div className="flex-grow">
                 <div className="flex justify-between items-center mb-0.5">
                    <p className="text-sm font-medium text-gray-800">{event.eventDescription || 'Event description missing'}</p>
                    {/* Display eventType tag if available */}
                    {event.eventType && (
                      <span className={`text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 whitespace-nowrap`}>
                        {event.eventType}
                      </span>
                    )}
                 </div>
                 <p className="text-xs text-gray-500">{formatDate(event.date)}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">No health events available.</p>
        )}
      </div>
    </div>
  );
};

export default AllEventsView;
