import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter, // Keep footer for potential close button
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress"; // For visualizing percentages

// Helper to format numbers (optional)
const formatPercent = (value) => `${Math.round(value || 0)}%`;

const QuestionnaireStatsModal = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) {
    return null;
  }

  const { questionnaireTitle, sentAt, memberCountAtSend, stats } = data;
  const { seenCount = 0, openedCount = 0, answeredCount = 0, answerStats = [] } = stats || {}; // Default values if stats are missing

  const seenPercent = memberCountAtSend > 0 ? (seenCount / memberCountAtSend) * 100 : 0;
  const openedPercent = seenCount > 0 ? (openedCount / seenCount) * 100 : 0;
  const answeredPercent = openedCount > 0 ? (answeredCount / openedCount) * 100 : 0;
  const overallCompletionPercent = memberCountAtSend > 0 ? (answeredCount / memberCountAtSend) * 100 : 0;


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Statistics: {questionnaireTitle}</DialogTitle>
          <DialogDescription>
            Sent on {new Date(sentAt).toLocaleString()} to {memberCountAtSend} members.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Overall Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{seenCount}</p>
              <p className="text-xs text-gray-500">Seen ({formatPercent(seenPercent)})</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{openedCount}</p>
              <p className="text-xs text-gray-500">Opened ({formatPercent(openedPercent)} of Seen)</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{answeredCount}</p>
              <p className="text-xs text-gray-500">Answered ({formatPercent(answeredPercent)} of Opened)</p>
            </div>
          </div>
           <div className="text-center">
                <p className="text-sm font-medium">Overall Completion</p>
                <Progress value={overallCompletionPercent} className="w-full h-2 mt-1" />
                <p className="text-xs text-gray-500 mt-1">{formatPercent(overallCompletionPercent)} of members answered</p>
            </div>


          {/* Answer Distributions */}
          {answerStats.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800">Answer Distributions:</h4>
              {answerStats.map((qStat, index) => (
                <div key={index} className="p-3 border rounded-md bg-gray-50">
                  <p className="text-sm font-medium mb-2">{qStat.question}</p>
                  <div className="space-y-1">
                    {Object.entries(qStat.answers || {}).map(([answer, percent]) => (
                      <div key={answer} className="flex items-center justify-between text-xs">
                        <span className="text-gray-600 truncate pr-2">{answer}</span>
                        <div className="flex items-center space-x-2 w-1/2">
                           <Progress value={percent} className="h-1.5 flex-grow" />
                           <span className="font-mono text-gray-500 w-8 text-right">{formatPercent(percent)}</span>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
           {answerStats.length === 0 && (
             <p className="text-sm text-center text-gray-500 italic">No answer distribution data available.</p>
           )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionnaireStatsModal;