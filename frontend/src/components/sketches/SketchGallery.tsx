import { useState } from 'react';
import { useSketches } from '@/hooks/useSketches';
import { SketchFilters } from './SketchFilters';
import { SketchGrid } from './SketchGrid';
import { SketchModal } from './SketchModal';
import { SketchBulkActions } from './SketchBulkActions';
import type { SketchFilters as SketchFiltersType } from '@/lib/api/types';

export interface SketchGalleryProps {
  anchorId: string;
}

export function SketchGallery({ anchorId }: SketchGalleryProps) {
  // State management
  const [filters, setFilters] = useState<SketchFiltersType>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [activeSketchId, setActiveSketchId] = useState<string | null>(null);

  // Data fetching
  const { data: sketches, isLoading, isError, error } = useSketches(anchorId, filters);

  // Handlers
  const handleFiltersChange = (newFilters: SketchFiltersType) => {
    setFilters(newFilters);
  };

  const handleToggleMultiSelect = () => {
    setIsMultiSelectMode(!isMultiSelectMode);
    if (isMultiSelectMode) {
      // Clear selections when exiting multi-select mode
      setSelectedIds(new Set());
    }
  };

  const handleCardClick = (sketchId: string) => {
    setActiveSketchId(sketchId);
  };

  const handleSelectToggle = (sketchId: string) => {
    const newSelectedIds = new Set(selectedIds);
    if (newSelectedIds.has(sketchId)) {
      newSelectedIds.delete(sketchId);
    } else {
      newSelectedIds.add(sketchId);
    }
    setSelectedIds(newSelectedIds);
  };

  const handleModalClose = () => {
    setActiveSketchId(null);
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleExitMultiSelect = () => {
    setIsMultiSelectMode(false);
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <SketchFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onToggleMultiSelect={handleToggleMultiSelect}
        isMultiSelectMode={isMultiSelectMode}
      />

      {/* Grid */}
      <SketchGrid
        sketches={sketches || []}
        selectedIds={selectedIds}
        isMultiSelectMode={isMultiSelectMode}
        onCardClick={handleCardClick}
        onSelectToggle={handleSelectToggle}
        isLoading={isLoading}
        isError={isError}
        error={error || null}
      />

      {/* Bulk Actions Bar */}
      {isMultiSelectMode && (
        <SketchBulkActions
          selectedIds={selectedIds}
          onClear={handleClearSelection}
          onExit={handleExitMultiSelect}
        />
      )}

      {/* Detail Modal */}
      {activeSketchId && (
        <SketchModal
          sketchId={activeSketchId}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
