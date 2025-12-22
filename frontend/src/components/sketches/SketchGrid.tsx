import Masonry from 'react-masonry-css';
import { SketchCard } from './SketchCard';
import type { Sketch } from '@/lib/api/types';

// TypeScript workaround for react-masonry-css
const MasonryGrid = Masonry as any;

export interface SketchGridProps {
  sketches: Sketch[];
  selectedIds: Set<string>;
  isMultiSelectMode: boolean;
  onCardClick: (sketchId: string) => void;
  onSelectToggle: (sketchId: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  error?: Error | null;
}

export function SketchGrid({
  sketches,
  selectedIds,
  isMultiSelectMode,
  onCardClick,
  onSelectToggle,
  isLoading,
  isError,
  error,
}: SketchGridProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading sketches...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-red-600">Error loading sketches: {error?.message}</p>
      </div>
    );
  }

  if (!sketches || sketches.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">No sketches found</p>
      </div>
    );
  }

  const breakpointColumns = {
    default: 4,
    1024: 3,
    768: 2,
  };

  return (
    <MasonryGrid
      breakpointCols={breakpointColumns}
      className="flex gap-4"
      columnClassName="space-y-4"
    >
      {sketches.map((sketch) => (
        <SketchCard
          key={sketch.id}
          sketch={sketch}
          isSelected={selectedIds.has(sketch.id)}
          isMultiSelectMode={isMultiSelectMode}
          onCardClick={onCardClick}
          onSelectToggle={onSelectToggle}
        />
      ))}
    </MasonryGrid>
  );
}
