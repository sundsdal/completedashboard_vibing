import { useState, useEffect } from 'react';

// Mock biomarker descriptions
const biomarkerDescriptions = {
  'vitamin-b12': 'Vitamin B12 is essential for nerve tissue health, brain function, and red blood cell production. It is involved in the metabolism of every cell in the body, especially affecting DNA synthesis, fatty acid, and amino acid metabolism.',
  'hemoglobin': 'Hemoglobin is a protein in red blood cells that carries oxygen from the lungs to the body\'s tissues and returns carbon dioxide from the tissues back to the lungs.',
  'hba1c': 'HbA1c (glycated hemoglobin) is a form of hemoglobin that is measured to identify the average plasma glucose concentration over prolonged periods of time. It is used as a marker for average blood glucose levels over the previous 3 months.',
  'vitamin-d3': 'Vitamin D3 helps the body absorb calcium and phosphorus, which are essential for building and maintaining strong bones. It also plays a role in immune function, cell growth, and inflammation reduction.',
  'wbc': 'White Blood Cell (WBC) count is a measure of the number of white blood cells in the body, which are part of the immune system and help fight infection and disease.',
  'ferritin': 'Ferritin is a blood protein that contains iron. A ferritin test helps your doctor understand how much iron your body stores.',
  'tsh': 'Thyroid Stimulating Hormone (TSH) is produced by the pituitary gland and regulates the production of hormones by the thyroid gland. It is used to diagnose and monitor thyroid disorders.',
  'cholesterol': 'Cholesterol is a waxy substance found in the blood. While the body needs cholesterol to build healthy cells, high levels can increase the risk of heart disease.'
};

// Function to generate mock data for a specific biomarker
const generateMockBiomarkerData = (biomarkerSlug) => {
  // Convert slug to a more readable format for searching in mock data
  const biomarkerName = biomarkerSlug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  // Mock data similar to what's in mockDashboardData.js
  const mockBloodResults = [
    // Vitamin B12 data
    { name: 'Vitamin B12', value: '420', unit: 'pg/mL', referenceRange: '200-900', date: '2019-02-10', type: 'Vitamin' },
    { name: 'Vitamin B12', value: '450', unit: 'pg/mL', referenceRange: '200-900', date: '2020-03-15', type: 'Vitamin' },
    { name: 'Vitamin B12', value: '480', unit: 'pg/mL', referenceRange: '200-900', date: '2021-04-10', type: 'Vitamin' },
    { name: 'Vitamin B12', value: '510', unit: 'pg/mL', referenceRange: '200-900', date: '2022-05-20', type: 'Vitamin' },
    { name: 'Vitamin B12', value: '490', unit: 'pg/mL', referenceRange: '200-900', date: '2023-04-05', type: 'Vitamin' },
    { name: 'Vitamin B12', value: '450', unit: 'pg/mL', referenceRange: '200-900', date: '2024-03-15', type: 'Vitamin' },
    // Other biomarkers
    { name: 'Hemoglobin', value: '13.8', unit: 'g/dL', referenceRange: '12.0-16.0', date: '2024-03-15', type: 'Blood Count' },
    { name: 'HbA1c', value: '5.4', unit: '%', referenceRange: '< 5.7', date: '2024-03-15', type: 'Metabolic' },
    { name: 'Vitamin D3', value: '35', unit: 'ng/mL', referenceRange: '30-100', date: '2024-03-15', type: 'Vitamin' },
    { name: 'WBC', value: '6.5', unit: 'x10^9/L', referenceRange: '4.0-11.0', date: '2024-03-15', type: 'Blood Count' },
    { name: 'Ferritin', value: '80', unit: 'ng/mL', referenceRange: '15-150', date: '2024-03-15', type: 'Iron' },
    { name: 'TSH', value: '2.1', unit: 'mIU/L', referenceRange: '0.4-4.0', date: '2024-03-15', type: 'Thyroid' },
    { name: 'Cholesterol', value: '190', unit: 'mg/dL', referenceRange: '<200', date: '2024-03-15', type: 'Lipid' },
  ];

  // Filter results for the specific biomarker
  const biomarkerResults = mockBloodResults.filter(result => 
    result.name.toLowerCase().includes(biomarkerName.toLowerCase())
  );

  if (biomarkerResults.length === 0) {
    return null;
  }

  // Sort by date (newest first)
  biomarkerResults.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Get the latest result
  const latestResult = biomarkerResults[0];

  // Create mock source documents
  const mockSourceDocuments = [
    { id: 'doc1', name: 'Annual Physical Lab Results', date: '2024-03-15' },
    { id: 'doc2', name: 'Specialist Consultation', date: '2023-04-05' },
    { id: 'doc3', name: 'Previous Lab Results', date: '2022-05-20' },
  ];

  // Create extracted values with source documents
  const extractedValues = biomarkerResults.map((result, index) => ({
    value: result.value,
    unit: result.unit,
    date: result.date,
    sourceDocument: mockSourceDocuments[index % mockSourceDocuments.length]
  }));

  // Create historical values for the graph
  const historicalValues = biomarkerResults.map(result => ({
    value: parseFloat(result.value),
    date: result.date
  }));

  return {
    latestValue: latestResult.value,
    latestUnit: latestResult.unit,
    latestDate: latestResult.date,
    referenceRange: latestResult.referenceRange,
    type: latestResult.type,
    description: biomarkerDescriptions[biomarkerSlug] || `Information about ${biomarkerName}`,
    historicalValues,
    extractedValues
  };
};

/**
 * Hook to fetch and manage biomarker data
 * @param {string} biomarkerSlug - The slug identifier for the biomarker
 * @returns {Object} Biomarker data and loading state
 */
export const useBiomarkerData = (biomarkerSlug) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBiomarkerData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // In a real application, this would be an API call
        // For now, we'll use mock data
        setTimeout(() => {
          const mockData = generateMockBiomarkerData(biomarkerSlug);
          
          if (mockData) {
            setData(mockData);
          } else {
            setError(`No data found for biomarker: ${biomarkerSlug}`);
          }
          
          setIsLoading(false);
        }, 500); // Simulate network delay
      } catch (err) {
        setError(`Error fetching biomarker data: ${err.message}`);
        setIsLoading(false);
      }
    };

    if (biomarkerSlug) {
      fetchBiomarkerData();
    } else {
      setError('No biomarker specified');
      setIsLoading(false);
    }
  }, [biomarkerSlug]);

  return {
    data,
    isLoading,
    error
  };
};

export default useBiomarkerData;