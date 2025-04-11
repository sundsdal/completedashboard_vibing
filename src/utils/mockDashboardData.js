// Mock data specifically for the /mockdashboard route

export const mockDashboardPatientData = {
  analysisResult: {
    bloodResults: [
      // Add ~6 years of plausible B12 data
      { name: 'Vitamin B12', value: '420', unit: 'pg/mL', referenceRange: '200-900', date: '2019-02-10', type: 'Vitamin' },
      { name: 'Vitamin B12', value: '450', unit: 'pg/mL', referenceRange: '200-900', date: '2020-03-15', type: 'Vitamin' },
      { name: 'Vitamin B12', value: '480', unit: 'pg/mL', referenceRange: '200-900', date: '2021-04-10', type: 'Vitamin' },
      { name: 'Vitamin B12', value: '510', unit: 'pg/mL', referenceRange: '200-900', date: '2022-05-20', type: 'Vitamin' },
      { name: 'Vitamin B12', value: '490', unit: 'pg/mL', referenceRange: '200-900', date: '2023-04-05', type: 'Vitamin' },
      { name: 'Vitamin B12', value: '450', unit: 'pg/mL', referenceRange: '200-900', date: '2024-03-15', type: 'Vitamin' }, // Keep the most recent one from original mock
      // Other existing blood results
      { name: 'Hemoglobin', value: '13.8', unit: 'g/dL', referenceRange: '12.0-16.0', date: '2024-03-15', type: 'Blood Count' },
      { name: 'HbA1c', value: '5.4', unit: '%', referenceRange: '< 5.7', date: '2024-03-15', type: 'Metabolic' },
      // { name: 'Vitamin B12', value: '450', unit: 'pg/mL', referenceRange: '200-900', date: '2024-03-15', type: 'Vitamin' }, // Already added above
      { name: 'Vitamin D3', value: '35', unit: 'ng/mL', referenceRange: '30-100', date: '2024-03-15', type: 'Vitamin' },
      { name: 'WBC', value: '6.5', unit: 'x10^9/L', referenceRange: '4.0-11.0', date: '2024-03-15', type: 'Blood Count' },
      { name: 'Ferritin', value: '80', unit: 'ng/mL', referenceRange: '15-150', date: '2024-03-15', type: 'Iron' },
      { name: 'TSH', value: '2.1', unit: 'mIU/L', referenceRange: '0.4-4.0', date: '2024-03-15', type: 'Thyroid' },
      { name: 'Cholesterol', value: '190', unit: 'mg/dL', referenceRange: '<200', date: '2024-03-15', type: 'Lipid' },
    ],
    keyFacts: {
      age: "38",
      gender: "Female",
      allergies: ["Pollen"],
      vaccines: ["COVID-19", "Flu (2024)"],
      previousSurgeries: null,
      medications: ["Loratadine (seasonal)"],
      chronicConditions: ["Seasonal Allergies"],
      height: "165 cm",
      weight: "62 kg",
      smoking: "Never",
      drinking: "1-2 units/week",
    },
    medicalTimeline: [
      { date: "2024-03-15", eventDescription: "Routine Blood Work", eventType: "Lab Test" },
      { date: "2023-11-01", eventDescription: "Flu Vaccination", eventType: "Vaccination" },
      { date: "2023-04-20", eventDescription: "Consultation for Allergies", eventType: "Consultation" },
       { date: "2022-08-10", eventDescription: "COVID-19 Booster", eventType: "Vaccination" },
     ],
     // Generate ~6 years of monthly time series data for wearable metrics
     timeSeriesData: (() => {
         const data = [];
         const endDate = new Date(2024, 3, 1); // End date approx April 1st, 2024
         const startDate = new Date(endDate);
         startDate.setFullYear(startDate.getFullYear() - 6); // Go back 6 years

         let currentDate = new Date(startDate);

         while (currentDate <= endDate) {
             const dateStr = currentDate.toISOString().split('T')[0];

             // HRV (ms): Plausible range 40-100
             data.push({ metricKey: 'hrv', date: dateStr, value: Math.floor(Math.random() * 61) + 40, unit: 'ms' });
             // Heart Rate (bpm): Plausible range 50-90 resting
             data.push({ metricKey: 'heart_rate', date: dateStr, value: Math.floor(Math.random() * 41) + 50, unit: 'bpm' });
             // BP Systolic (mmHg): Plausible range 100-140
             data.push({ metricKey: 'blood_pressure_systolic', date: dateStr, value: Math.floor(Math.random() * 41) + 100, unit: 'mmHg' });
             // BP Diastolic (mmHg): Plausible range 60-90
             data.push({ metricKey: 'blood_pressure_diastolic', date: dateStr, value: Math.floor(Math.random() * 31) + 60, unit: 'mmHg' });
             // Sleep Hours (hrs): Plausible range 5-9
             data.push({ metricKey: 'sleep_hours', date: dateStr, value: (Math.random() * 4) + 5, unit: 'hrs' }); // Use float for hours
             // Step Count (steps): Plausible range 3000-15000
             data.push({ metricKey: 'step_count', date: dateStr, value: Math.floor(Math.random() * 12001) + 3000, unit: 'steps' });

             // Move to the next month (approx)
             currentDate.setMonth(currentDate.getMonth() + 1);
             // Add some day variation to avoid exact same day each month
             currentDate.setDate(Math.floor(Math.random() * 15) + 1);
         }
         return data;
     })(),
   },
   singleLineSummaryText: "38yo female presents for annual checkup, reports increased stress and occasional headaches.",
  mainPointsList: [
    "Routine annual health check.",
    "Reports increased work-related stress over last 6 months.",
    "Experiencing occasional tension headaches, approx 1-2 times/week.",
    "Generally feels well otherwise.",
    "Takes Loratadine for seasonal allergies.",
  ],
  // Add confirmedDemographics based on keyFacts for consistency
  confirmedDemographics: {
    age: "38",
    gender: "Female",
    allergies: ["Pollen"],
    vaccines: ["COVID-19", "Flu (2024)"],
    previousSurgeries: null,
    medications: ["Loratadine (seasonal)"],
    chronicConditions: ["Seasonal Allergies"],
    height: "165 cm",
    weight: "62 kg",
    smoking: "Never",
    drinking: "1-2 units/week",
  },
  isAnalysisLoading: false, // Added for state alignment
  analysisError: null,      // Added for state alignment, Added comma
  // Removed stray bracket from previous diff
  // Pre-select indices relevant to the summary/scenario
  selectedEventIndices: [0, 2], // Routine Blood Work, Consultation for Allergies, Added comma
  selectedBiomarkerIndices: [0, 1, 6, 7], // Hemoglobin, HbA1c, TSH, Cholesterol (example selection), Added comma
  // Add the attachedFiles array
  files: [ // Renamed from attachedFiles
    {
      name: "lab.pdf",
      url: "/lab.pdf", // Path relative to the public directory
      type: "application/pdf",
      description: "Recent Lab Results" // Example description
    },
    {
      name: "journal.pdf",
      url: "/journal.pdf",
      type: "application/pdf",
      description: "Patient Health Journal Entry" // Example description
    }
  ]
};
