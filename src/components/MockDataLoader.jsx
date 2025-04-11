import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Adjust path if needed, assuming mockDashboardData.js is in ../utils/
import { mockDashboardPatientData } from '../utils/mockDashboardData';

function MockDataLoader({ onLoadMock }) { // Expect onLoadMock prop from App.jsx
  const navigate = useNavigate();

  useEffect(() => {
    if (!onLoadMock) {
      console.error("MockDataLoader: onLoadMock prop is missing!");
      return; // Prevent execution if prop is not passed
    }
    // Call the handler passed from App.jsx which sets state and navigates
    console.log("MockDataLoader: Calling onLoadMock handler...");
    onLoadMock();
    // Removed state setting and navigation logic, now handled in App.jsx's handleLoadMockData
  }, [onLoadMock]); // Dependency array includes onLoadMock

  // Render null or a loading indicator while redirecting
  return null;
  // Or: return <div>Loading mock dashboard...</div>;
}

export default MockDataLoader;