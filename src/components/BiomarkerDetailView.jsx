import React from 'react';
import { useParams } from 'react-router-dom';
import useBiomarkerData from '../hooks/useBiomarkerData';
import { formatDate } from '../lib/utils';
import BiomarkerGraph from './BiomarkerGraph';

const BiomarkerDetailView = () => {
  const { biomarkerName } = useParams();
  const { data, isLoading, error } = useBiomarkerData(biomarkerName);

  // Render loading state
  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4 capitalize">{biomarkerName.replace(/-/g, ' ')}</h1>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4 capitalize">{biomarkerName.replace(/-/g, ' ')}</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  // Render data
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 capitalize">{biomarkerName.replace(/-/g, ' ')}</h1>
      
      {/* Latest Value Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Latest Measurement</h2>
        <div className="flex items-baseline mb-2">
          <span className="text-3xl font-bold text-gray-900">{data?.latestValue || 'N/A'}</span>
          <span className="text-xl text-gray-600 ml-2">{data?.latestUnit || ''}</span>
        </div>
        <div className="text-sm text-gray-600">
          <p>Test Date: {data?.latestDate ? formatDate(data.latestDate) : 'Unknown'}</p>
          <p>Reference Range: {data?.referenceRange || 'Not available'}</p>
        </div>
        <p className="mt-4 text-gray-700">{data?.description || 'No description available.'}</p>
      </div>
      
      {/* Biomarker Graph Section */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Explorable Graph</h2>
        {data?.historicalValues && data.historicalValues.length > 0 ? (
          <BiomarkerGraph
            historicalValues={data.historicalValues}
            unit={data.latestUnit}
            referenceRange={data.referenceRange}
          />
        ) : (
          <div className="bg-gray-100 p-8 rounded flex items-center justify-center">
            <p className="text-gray-500">No historical data available</p>
          </div>
        )}
      </div>
      
      {/* Extracted Values & Source Documents Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Extracted Values &amp; Source Documents</h2>
        {data?.extractedValues && data.extractedValues.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Date</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Value</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Source Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.extractedValues.map((item, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="py-3 px-4 text-sm text-gray-900">{formatDate(item.date)}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      <span className="font-medium">{item.value}</span>
                      <span className="text-gray-500 ml-1">{item.unit}</span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <div className="flex flex-col">
                        <span className="text-blue-600 hover:underline cursor-pointer">
                          {item.sourceDocument.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(item.sourceDocument.date)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-gray-100 p-8 rounded flex items-center justify-center">
            <p className="text-gray-500">No extracted values available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiomarkerDetailView;