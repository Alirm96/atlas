import { useState } from 'react';
import { SketchCard } from '../sketches/SketchCard';
import type { SketchGroup } from '@/lib/api/types';

export interface FunnelGroupedGridProps {
  groups: SketchGroup[];
  selectedIds: Set<string>;
  onSelectToggle: (sketchId: string) => void;
  onCardClick: (sketchId: string) => void;
  isMultiSelectMode: boolean;
}

export function FunnelGroupedGrid({
  groups,
  selectedIds,
  onSelectToggle,
  onCardClick,
  isMultiSelectMode,
}: FunnelGroupedGridProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(groups.map((g) => g.code)),
  );

  const toggleGroup = (code: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(code)) {
      newExpanded.delete(code);
    } else {
      newExpanded.add(code);
    }
    setExpandedGroups(newExpanded);
  };

  const handleSelectAll = (group: SketchGroup) => {
    group.sketches.forEach((sketch) => {
      if (!selectedIds.has(sketch.id)) {
        onSelectToggle(sketch.id);
      }
    });
  };

  if (groups.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No sketches available for this round. Generate sketches to begin.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const isExpanded = expandedGroups.has(group.code);
        const groupSelectedCount = group.sketches.filter((s) =>
          selectedIds.has(s.id),
        ).length;

        return (
          <div key={group.code} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Group Header */}
            <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
              <button
                onClick={() => toggleGroup(group.code)}
                className="flex items-center space-x-3 hover:text-blue-600 transition-colors flex-1"
              >
                <svg
                  className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-sm bg-white px-2 py-1 rounded border border-gray-300">
                    {group.code}
                  </span>
                  <span className="font-medium text-gray-900">{group.label}</span>
                </div>
              </button>

              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{group.totalCount}</span> sketches
                  {groupSelectedCount > 0 && (
                    <>
                      {' · '}
                      <span className="font-medium text-blue-600">
                        {groupSelectedCount} selected
                      </span>
                    </>
                  )}
                </div>

                {isMultiSelectMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectAll(group);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Select All
                  </button>
                )}
              </div>
            </div>

            {/* Group Content */}
            {isExpanded && (
              <div className="p-4 bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {group.sketches.map((sketch) => (
                    <SketchCard
                      key={sketch.id}
                      sketch={sketch}
                      isSelected={selectedIds.has(sketch.id)}
                      isMultiSelectMode={isMultiSelectMode}
                      onCardClick={onCardClick}
                      onSelectToggle={onSelectToggle}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
