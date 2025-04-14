import React, { useState, useEffect } from 'react';
import { Input } from './ui/input'; // Assuming shadcn/ui Input
import { Button } from './ui/button'; // Assuming shadcn/ui Button
import { Sparkles, ArrowRight } from 'lucide-react'; // Assuming lucide-react for icons
import { cn } from '@/lib/utils'; // Assuming cn utility for conditional classes
// Removed useAnalysisQuery import, will be handled by parent

const QueryBox = ({ submitAnalysisQuery, analysisLoading }) => { // Accept submit function and loading state as props
  const [inputValue, setInputValue] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Removed hook call and useEffect related to hook state


  const handleFocus = () => {
    setIsExpanded(true);
  };

  const handleBlur = () => {
    // Only collapse if the input is empty
    // Add a small delay to allow clicking the button if needed
    setTimeout(() => {
        if (!inputValue) {
            setIsExpanded(false);
        }
    }, 150);
  };

  const handleChange = (event) => {
    setInputValue(event.target.value);
    // Keep it expanded while typing
    if (event.target.value) {
        setIsExpanded(true);
    } else {
        // Collapse if input is cleared while focused
        setIsExpanded(false);
    }
  };

  // Handle submission
  const handleSubmit = () => {
    if (!inputValue.trim() || analysisLoading) return; // Prevent empty or duplicate submissions

    console.log('Submitting query:', inputValue);
    // Call the hook's submit function
    // Pass the prompt and specify to include health records (adjust if needed)
    submitAnalysisQuery({ prompt: inputValue, includeHealthRecord: true }); // Call the passed-in function
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-1/2 max-w-xl z-50 px-4 transition-all duration-300 ease-in-out">
      <div
        className={cn(
          "flex items-center bg-gray-900 text-white rounded-full p-2 shadow-xl border border-gray-700 transition-all duration-300 ease-in-out",
          isExpanded ? "w-full" : "w-auto",
          isExpanded ? "py-3" : "py-2"
        )}
      >
        <Sparkles className="h-5 w-5 text-purple-400 mx-2 flex-shrink-0" />
        <Input
          type="text"
          placeholder={analysisLoading ? "Analyzing..." : "What are you looking for?"} // Show loading state
          value={inputValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} // Submit on Enter
          disabled={analysisLoading} // Disable input while loading
          className={cn(
            "flex-grow bg-transparent border-none outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder-gray-400 px-2 text-sm transition-all duration-300 ease-in-out",
            isExpanded ? "h-10 text-base" : "h-8 text-sm"
          )}
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSubmit} // Submit on click
          disabled={analysisLoading} // Disable button while loading
          className={cn(
            "bg-purple-600 hover:bg-purple-700 text-white rounded-full flex-shrink-0 transition-all duration-300 ease-in-out",
             isExpanded ? "h-10 w-10" : "h-8 w-8"
          )}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default QueryBox;