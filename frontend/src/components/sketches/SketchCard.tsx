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

      {/* Winner Badge */}
      {sketch.selectionStatus === 'selected' && (
        <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-lg">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span>Winner</span>
        </div>
      )}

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
