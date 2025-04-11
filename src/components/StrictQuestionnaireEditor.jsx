import React, { useState, useEffect, useCallback } from 'react'; // Removed Fragment
import { PlusIcon, TrashIcon, ChevronUpDownIcon, Bars3Icon, CheckIcon } from '@heroicons/react/20/solid';
// Removed Headless UI import
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { SparklesIcon as SparklesOutlineIcon, ChevronDownIcon } from '@heroicons/react/24/outline'; // Use ChevronDownIcon for Accordion
import { generateStrictQuestions } from '../utils/aiGeneration.js'; // Use relative path
import { Button } from "./ui/button"; // Import shadcn Button
import { Input } from "./ui/input"; // Import shadcn Input
import { Label } from "./ui/label"; // Import shadcn Label
import { Textarea } from "./ui/textarea"; // Import shadcn Textarea
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"; // Import shadcn DropdownMenu
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion"; // Import shadcn Accordion
import { cn } from "../lib/utils"; // Import cn utility
// Placeholder component for the Strict Questionnaire Editor
const QUESTION_TYPES = [
  { value: 'short-text', label: 'Short Text' },
  { value: 'long-text', label: 'Long Text' },
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'single-choice', label: 'Single Choice' },
  { value: 'range', label: 'Choose Value (Range)' },
  { value: 'yes-no', label: 'Yes/No' },
];

