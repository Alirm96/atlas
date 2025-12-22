import { useState } from 'react';
import { Card } from '../ui/Card';
import type { Sketch } from '@/lib/api/types';

export interface SketchCardProps {
  sketch: Sketch;
  isSelected: boolean;
  isMultiSelectMode: boolean;
  onCardClick: (sketchId: string) => void;
  onSelectToggle: (sketchId: string) => void;
}

export function SketchCard({
  sketch,
  isSelected,
  isMultiSelectMode,
  onCardClick,
  onSelectToggle,
}: SketchCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleCardClick = (e: React.MouseEvent) => {
    // If clicking the checkbox, don't trigger card click
    if ((e.target as HTMLInputElement).type === 'checkbox') {
      return;
    }
    onCardClick(sketch.id);
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onSelectToggle(sketch.id);
  };

  const showCheckbox = isMultiSelectMode || isHovered;

  return (
    <Card
      className={`relative cursor-pointer hover:shadow-lg transition-shadow ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      <img
        src={sketch.imageUrl}
        alt={`Sketch ${sketch.id}`}
        className="w-full h-auto"
        loading="lazy"
      />
      {showCheckbox && (
        <div className="absolute top-2 right-2">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleCheckboxChange}
            className="w-5 h-5 cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </Card>
  );
}
