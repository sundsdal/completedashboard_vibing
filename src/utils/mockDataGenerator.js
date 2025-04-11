import { subYears, subMonths, subDays, subHours, eachYearOfInterval, eachMonthOfInterval, eachDayOfInterval, eachHourOfInterval, formatISO } from 'date-fns';

// --- Configuration ---
export const NUM_YEARS = 6; // Export this constant
const LIFESTYLE_CHANGE_YEAR = 3; // Change happened 3 years ago
const CURRENT_DATE = new Date();
const START_DATE = subYears(CURRENT_DATE, NUM_YEARS);

// --- Helper Functions ---

// Generates a random number within a range, potentially trending
const randomInRange = (min, max, trend = 0, progress = 0) => {
  // Apply trend: linear interpolation towards min or max based on trend direction
  const base = Math.random() * (max - min) + min;
  const trendAdjustment = (trend > 0 ? (max - base) : (base - min)) * trend * progress;
  return base + trendAdjustment;
};

// Simulate lifestyle impact (0 = start, 1 = full effect after change)
const getLifestyleImpact = (date) => {
  const changeDate = subYears(CURRENT_DATE, LIFESTYLE_CHANGE_YEAR);
  if (date < changeDate) return 0;
  // Simple linear impact scaling over the LIFESTYLE_CHANGE_YEAR period
  const timeSinceChange = date.getTime() - changeDate.getTime();
  const totalChangeDuration = LIFESTYLE_CHANGE_YEAR * 365 * 24 * 60 * 60 * 1000; // Approx
  return Math.min(1, timeSinceChange / totalChangeDuration);
};


// --- Blood Test Data Generation ---

const generateBloodTestData = () => {
  const results = [];
  const testDates = eachYearOfInterval({ start: START_DATE, end: CURRENT_DATE });

  testDates.forEach(date => {
    const lifestyleImpact = getLifestyleImpact(date);

    // Simulate trends based on lifestyle change
    results.push({
      date: formatISO(date),
      name: 'Hemoglobin',
      value: randomInRange(13.5, 15.5, -0.1, lifestyleImpact).toFixed(1), // Slight decrease potential
      unit: 'g/dL',
      referenceRange: '13.5-17.5',
      type: 'Blood Count'
    });
    results.push({
      date: formatISO(date),
      name: 'HbA1c',
      value: randomInRange(5.0, 5.7, 0.5, lifestyleImpact).toFixed(1), // Increase potential
      unit: '%',
      referenceRange: '< 5.7',
      type: 'Metabolic'
    });
    results.push({
      date: formatISO(date),
      name: 'Vitamin B12',
      value: randomInRange(300, 700, -0.3, lifestyleImpact).toFixed(0), // Decrease potential
      unit: 'pg/mL',
      referenceRange: '200-900',
      type: 'Vitamin'
    });
    results.push({
      date: formatISO(date),
      name: 'Vitamin D3',
      value: randomInRange(30, 50, -0.4, lifestyleImpact).toFixed(0), // Decrease potential
      unit: 'ng/mL',
      referenceRange: '30-100',
      type: 'Vitamin'
    });
    results.push({
      date: formatISO(date),
      name: 'WBC',
      // Start lower-mid normal, slight upward trend after lifestyle change
      value: randomInRange(4.5, 7.0, 0.15, lifestyleImpact).toFixed(1),
      unit: 'x10^9/L',
      referenceRange: '4.0-11.0',
      type: 'Blood Count'
    });
    results.push({
      date: formatISO(date),
      name: 'Ferritin',
      // Start mid-high normal, moderate downward trend after lifestyle change
      value: randomInRange(70, 150, -0.3, lifestyleImpact).toFixed(0),
      unit: 'ng/mL',
      // Assuming female reference range, adjust if needed
      referenceRange: '15-150',
      type: 'Iron'
    });
  });
  return results;
};


// --- Wearable Data Generation (Deterministic Trends + Variability) ---

// Helper to add sinusoidal variation
const addVariability = (base, amplitude, period, date) => {
    // Use month for yearly cycle, day for monthly cycle, hour for daily cycle
    let timeValue;
    if (period === 'year') timeValue = date.getMonth(); // 0-11
    else if (period === 'month') timeValue = date.getDate(); // 1-31
    else if (period === 'day') timeValue = date.getHours(); // 0-23
    else timeValue = 0;

    const cyclePosition = (timeValue / (period === 'year' ? 12 : period === 'month' ? 30 : 24)) * 2 * Math.PI;
    return base + amplitude * Math.sin(cyclePosition);
};


