import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Button } from '../ui/Button';
import { useBulkUpdateSketches } from '@/hooks/useSketches';
import { compositionCodes, lightCodes, paletteCodes, styleCodes } from '@/lib/axis-codes';
import type { UpdateSketchDto } from '@/lib/api/types';

export interface SketchBulkActionsProps {
  selectedIds: Set<string>;
  onClear: () => void;
  onExit: () => void;
}

export function SketchBulkActions({ selectedIds, onClear, onExit }: SketchBulkActionsProps) {
  const bulkUpdate = useBulkUpdateSketches();
  const selectedCount = selectedIds.size;

  const handleBulkTag = async (field: keyof UpdateSketchDto, value: string) => {
    const ids = Array.from(selectedIds);
    const data: UpdateSketchDto = {
      [field]: value,
    };

    try {
      await bulkUpdate.mutateAsync({ ids, data });
      // Show success toast notification
      alert(`Applied ${field} to ${selectedCount} sketches`);
    } catch (error) {
      // Show error toast notification
      alert(`Error applying ${field}: ${(error as Error).message}`);
    }
  };

  const handleBulkSelect = async () => {
    const ids = Array.from(selectedIds);
    const data: UpdateSketchDto = {
      selectionStatus: 'selected',
    };

    try {
      await bulkUpdate.mutateAsync({ ids, data });
      alert(`Marked ${selectedCount} sketches as selected`);
      onClear();
    } catch (error) {
      alert(`Error marking sketches as selected: ${(error as Error).message}`);
    }
  };

  const handleBulkReject = async () => {
    const ids = Array.from(selectedIds);
    const data: UpdateSketchDto = {
      selectionStatus: 'rejected',
    };

    try {
      await bulkUpdate.mutateAsync({ ids, data });
      alert(`Marked ${selectedCount} sketches as rejected`);
      onClear();
    } catch (error) {
      alert(`Error marking sketches as rejected: ${(error as Error).message}`);
    }
  };

  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 flex items-center gap-4 z-40">
      <span className="font-medium text-gray-700">{selectedCount} selected</span>

      {/* Tag Dropdown */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" size="sm">
            Tag ▼
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="bg-white shadow-lg rounded p-2 min-w-[200px] z-50">
            {/* Composition Sub-menu */}
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded flex items-center justify-between">
                <span>Composition</span>
                <span>›</span>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
                  {compositionCodes.map((code) => (
                    <DropdownMenu.Item
                      key={code.code}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                      onSelect={() => handleBulkTag('compositionCode', code.code)}
                    >
                      <div>
                        <div className="font-medium">{code.code} - {code.label}</div>
                        <div className="text-sm text-gray-600">{code.description}</div>
                      </div>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            {/* Light Sub-menu */}
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded flex items-center justify-between">
                <span>Light</span>
                <span>›</span>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
                  {lightCodes.map((code) => (
                    <DropdownMenu.Item
                      key={code.code}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                      onSelect={() => handleBulkTag('lightCode', code.code)}
                    >
                      <div>
                        <div className="font-medium">{code.code} - {code.label}</div>
                        <div className="text-sm text-gray-600">{code.description}</div>
                      </div>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            {/* Palette Sub-menu */}
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded flex items-center justify-between">
                <span>Palette</span>
                <span>›</span>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
                  {paletteCodes.map((code) => (
                    <DropdownMenu.Item
                      key={code.code}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                      onSelect={() => handleBulkTag('paletteCode', code.code)}
                    >
                      <div>
                        <div className="font-medium">{code.code} - {code.label}</div>
                        <div className="text-sm text-gray-600">{code.description}</div>
                      </div>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            {/* Style Sub-menu */}
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded flex items-center justify-between">
                <span>Style</span>
                <span>›</span>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent className="bg-white shadow-lg rounded p-2 min-w-[250px] max-h-[400px] overflow-y-auto z-50">
                  {styleCodes.map((code) => (
                    <DropdownMenu.Item
                      key={code.code}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100 rounded"
                      onSelect={() => handleBulkTag('styleCode', code.code)}
                    >
                      <div>
                        <div className="font-medium">{code.code} - {code.label}</div>
                        <div className="text-sm text-gray-600">{code.description}</div>
                      </div>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Select All Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleBulkSelect}
        disabled={bulkUpdate.isPending}
      >
        Select All
      </Button>

      {/* Reject All Button */}
      <Button
        variant="danger"
        size="sm"
        onClick={handleBulkReject}
        disabled={bulkUpdate.isPending}
      >
        Reject All
      </Button>

      {/* Deselect Button */}
      <Button variant="secondary" size="sm" onClick={onClear}>
        Deselect
      </Button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Exit Button */}
      <button
        onClick={onExit}
        className="text-gray-500 hover:text-gray-700 text-xl font-bold px-2"
      >
        ✕
      </button>
    </div>
  );
}
