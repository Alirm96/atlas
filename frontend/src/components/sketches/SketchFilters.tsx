import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Button } from '../ui/Button';
import { compositionCodes, lightCodes, paletteCodes, styleCodes } from '@/lib/axis-codes';
import type { SketchFilters } from '@/lib/api/types';

export interface SketchFiltersProps {
  filters: SketchFilters;
  onFiltersChange: (filters: SketchFilters) => void;
  onToggleMultiSelect: () => void;
  isMultiSelectMode: boolean;
}

const PHASE_OPTIONS = [
  { value: '', label: 'All Phases' },
  { value: 'rough_sketches', label: 'Phase 2 - Rough Sketches' },
  { value: 'funnel_round_1', label: 'Round 1 - Composition' },
  { value: 'funnel_round_2', label: 'Round 2 - Light' },
  { value: 'funnel_round_3', label: 'Round 3 - Palette' },
  { value: 'funnel_round_4', label: 'Round 4 - Style' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'selected', label: 'Selected' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'pending', label: 'Pending' },
];

export function SketchFilters({
  filters,
  onFiltersChange,
  onToggleMultiSelect,
  isMultiSelectMode,
}: SketchFiltersProps) {
  const handlePhaseChange = (phase: string) => {
    onFiltersChange({ ...filters, phase: phase || undefined });
  };

  const handleStatusChange = (status: string) => {
    onFiltersChange({
      ...filters,
      selectionStatus: (status as any) || undefined,
    });
  };

  const handleCompositionToggle = (code: string) => {
    const current = filters.compositionCodes || [];
    const updated = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    onFiltersChange({ ...filters, compositionCodes: updated.length > 0 ? updated : undefined });
  };

  const handleLightToggle = (code: string) => {
    const current = filters.lightCodes || [];
    const updated = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    onFiltersChange({ ...filters, lightCodes: updated.length > 0 ? updated : undefined });
  };

  const handlePaletteToggle = (code: string) => {
    const current = filters.paletteCodes || [];
    const updated = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    onFiltersChange({ ...filters, paletteCodes: updated.length > 0 ? updated : undefined });
  };

  const handleStyleToggle = (code: string) => {
    const current = filters.styleCodes || [];
    const updated = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    onFiltersChange({ ...filters, styleCodes: updated.length > 0 ? updated : undefined });
  };

  const handleClearAll = () => {
    onFiltersChange({});
  };

  const hasActiveFilters =
    filters.phase ||
    (filters.compositionCodes && filters.compositionCodes.length > 0) ||
    (filters.lightCodes && filters.lightCodes.length > 0) ||
    (filters.paletteCodes && filters.paletteCodes.length > 0) ||
    (filters.styleCodes && filters.styleCodes.length > 0) ||
    filters.selectionStatus;

  return (
    <div className="flex items-center gap-2 p-4 bg-white shadow">
      {/* Phase Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Phase {filters.phase ? '(1)' : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[200px] z-50">
            {PHASE_OPTIONS.map((option) => (
              <DropdownMenu.Item
                key={option.value}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                onSelect={() => handlePhaseChange(option.value)}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={filters.phase === option.value || (!filters.phase && !option.value)}
                    readOnly
                  />
                  <span>{option.label}</span>
                </div>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Composition Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Composition {filters.compositionCodes?.length ? `(${filters.compositionCodes.length})` : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
            {compositionCodes.map((code) => (
              <DropdownMenu.CheckboxItem
                key={code.code}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded outline-none"
                checked={filters.compositionCodes?.includes(code.code) || false}
                onCheckedChange={() => handleCompositionToggle(code.code)}
              >
                <div className="flex items-center gap-2">
                  <DropdownMenu.ItemIndicator>
                    <input type="checkbox" checked readOnly />
                  </DropdownMenu.ItemIndicator>
                  <div>
                    <div className="font-medium">{code.code} - {code.label}</div>
                    <div className="text-sm text-gray-600">{code.description}</div>
                  </div>
                </div>
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Light Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Light {filters.lightCodes?.length ? `(${filters.lightCodes.length})` : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
            {lightCodes.map((code) => (
              <DropdownMenu.CheckboxItem
                key={code.code}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded outline-none"
                checked={filters.lightCodes?.includes(code.code) || false}
                onCheckedChange={() => handleLightToggle(code.code)}
              >
                <div className="flex items-center gap-2">
                  <DropdownMenu.ItemIndicator>
                    <input type="checkbox" checked readOnly />
                  </DropdownMenu.ItemIndicator>
                  <div>
                    <div className="font-medium">{code.code} - {code.label}</div>
                    <div className="text-sm text-gray-600">{code.description}</div>
                  </div>
                </div>
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Palette Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Palette {filters.paletteCodes?.length ? `(${filters.paletteCodes.length})` : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
            {paletteCodes.map((code) => (
              <DropdownMenu.CheckboxItem
                key={code.code}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded outline-none"
                checked={filters.paletteCodes?.includes(code.code) || false}
                onCheckedChange={() => handlePaletteToggle(code.code)}
              >
                <div className="flex items-center gap-2">
                  <DropdownMenu.ItemIndicator>
                    <input type="checkbox" checked readOnly />
                  </DropdownMenu.ItemIndicator>
                  <div>
                    <div className="font-medium">{code.code} - {code.label}</div>
                    <div className="text-sm text-gray-600">{code.description}</div>
                  </div>
                </div>
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Style Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Style {filters.styleCodes?.length ? `(${filters.styleCodes.length})` : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
            {styleCodes.map((code) => (
              <DropdownMenu.CheckboxItem
                key={code.code}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded outline-none"
                checked={filters.styleCodes?.includes(code.code) || false}
                onCheckedChange={() => handleStyleToggle(code.code)}
              >
                <div className="flex items-center gap-2">
                  <DropdownMenu.ItemIndicator>
                    <input type="checkbox" checked readOnly />
                  </DropdownMenu.ItemIndicator>
                  <div>
                    <div className="font-medium">{code.code} - {code.label}</div>
                    <div className="text-sm text-gray-600">{code.description}</div>
                  </div>
                </div>
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Status Filter */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Status {filters.selectionStatus ? '(1)' : ''}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[150px] z-50">
            {STATUS_OPTIONS.map((option) => (
              <DropdownMenu.Item
                key={option.value}
                className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                onSelect={() => handleStatusChange(option.value)}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={
                      filters.selectionStatus === option.value ||
                      (!filters.selectionStatus && !option.value)
                    }
                    readOnly
                  />
                  <span>{option.label}</span>
                </div>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Clear All Button */}
      {hasActiveFilters && (
        <Button variant="secondary" size="sm" onClick={handleClearAll}>
          Clear All
        </Button>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Multi-Select Toggle */}
      <Button
        variant={isMultiSelectMode ? 'primary' : 'secondary'}
        size="sm"
        onClick={onToggleMultiSelect}
      >
        Select Multiple
      </Button>
    </div>
  );
}