const generateWearableData = () => {
  const data = {
    monthly: [],
    daily: [],
    hourly: []
  };

  // --- Monthly Averages (6 years) ---
  const months = eachMonthOfInterval({ start: START_DATE, end: CURRENT_DATE });
  months.forEach(month => {
    const lifestyleImpact = getLifestyleImpact(month);
    const baseHr = 65 + 10 * lifestyleImpact; // Starts 65, trends to 75
    const baseSysBp = 115 + 10 * lifestyleImpact; // Starts 115, trends to 125
    const baseDiaBp = 75 + 5 * lifestyleImpact; // Starts 75, trends to 80
    const baseSleep = 7.8 - 1.0 * lifestyleImpact; // Starts 7.8, trends to 6.8
    const baseHrv = 55 - 15 * lifestyleImpact; // Starts 55, trends to 40
    const baseSteps = 9000 - 4000 * lifestyleImpact; // Starts 9k, trends to 5k

    data.monthly.push({
      date: formatISO(month),
      heartRateAvg: addVariability(baseHr, 2, 'year', month).toFixed(0), // +/- 2 bpm yearly cycle
      bpSystolicAvg: addVariability(baseSysBp, 3, 'year', month).toFixed(0), // +/- 3 mmHg yearly cycle
      bpDiastolicAvg: addVariability(baseDiaBp, 2, 'year', month).toFixed(0), // +/- 2 mmHg yearly cycle
      sleepHoursAvg: addVariability(baseSleep, 0.3, 'year', month).toFixed(1), // +/- 0.3 hrs yearly cycle
      hrvAvg: addVariability(baseHrv, 5, 'year', month).toFixed(0), // +/- 5 ms yearly cycle
      stepCountAvg: addVariability(baseSteps, 1000, 'year', month).toFixed(0), // +/- 1000 steps yearly cycle
    });
  });

  // --- Daily Averages (Last 30 days) ---
  const last30Days = eachDayOfInterval({ start: subDays(CURRENT_DATE, 29), end: CURRENT_DATE }); // Ensure 30 days total
  last30Days.forEach(day => {
    const lifestyleImpact = getLifestyleImpact(day); // Use current impact for recent data
    // Get the corresponding month's average as a baseline for daily variation
    const monthStr = formatISO(day, { representation: 'date' }).substring(0, 7);
    const monthlyBaseline = data.monthly.find(m => m.date.startsWith(monthStr)) || data.monthly[data.monthly.length - 1]; // Fallback to last month

    // Apply daily variability around the monthly baseline, maintaining the trend
    data.daily.push({
      date: formatISO(day),
      heartRateAvg: addVariability(parseFloat(monthlyBaseline.heartRateAvg), 3, 'month', day).toFixed(0), // +/- 3 bpm monthly cycle
      bpSystolicAvg: addVariability(parseFloat(monthlyBaseline.bpSystolicAvg), 4, 'month', day).toFixed(0), // +/- 4 mmHg monthly cycle
      bpDiastolicAvg: addVariability(parseFloat(monthlyBaseline.bpDiastolicAvg), 3, 'month', day).toFixed(0), // +/- 3 mmHg monthly cycle
      sleepHours: addVariability(parseFloat(monthlyBaseline.sleepHoursAvg), 0.5, 'month', day).toFixed(1), // +/- 0.5 hrs monthly cycle (reflects sleep issues more)
      hrv: addVariability(parseFloat(monthlyBaseline.hrvAvg), 7, 'month', day).toFixed(0), // +/- 7 ms monthly cycle
      stepCount: addVariability(parseFloat(monthlyBaseline.stepCountAvg), 1500, 'month', day).toFixed(0), // +/- 1500 steps monthly cycle
    });
  });

  // --- Hourly Data (Last 24 hours) ---
  const last24Hours = eachHourOfInterval({ start: subHours(CURRENT_DATE, 23), end: CURRENT_DATE }); // Ensure 24 hours total
  last24Hours.forEach(hour => {
     const lifestyleImpact = getLifestyleImpact(hour); // Use current impact
     const hourOfDay = hour.getHours();
     const isSleeping = hourOfDay < 6 || hourOfDay >= 22; // Adjusted sleep window

     // Get corresponding daily average as baseline
     const dayStr = formatISO(hour, { representation: 'date' });
     const dailyBaseline = data.daily.find(d => d.date.startsWith(dayStr)) || data.daily[data.daily.length - 1]; // Fallback to last day

     // Simulate hourly variations based on sleep/wake
     let currentHr = parseFloat(dailyBaseline.heartRateAvg);
     let currentHrv = parseFloat(dailyBaseline.hrv);
     let currentSteps = 0;

     if (isSleeping) {
         currentHr = addVariability(currentHr * 0.85, 2, 'day', hour); // Lower HR during sleep
         currentHrv = addVariability(currentHrv * 1.1, 4, 'day', hour); // Higher HRV during sleep
     } else {
         // Simulate higher HR/lower HRV during typical active hours (e.g., 8am - 8pm)
         if (hourOfDay >= 8 && hourOfDay < 20) {
             currentHr = addVariability(currentHr * 1.1, 5, 'day', hour);
             currentHrv = addVariability(currentHrv * 0.9, 5, 'day', hour);
             currentSteps = addVariability(150, 100, 'day', hour); // Base steps + variability during day
         } else {
             // Shoulder hours (morning/evening)
             currentHr = addVariability(currentHr, 3, 'day', hour);
             currentHrv = addVariability(currentHrv, 3, 'day', hour);
             currentSteps = addVariability(50, 50, 'day', hour);
         }
     }

     data.hourly.push({
      date: formatISO(hour),
      heartRate: Math.max(45, currentHr).toFixed(0), // Ensure minimum HR
      // Simulate BP with less hourly fluctuation, closer to daily avg
      bpSystolic: addVariability(parseFloat(dailyBaseline.bpSystolicAvg), 2, 'day', hour).toFixed(0),
      bpDiastolic: addVariability(parseFloat(dailyBaseline.bpDiastolicAvg), 2, 'day', hour).toFixed(0),
      sleepHours: isSleeping ? 1 : 0, // 1 if sleeping during this hour
      hrv: Math.max(20, currentHrv).toFixed(0), // Ensure minimum HRV
      stepCount: Math.max(0, currentSteps).toFixed(0), // Ensure non-negative steps
    });
  });

  return data;
};


// --- Main Export ---

export const generateMockAnalysisData = () => {
  return {
    bloodTests: generateBloodTestData(),
    wearables: generateWearableData(),
  };
};

// Example Usage (for testing):
// const mockData = generateMockAnalysisData();
// console.log("Blood Tests:", mockData.bloodTests.slice(0, 10));
// console.log("Wearables Monthly:", mockData.wearables.monthly.slice(0, 5));
// console.log("Wearables Daily:", mockData.wearables.daily.slice(0, 5));
// console.log("Wearables Hourly:", mockData.wearables.hourly.slice(0, 5));
