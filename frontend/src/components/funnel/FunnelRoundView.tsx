import { useState } from 'react';
import { useFunnelRoundSketches, useBatchSelectWinners } from '@/hooks/useFunnel';
import { FunnelGroupedGrid } from './FunnelGroupedGrid';
import { SketchModal } from '../sketches/SketchModal';
import { Button } from '../ui/Button';

export interface FunnelRoundViewProps {
  anchorId: string;
  round: 1 | 2 | 3 | 4;
  onAdvance: () => void;
}

const ROUND_CONFIG = {
  1: {
    title: 'Round 1: Composition Exploration',
    description: 'Test all 8 compositions with fixed L1/P1/S1. Select 2-3 winning compositions.',
    groupBy: 'composition' as const,
    minSelections: 2,
    maxSelections: 3,
  },
  2: {
    title: 'Round 2: Light Exploration',
    description: 'Test all 8 lights for each selected composition. Select 2-3 lights per composition.',
    groupBy: 'light' as const,
    minSelections: 2,
    maxSelections: 3,
  },
  3: {
    title: 'Round 3: Palette Exploration',
    description: 'Test all 8 palettes for each (composition, light) pair. Select 2-3 palettes per pair.',
    groupBy: 'palette' as const,
    minSelections: 2,
    maxSelections: 3,
  },
  4: {
    title: 'Round 4: Style Exploration',
    description: 'Test all 10 styles for each (composition, light, palette) triple. Select 5-8 final winners.',
    groupBy: 'style' as const,
    minSelections: 5,
    maxSelections: 8,
  },
};

export function FunnelRoundView({ anchorId, round, onAdvance }: FunnelRoundViewProps) {
  const config = ROUND_CONFIG[round];
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [activeSketchId, setActiveSketchId] = useState<string | null>(null);

  const { data: groupedSketches, isLoading, isError } = useFunnelRoundSketches(
    anchorId,
    round,
    config.groupBy,
  );

  const batchSelectMutation = useBatchSelectWinners();

  const handleToggleMultiSelect = () => {
    setIsMultiSelectMode(!isMultiSelectMode);
    if (isMultiSelectMode) {
      setSelectedIds(new Set());
    }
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

  const handleCardClick = (sketchId: string) => {
    if (isMultiSelectMode) {
      handleSelectToggle(sketchId);
    } else {
      setActiveSketchId(sketchId);
    }
  };

  const handleMarkAsWinners = async () => {
    await batchSelectMutation.mutateAsync({
      anchorId,
      round,
      sketchIds: Array.from(selectedIds),
    });
    setSelectedIds(new Set());
    setIsMultiSelectMode(false);
  };

  const canAdvance = selectedIds.size >= config.minSelections;
  const selectionValid =
    selectedIds.size >= config.minSelections && selectedIds.size <= config.maxSelections;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading sketches...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-500">Error loading sketches</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Round Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900">{config.title}</h2>
          <p className="mt-2 text-gray-600">{config.description}</p>

          {/* Selection Status */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="font-medium text-gray-700">Selection target:</span>{' '}
                <span
                  className={`font-bold ${
                    selectionValid ? 'text-green-600' : 'text-gray-900'
                  }`}
                >
                  {selectedIds.size}
                </span>{' '}
                / {config.minSelections}-{config.maxSelections}
                {selectionValid && (
                  <span className="ml-2 text-green-600">✓ Valid</span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant={isMultiSelectMode ? 'primary' : 'secondary'}
                size="sm"
                onClick={handleToggleMultiSelect}
              >
                {isMultiSelectMode ? 'Exit' : 'Multi-Select'}
              </Button>

              {isMultiSelectMode && selectedIds.size > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleMarkAsWinners}
                  disabled={batchSelectMutation.isPending}
                >
                  Mark as Winners ({selectedIds.size})
                </Button>
              )}

              <Button
                variant="primary"
                size="sm"
                onClick={onAdvance}
                disabled={!canAdvance}
              >
                Advance to {round < 4 ? `Round ${round + 1}` : 'Variant Matrix'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Grid */}
      <div className="max-w-7xl mx-auto px-6">
        <FunnelGroupedGrid
          groups={groupedSketches?.groups || []}
          selectedIds={selectedIds}
          onSelectToggle={handleSelectToggle}
          onCardClick={handleCardClick}
          isMultiSelectMode={isMultiSelectMode}
        />
      </div>

      {/* Detail Modal */}
      {activeSketchId && (
        <SketchModal sketchId={activeSketchId} onClose={() => setActiveSketchId(null)} />
      )}
    </div>
  );
}
