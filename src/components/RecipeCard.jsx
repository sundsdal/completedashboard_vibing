import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'; // Use Shadcn Card
import { Badge } from './ui/badge'; // For tags
import { ClockIcon } from '@heroicons/react/24/outline'; // For prep time
import { cn } from '../lib/utils'; // Import cn for conditional classes

const RecipeCard = ({
  recipe,
  selectionMode = false,
  isSelected = false,
  onToggleSelection = () => {},
}) => {
  // Basic fallback for missing data
  const name = recipe.name || 'Unnamed Recipe';
  const description = recipe.description || 'No description available.';
  const prepTimeValue = recipe.prepTime?.value;
  const prepTimeUnit = recipe.prepTime?.unit || 'minutes';
  const tags = recipe.tags || [];

  const CardContentComponent = (
    <Card className={cn(
      "h-full flex flex-col overflow-hidden transition-shadow duration-200 group-hover:shadow-lg",
      selectionMode && "cursor-pointer", // Add cursor pointer in selection mode
      isSelected && selectionMode && "border-2 border-purple-500 ring-2 ring-purple-300" // Style for selected cards
    )}>
      {/* Image Section */}
      <div className="h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        {recipe.imageUrl ? (
          <img src={recipe.imageUrl} alt={name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <span className="text-gray-400 text-sm">No Image</span>
        )}
      </div>

      {/* Content Section */}
      <CardHeader className="pb-2">
        <CardTitle className="text-lg truncate group-hover:text-purple-600">{name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{description}</p>
          {prepTimeValue && (
            <div className="flex items-center text-xs text-gray-500 mb-2">
              <ClockIcon className="h-4 w-4 mr-1" />
              <span>{prepTimeValue} {prepTimeUnit}</span>
            </div>
          )}
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag, index) => ( // Show max 3 tags
              <Badge key={index} variant="secondary" className="text-xs">{tag}</Badge>
            ))}
            {tags.length > 3 && <Badge variant="secondary" className="text-xs">...</Badge>}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (selectionMode) {
    return (
      <div className="block group" onClick={() => onToggleSelection(recipe.id)}>
        {CardContentComponent}
      </div>
    );
  } else {
    return (
      <Link to={`/diet/${recipe.id}`} className="block group"> {/* Updated path to match new route structure */}
        {CardContentComponent}
      </Link>
    );
  }
};

export default RecipeCard;