import React from 'react';
import { CogIcon, SparklesIcon, PencilSquareIcon, PlayIcon, TrashIcon } from '@heroicons/react/24/outline';

const QuestionnaireList = ({ questionnaires, onEdit, onDelete, onSimulate }) => {

  const getIcon = (type) => {
    switch (type) {
      case 'strict':
        return <CogIcon className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0" title="Strict" />;
      case 'ai':
        return <SparklesIcon className="h-5 w-5 text-purple-500 mr-2 flex-shrink-0" title="AI Guided" />;
      default:
        return null;
    }
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
            <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creator</th>
            <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
            <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {questionnaires.map((q) => (
            <tr key={q.id}>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                <div className="flex items-center">
                  {getIcon(q.type)}
                  <span className="hidden sm:inline">{q.type === 'ai' ? 'AI Guided' : 'Strict'}</span>
                </div>
              </td>
              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{q.title}</td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{q.creator}</td>
              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{formatDate(q.updatedAt)}</td>
              <td className="px-4 py-2 whitespace-nowrap text-right text-sm font-medium space-x-2">
                <button
                  onClick={() => onEdit(q.id)}
                  className="text-indigo-600 hover:text-indigo-900"
                  title="Edit"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => onSimulate(q.id)}
                  className="text-green-600 hover:text-green-900"
                  title="Simulate"
                >
                  <PlayIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => onDelete(q.id)}
                  className="text-red-600 hover:text-red-900"
                  title="Delete"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default QuestionnaireList;