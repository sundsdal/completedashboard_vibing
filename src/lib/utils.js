import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const isOutOfRange = (valueStr, rangeStr) => {
  if (!valueStr || !rangeStr) return false;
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
  const value = parseFloat(valueStr);
  const rangeMatch = rangeStr.match(/([\d.]+)\s*-\s*([\d.]+)/);
  if (!rangeMatch || isNaN(value)) return false;
  const lower = parseFloat(rangeMatch[1]);
  const upper = parseFloat(rangeMatch[2]);
  return value < lower || value > upper;
};

export const formatDate = (dateString) => {
  if (!dateString) return 'Date unknown';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString;
  }
};

export const readFileAsBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result;
      // Ensure result is a string before calling indexOf
      if (typeof base64String === 'string') {
        const base64Data = base64String.substring(base64String.indexOf(',') + 1);
        resolve({ name: file.name, mimeType: file.type, data: base64Data }); // Include filename
      } else {
        reject(new Error('FileReader did not return a string.'));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

// Helper function to fetch file and convert to base64 object
export const fetchAndEncodeFile = async (url, mimeType, fileName) => { // Add fileName parameter
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} for ${url}`);
    }
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result;
        // Ensure result is a string before calling indexOf
        if (typeof base64String === 'string') {
          const base64Data = base64String.substring(base64String.indexOf(',') + 1);
          resolve({ name: fileName, mimeType: mimeType, data: base64Data }); // Include filename
        } else {
          reject(new Error('FileReader did not return a string.'));
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error(`Error fetching or encoding file ${url}:`, error);
    return null; // Return null or handle error as needed
  }
};
