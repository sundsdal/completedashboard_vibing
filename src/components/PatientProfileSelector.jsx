import React from 'react'; // Removed useState as it's not directly used here anymore
// Removed Headless UI import
import { CheckIcon, ChevronUpDownIcon, PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/20/solid';
import { Button } from "./ui/button"; // Import shadcn Button (using relative path)
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"; // Import shadcn Select
import { Label } from "./ui/label"; // Import shadcn Label
import { cn } from "../lib/utils"; // Import cn utility

// Placeholder component for selecting/managing patient profiles
const PatientProfileSelector = ({
  profiles,
  selectedProfile,
  onSelectProfile,
  onAddProfile,    // TODO: Implement callback
  onEditProfile,   // TODO: Implement callback
  onDeleteProfile, // TODO: Implement callback
}) => {
  // Find the full profile object for the selected ID
  const currentSelected = profiles.find(p => p.id === selectedProfile?.id) || profiles[0] || null;

  return (
    <div className="space-y-2">
       <Label className="block text-sm font-medium text-foreground">
         Select Patient Profile for Simulation:
       </Label>
       <div className="flex items-center space-x-2">
         {profiles.length > 0 && currentSelected ? (
           <Select
             value={currentSelected?.id} // Use profile ID for value
             onValueChange={(value) => {
               const selected = profiles.find(p => p.id === value);
               if (selected) {
                 onSelectProfile(selected);
               }
             }}
           >
             <SelectTrigger className="flex-grow sm:text-sm">
               <SelectValue placeholder="Select a profile" />
             </SelectTrigger>
             <SelectContent>
               {profiles.map((profile) => (
                 <SelectItem key={profile.id} value={profile.id}>
                   {/* Check icon is handled internally by shadcn SelectItem */}
                   {profile.name}
                 </SelectItem>
               ))}
             </SelectContent>
           </Select>
         ) : (
           <span className="text-sm text-muted-foreground flex-grow">No profiles available.</span>
         )}
         {/* Action Buttons using shadcn Button */}
         <Button
           variant="outline"
           size="icon"
           onClick={onAddProfile}
           title="Add New Profile"
           className="text-muted-foreground hover:text-primary"
         >
           <PlusIcon className="h-5 w-5" />
         </Button>
         <Button
           variant="outline"
           size="icon"
           onClick={() => currentSelected && onEditProfile(currentSelected.id)}
           title="Edit Selected Profile"
           className="text-muted-foreground hover:text-green-600"
           disabled={!currentSelected}
         >
           <PencilIcon className="h-5 w-5" />
         </Button>
         <Button
           variant="outline"
           size="icon"
           onClick={() => currentSelected && onDeleteProfile(currentSelected.id)}
           title="Delete Selected Profile"
           className="text-muted-foreground hover:text-destructive"
           disabled={!currentSelected || profiles.length <= 1}
         >
           <TrashIcon className="h-5 w-5" />
         </Button>
       </div>
       {currentSelected && (
          <p className="text-xs text-muted-foreground mt-1 pl-1">
            Description: {currentSelected.description}
          </p>
        )}
    </div>
  );
};

export default PatientProfileSelector;