// Helper to generate unique IDs
const generateId = () => `q-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

// Sub-component for rendering/editing a single question (now draggable)
const QuestionItem = ({ question, index, onChange, onDelete, onAddConditional, path = [], provided, isDragging }) => {
  // Local state for the options input field to allow smooth typing
  const [optionsInputValue, setOptionsInputValue] = useState((question.options || []).join(', '));

  // Update local state if the prop changes from parent
  useEffect(() => {
    setOptionsInputValue((question.options || []).join(', '));
  }, [question.options]);
  // path represents the indices to reach this question, e.g., [0] for top-level, [0, 0] for first conditional of first question
  const handleInputChange = (field, value) => {
    onChange(path.concat(index), { ...question, [field]: value });
  };

  // Update local state on every keystroke
  const handleOptionsInputChange = (e) => {
    setOptionsInputValue(e.target.value);
  };

  // Update parent state only on blur
  const handleOptionsInputBlur = () => {
    const optionsArray = optionsInputValue.split(',').map(opt => opt.trim()).filter(Boolean);
    // Only call onChange if the parsed array is different from the current state
    // This prevents unnecessary re-renders if only whitespace/commas were changed
    if (JSON.stringify(optionsArray) !== JSON.stringify(question.options || [])) {
       onChange(path.concat(index), { ...question, options: optionsArray });
    }
  };

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={cn("border border-input p-4 rounded-md bg-card space-y-3 mb-4 shadow-sm transition-shadow duration-200", isDragging ? 'shadow-lg ring-2 ring-primary' : '')}
    >
      <div className="flex justify-between items-start">
        {/* Drag Handle */}
         <div {...provided.dragHandleProps} className="text-muted-foreground hover:text-foreground cursor-grab mr-3 flex-shrink-0">
            <Bars3Icon className="h-5 w-5" />
         </div>
        <div className="flex-grow mr-4 space-y-2">
           {/* Question Text Input using shadcn Input */}
           <Input
             type="text"
             value={question.text || ''}
             onChange={(e) => handleInputChange('text', e.target.value)}
             placeholder={`Question ${index + 1} Text`}
             className="sm:text-sm" // shadcn Input handles styling
           />
           {/* --- shadcn DropdownMenu for Question Type --- */}
           <DropdownMenu>
             <DropdownMenuTrigger asChild>
               <Button variant="outline" className="w-full justify-between text-sm">
                 {QUESTION_TYPES.find(t => t.value === question.type)?.label || 'Select Type'}
                 <ChevronUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
               </Button>
             </DropdownMenuTrigger>
             <DropdownMenuContent className="w-56">
               {QUESTION_TYPES.map((qType) => (
                 <DropdownMenuItem
                   key={qType.value}
                   onSelect={() => handleInputChange('type', qType.value)}
                   className={cn(
                     "flex justify-between items-center",
                     question.type === qType.value ? 'font-semibold' : ''
                   )}
                 >
                   {qType.label}
                   {question.type === qType.value && (
                     <CheckIcon className="ml-auto h-4 w-4 text-primary" />
                   )}
                 </DropdownMenuItem>
               ))}
             </DropdownMenuContent>
           </DropdownMenu>
           {/* ------------------------------------------- */}
        </div>
        {/* Delete Button */}
        <button
          onClick={() => onDelete(path.concat(index))}
          className="p-1 text-muted-foreground hover:text-destructive"
          title="Delete Question"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
      </div>

       {/* Type-Specific Options */}
       {(question.type === 'multiple-choice' || question.type === 'single-choice') && (
         <div>
           <Label className="block text-xs font-medium text-muted-foreground mb-1">Options (comma-separated)</Label>
           <Input
             type="text"
             value={optionsInputValue}
             onChange={handleOptionsInputChange}
             onBlur={handleOptionsInputBlur} // Process and update parent state on blur
             placeholder="e.g., Option 1, Option 2, Option 3"
             className="sm:text-xs h-8" // Adjust height for smaller text
           />
         </div>
       )}
       {question.type === 'range' && (
         <div className="grid grid-cols-1 sm:grid-cols-5 gap-x-3 gap-y-2">
           {/* Min Value */}
           <div className="sm:col-span-1">
             <Label className="block text-xs font-medium text-muted-foreground mb-1">Min</Label>
             <Input
               type="number"
               value={question.min ?? ''} // Use nullish coalescing
               onChange={(e) => handleInputChange('min', e.target.value === '' ? undefined : parseInt(e.target.value, 10))}
               className="sm:text-xs h-8"
             />
           </div>
            {/* Low Label */}
           <div className="sm:col-span-1">
             <Label className="block text-xs font-medium text-muted-foreground mb-1">Low Label</Label>
             <Input
               type="text"
               value={question.lowLabel || ''}
               onChange={(e) => handleInputChange('lowLabel', e.target.value)}
               placeholder="(e.g., Worst)"
               className="sm:text-xs h-8"
             />
           </div>
            {/* Increment */}
           <div className="sm:col-span-1">
             <Label className="block text-xs font-medium text-muted-foreground mb-1">Increment</Label>
             <Input
               type="number"
               value={question.increment ?? 1} // Default to 1
               min="0.1" // Allow decimal increments
               step="any" // Allow decimal steps
               onChange={(e) => handleInputChange('increment', e.target.value === '' ? 1 : parseFloat(e.target.value))}
               className="sm:text-xs h-8"
             />
           </div>
            {/* High Label */}
           <div className="sm:col-span-1">
             <Label className="block text-xs font-medium text-muted-foreground mb-1">High Label</Label>
             <Input
               type="text"
               value={question.highLabel || ''}
               onChange={(e) => handleInputChange('highLabel', e.target.value)}
               placeholder="(e.g., Best)"
               className="sm:text-xs h-8"
             />
           </div>
           {/* Max Value */}
           <div className="sm:col-span-1">
             <Label className="block text-xs font-medium text-muted-foreground mb-1">Max</Label>
             <Input
               type="number"
               value={question.max ?? ''} // Use nullish coalescing
               onChange={(e) => handleInputChange('max', e.target.value === '' ? undefined : parseInt(e.target.value, 10))}
               className="sm:text-xs h-8"
             />
           </div>
         </div>
       )}

       {/* TODO: Add UI for Conditional Questions (indentation) */}
       {/* --- Conditional Questions Section (for Yes/No) --- */}
       {question.type === 'yes-no' && (
         <div className="pl-6 mt-3 border-l-2 border-border space-y-4">
           {/* --- YES Path --- */}
           <div>
             <p className="text-xs font-medium text-muted-foreground mb-1">If YES, ask:</p>
             {/* Wrap conditional list in Droppable */}
             <Droppable droppableId={`${question.id}-yes`} type="CONDITIONAL_QUESTION">
               {(providedYes, snapshotYes) => (
                 <div
                   ref={providedYes.innerRef}
                   {...providedYes.droppableProps}
                   className={cn("pl-4 border-l-2 border-dotted border-green-400 space-y-3 transition-colors duration-200 rounded-md py-2", snapshotYes.isDraggingOver ? 'bg-green-100/50 dark:bg-green-900/30' : '')}
                 >
                   {question.conditionalQuestions?.find(c => c.condition === 'yes')?.questions?.map((condQ, condIndex) => (
                     // Wrap conditional item in Draggable
                     <Draggable key={condQ.id} draggableId={condQ.id} index={condIndex}>
                       {(providedCondYes, snapshotCondYes) => (
                         <QuestionItem
                           key={condQ.id} // Use unique ID
                           question={condQ}
                           index={condIndex}
                           onChange={onChange}
                           onDelete={onDelete}
                           onAddConditional={onAddConditional}
                           path={path.concat(index, 'yes')} // Path includes parent index and condition 'yes'
                           provided={providedCondYes} // Pass Draggable provided props
                           isDragging={snapshotCondYes.isDragging} // Pass dragging state
                         />
                       )}
                     </Draggable>
                   ))}
                   {providedYes.placeholder} {/* DND Placeholder */}
                   <Button
                     variant="outline"
                     className="border-dashed text-xs h-7"
                     onClick={() => onAddConditional(path.concat(index), 'yes')} // Pass parent path and condition
                   >
                     <PlusIcon className="-ml-0.5 mr-1 h-4 w-4 text-muted-foreground" />
                     Add 'Yes' Question
                   </Button>
                 </div>
               )}
             </Droppable>
           </div>
           {/* --- NO Path --- */}
           <div>
             <p className="text-xs font-medium text-muted-foreground mb-1">If NO, ask:</p>
             {/* Wrap conditional list in Droppable */}
             <Droppable droppableId={`${question.id}-no`} type="CONDITIONAL_QUESTION">
                {(providedNo, snapshotNo) => (
                 <div
                   ref={providedNo.innerRef}
                   {...providedNo.droppableProps}
                   className={cn("pl-4 border-l-2 border-dotted border-red-400 space-y-3 transition-colors duration-200 rounded-md py-2", snapshotNo.isDraggingOver ? 'bg-red-100/50 dark:bg-red-900/30' : '')}
                 >
                   {question.conditionalQuestions?.find(c => c.condition === 'no')?.questions?.map((condQ, condIndex) => (
                     // Wrap conditional item in Draggable
                     <Draggable key={condQ.id} draggableId={condQ.id} index={condIndex}>
                       {(providedCondNo, snapshotCondNo) => (
                         <QuestionItem
                           key={condQ.id} // Use unique ID
                           question={condQ}
                           index={condIndex}
                           onChange={onChange}
                           onDelete={onDelete}
                           onAddConditional={onAddConditional}
                           path={path.concat(index, 'no')} // Path includes parent index and condition 'no'
                           provided={providedCondNo} // Pass Draggable provided props
                           isDragging={snapshotCondNo.isDragging} // Pass dragging state
                         />
                       )}
                     </Draggable>
                   ))}
                   {providedNo.placeholder} {/* DND Placeholder */}
                   <Button
                     variant="outline"
                     className="border-dashed text-xs h-7"
                     onClick={() => onAddConditional(path.concat(index), 'no')} // Pass parent path and condition
                   >
                     <PlusIcon className="-ml-0.5 mr-1 h-4 w-4 text-muted-foreground" />
                     Add 'No' Question
                   </Button>
                 </div>
               )}
             </Droppable>
           </div>
         </div>
       )}
       {/* ---------------------------------------------------- */}

    </div>
  );
};


// Main Editor Component
// Main Editor Component using DragDropContext
const StrictQuestionnaireEditor = ({ questions = [], onChange, genAI }) => { // Add genAI prop
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState(null);

  // --- Drag and Drop Handler ---
  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside the list or in the same position
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    // For now, only handle reordering within the same list (top-level)
    // TODO: Extend this logic for nested lists (conditional questions)
    if (source.droppableId === 'question-list' && destination.droppableId === 'question-list') {
      const items = Array.from(questions);
      const [reorderedItem] = items.splice(source.index, 1);
      items.splice(destination.index, 0, reorderedItem);
      onChange(items);
    } else {
       console.warn("Drag and drop between different levels not yet implemented.");
       // TODO: Implement logic for moving items between top-level and conditional lists
       // This requires parsing droppableIds to get paths, removing from source path, adding to destination path.
    }
  };

  // --- AI Generation Handler ---
  const handleGenerateWithAI = useCallback(async () => {
    if (!genAI) {
      setGenerationError("AI Service is not available.");
      return;
    }
    if (!aiPrompt.trim()) {
      setGenerationError("Please enter a description for the questionnaire topic.");
      return;
    }

    // Optional: Confirmation if questions already exist
    if (questions.length > 0 && !window.confirm("This will replace the current questions. Are you sure?")) {
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const generatedQuestions = await generateStrictQuestions(genAI, aiPrompt);
      onChange(generatedQuestions); // Update parent state with new questions
      console.log("AI Generated Questions:", generatedQuestions);
    } catch (error) {
      console.error("Error generating questions with AI:", error);
      setGenerationError(error.message || "Failed to generate questions.");
    } finally {
      setIsGenerating(false);
    }
  }, [genAI, aiPrompt, onChange, questions]); // Include questions in dependencies for the confirmation check

  // Helper function to get nested question object by path
  const getQuestionByPath = (path) => {
    let currentLevel = questions;
    let question = null;
    for (let i = 0; i < path.length; i++) {
      const index = path[i];
      if (i === path.length - 1) {
        question = currentLevel[index];
      } else {
        // Navigate deeper, assuming conditional structure
        // Navigate deeper based on condition ('yes' or 'no')
        const parentQuestion = currentLevel[index];
        const condition = path[i+1]; // Get the condition ('yes' or 'no') from the next path segment
        const conditionBlock = parentQuestion?.conditionalQuestions?.find(c => c.condition === condition);

        if (conditionBlock?.questions) {
           currentLevel = conditionBlock.questions;
           i++; // Skip the condition segment in the next iteration
        } else {
           console.error("Invalid path or structure for conditional questions:", path);
           return null; // Invalid path
        }
      }
    }
    return question;
  };

   // Helper function to update nested questions
   const updateQuestionByPath = (currentQuestions, path, updatedQuestionData) => {
     const index = path[0];
     if (path.length === 1) {
       // Base case: update the question at the top level
       return currentQuestions.map((q, i) => (i === index ? { ...q, ...updatedQuestionData } : q));
     } else {
       // Recursive case: update nested question
       const parentQuestion = currentQuestions[index];
       const condition = path[1]; // 'yes' or 'no'
       const remainingPath = path.slice(2); // Path relative to the conditional questions array

       if (!parentQuestion.conditionalQuestions) {
         parentQuestion.conditionalQuestions = [{ condition: 'yes', questions: [] }];
       }
       let conditionBlock = parentQuestion.conditionalQuestions.find(c => c.condition === condition);
       if (!conditionBlock) {
          // Create the condition block if it doesn't exist
          conditionBlock = { condition: condition, questions: [] };
          parentQuestion.conditionalQuestions.push(conditionBlock);
       }

       const updatedConditionalQuestions = updateQuestionByPath(
         conditionBlock.questions,
         remainingPath,
         updatedQuestionData
       );

       // Update the parent question with the modified conditional questions
       const updatedParent = {
         ...parentQuestion,
         conditionalQuestions: parentQuestion.conditionalQuestions.map(c =>
            c.condition === condition ? { ...c, questions: updatedConditionalQuestions } : c
         ),
       };
       return currentQuestions.map((q, i) => (i === index ? updatedParent : q));
     }
   };

   // Helper function to delete nested questions
   const deleteQuestionByPath = (currentQuestions, path) => {
     const index = path[0];
     if (path.length === 1) {
       // Base case: delete top-level question
       return currentQuestions.filter((_, i) => i !== index);
     } else {
        // Recursive case: delete nested question
       const parentQuestion = currentQuestions[index];
       const condition = path[1]; // 'yes' or 'no'
       const remainingPath = path.slice(2);

       const conditionBlock = parentQuestion.conditionalQuestions?.find(c => c.condition === condition);
       if (!conditionBlock?.questions) {
          console.error("Cannot delete, invalid path or condition block:", path);
          return currentQuestions;
       }

       const updatedConditionalQuestions = deleteQuestionByPath(
         conditionBlock.questions,
         remainingPath
       );

        // Update the parent question
       const updatedParent = {
         ...parentQuestion,
          conditionalQuestions: parentQuestion.conditionalQuestions.map(c =>
            c.condition === condition ? { ...c, questions: updatedConditionalQuestions } : c
          // Optionally filter out empty condition blocks
          ).filter(c => c.questions.length > 0),
       };
       return currentQuestions.map((q, i) => (i === index ? updatedParent : q));
     }
   };

    // Helper function to add nested questions for a specific condition
   const addQuestionByPath = (currentQuestions, parentPath, newQuestion) => {
     if (!parentPath || parentPath.length === 0) {
       // Add to top level
       return [...currentQuestions, newQuestion];
     }

     const index = parentPath[0];
     const parentQuestion = currentQuestions[index];
     const condition = parentPath[1]; // Expect 'yes' or 'no' as the next part of the path
     const remainingPath = parentPath.slice(2);

     if (!parentQuestion || parentQuestion.type !== 'yes-no') {
        console.error("Cannot add conditional question to non-yes/no parent or invalid path:", parentPath);
        return currentQuestions;
     }

      if (!parentQuestion.conditionalQuestions) {
         parentQuestion.conditionalQuestions = [];
      }
      let conditionBlock = parentQuestion.conditionalQuestions.find(c => c.condition === condition);
      if (!conditionBlock) {
         conditionBlock = { condition: condition, questions: [] };
         parentQuestion.conditionalQuestions.push(conditionBlock);
         // Sort to keep 'yes' before 'no' potentially
         parentQuestion.conditionalQuestions.sort((a, b) => a.condition === 'yes' ? -1 : 1);
       }

     // Recursively add or add directly if this is the target parent level
     const updatedConditionalQuestions = addQuestionByPath(
        conditionBlock.questions,
        remainingPath, // Pass the rest of the path
        newQuestion // Pass the question to add
     );

      // Update the parent question
       const updatedParent = {
         ...parentQuestion,
          conditionalQuestions: parentQuestion.conditionalQuestions.map(c =>
            c.condition === condition ? { ...c, questions: updatedConditionalQuestions } : c
          ),
       };
       return currentQuestions.map((q, i) => (i === index ? updatedParent : q));
   };



  // --- Main Handlers ---
  const handleAddQuestion = (parentPath = [], condition = null) => { // Accept optional parent path and condition
    const newQuestion = {
      id: generateId(), // Use helper
      type: 'short-text',
      text: '',
      // Initialize other fields based on default type if needed
    };
    // Use the helper to add at the correct level
    // If condition is provided, adjust the path for the helper
    const targetPath = condition ? parentPath.concat(condition) : parentPath;
    onChange(addQuestionByPath(questions, targetPath, newQuestion));
  };

  const handleDeleteQuestion = (pathToDelete) => {
    // Use the helper to delete by path
    onChange(deleteQuestionByPath(questions, pathToDelete));
  };

  const handleQuestionChange = (pathToUpdate, updatedQuestionData) => {
     // Use the helper to update by path
    onChange(updateQuestionByPath(questions, pathToUpdate, updatedQuestionData));
  };
  return (
    <div> {/* Wrap everything in a div */}
      {/* --- AI Generation Section (Collapsible) --- */}
      <Accordion type="single" collapsible className="w-full mb-4 border border-input rounded-lg bg-card">
        <AccordionItem value="ai-generator" className="border-b-0">
          <AccordionTrigger className="px-4 py-2 text-sm font-medium hover:no-underline [&[data-state=open]>svg]:rotate-180">
             <span className="inline-flex items-center text-primary">
               <SparklesOutlineIcon className="w-5 h-5 mr-2" />
               Generate with AI
             </span>
             {/* AccordionTrigger automatically adds the chevron */}
          </AccordionTrigger>
          <AccordionContent className="px-4 pt-0 pb-4 text-sm text-muted-foreground space-y-3">
            <Label htmlFor="ai-gen-prompt" className="block text-xs font-medium">
              Describe the topic or goal of the questionnaire:
            </Label>
            <Textarea
              id="ai-gen-prompt"
              rows={3}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g., Assess symptoms related to seasonal allergies"
              className="sm:text-sm"
              disabled={isGenerating}
            />
            <Button
              type="button"
              onClick={handleGenerateWithAI}
              disabled={isGenerating || !aiPrompt.trim()}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isGenerating ? 'Generating...' : 'Generate Questions'}
            </Button>
            {generationError && <p className="text-xs text-destructive mt-1">Error: {generationError}</p>}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      {/* --- End AI Generation Section --- */}

      {/* --- Drag and Drop Context --- */}
      <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="question-list" type="QUESTION">
        {(provided, snapshot) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={cn("space-y-0 transition-colors duration-200 rounded-md p-2 -m-2", snapshot.isDraggingOver ? 'bg-primary/10' : '')} // Use primary color indication
          >
            {questions.map((q, index) => (
              <Draggable key={q.id} draggableId={q.id} index={index}>
                {(providedDraggable, snapshotDraggable) => (
                  <QuestionItem
                    question={q}
                    index={index}
                    onChange={handleQuestionChange}
                    onDelete={handleDeleteQuestion}
                    onAddConditional={handleAddQuestion} // Pass add handler
                    path={[]} // Top level path is empty
                    provided={providedDraggable} // Pass DND provided props
                    isDragging={snapshotDraggable.isDragging} // Pass dragging state for styling
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder} {/* Placeholder for dragging items */}
          </div>
        )}
      </Droppable>
      <div className="mt-4"> {/* Ensure button is outside Droppable */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-dashed"
          onClick={() => handleAddQuestion()} // Add top-level question
        >
          <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-muted-foreground" aria-hidden="true" />
          Add Question
        </Button>
      </div>
      </DragDropContext>
    </div> // Close wrapper div
  );
};

export default StrictQuestionnaireEditor;