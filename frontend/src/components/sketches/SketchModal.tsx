import { useState, useEffect } from 'react';
import { useSketch, useUpdateSketch } from '@/hooks/useSketches';
import { Button } from '../ui/Button';
import { compositionCodes, lightCodes, paletteCodes, styleCodes } from '@/lib/axis-codes';
import type { UpdateSketchDto } from '@/lib/api/types';

export interface SketchModalProps {
  sketchId: string;
  onClose: () => void;
}

export function SketchModal({ sketchId, onClose }: SketchModalProps) {
  const { data: sketch, isLoading, isError, error } = useSketch(sketchId);
  const updateSketch = useUpdateSketch();

  const [compositionCode, setCompositionCode] = useState('');
  const [lightCode, setLightCode] = useState('');
  const [paletteCode, setPaletteCode] = useState('');
  const [styleCode, setStyleCode] = useState('');
  const [notes, setNotes] = useState('');
  const [selectionStatus, setSelectionStatus] = useState<'pending' | 'selected' | 'rejected'>(
    'pending',
  );

  // Initialize form state when sketch loads
  useEffect(() => {
    if (sketch) {
      setCompositionCode(sketch.compositionCode || '');
      setLightCode(sketch.lightCode || '');
      setPaletteCode(sketch.paletteCode || '');
      setStyleCode(sketch.styleCode || '');
      setNotes(sketch.notes || '');
      setSelectionStatus(sketch.selectionStatus);
    }
  }, [sketch]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSave = async () => {
    const updateDto: UpdateSketchDto = {
      compositionCode: compositionCode || undefined,
      lightCode: lightCode || undefined,
      paletteCode: paletteCode || undefined,
      styleCode: styleCode || undefined,
      notes: notes || undefined,
      selectionStatus,
    };

    await updateSketch.mutateAsync({ id: sketchId, data: updateDto });
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded">
          <p>Loading sketch...</p>
        </div>
      </div>
    );
  }

  if (isError || !sketch) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded">
          <p className="text-red-600 mb-4">Error loading sketch: {error?.message}</p>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex">
        {/* Left Panel - Image */}
        <div className="w-[60%] bg-gray-100 flex items-center justify-center p-8">
          <img
            src={sketch.imageUrl}
            alt={`Sketch ${sketch.id}`}
            className="max-w-full max-h-full object-contain"
          />
        </div>

        {/* Right Panel - Form */}
        <div className="w-[40%] p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Sketch Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            {/* Composition Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Composition</label>
              <select
                value={compositionCode}
                onChange={(e) => setCompositionCode(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None</option>
                {compositionCodes.map((code) => (
                  <option key={code.code} value={code.code}>
                    {code.code} - {code.label}
                  </option>
                ))}
              </select>
              {compositionCode && (
                <p className="text-sm text-gray-600 mt-1">
                  {compositionCodes.find((c) => c.code === compositionCode)?.description}
                </p>
              )}
            </div>

            {/* Light Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Light</label>
              <select
                value={lightCode}
                onChange={(e) => setLightCode(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None</option>
                {lightCodes.map((code) => (
                  <option key={code.code} value={code.code}>
                    {code.code} - {code.label}
                  </option>
                ))}
              </select>
              {lightCode && (
                <p className="text-sm text-gray-600 mt-1">
                  {lightCodes.find((c) => c.code === lightCode)?.description}
                </p>
              )}
            </div>

            {/* Palette Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Palette</label>
              <select
                value={paletteCode}
                onChange={(e) => setPaletteCode(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None</option>
                {paletteCodes.map((code) => (
                  <option key={code.code} value={code.code}>
                    {code.code} - {code.label}
                  </option>
                ))}
              </select>
              {paletteCode && (
                <p className="text-sm text-gray-600 mt-1">
                  {paletteCodes.find((c) => c.code === paletteCode)?.description}
                </p>
              )}
            </div>

            {/* Style Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Style</label>
              <select
                value={styleCode}
                onChange={(e) => setStyleCode(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None</option>
                {styleCodes.map((code) => (
                  <option key={code.code} value={code.code}>
                    {code.code} - {code.label}
                  </option>
                ))}
              </select>
              {styleCode && (
                <p className="text-sm text-gray-600 mt-1">
                  {styleCodes.find((c) => c.code === styleCode)?.description}
                </p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this sketch..."
                rows={4}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Selection Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Selection</label>
              <div className="flex gap-2">
                <Button
                  variant={selectionStatus === 'selected' ? 'primary' : 'secondary'}
                  onClick={() => setSelectionStatus('selected')}
                  className={
                    selectionStatus === 'selected'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'hover:bg-green-50'
                  }
                >
                  Selected
                </Button>
                <Button
                  variant={selectionStatus === 'rejected' ? 'danger' : 'secondary'}
                  onClick={() => setSelectionStatus('rejected')}
                >
                  Rejected
                </Button>
                <Button
                  variant={selectionStatus === 'pending' ? 'primary' : 'secondary'}
                  onClick={() => setSelectionStatus('pending')}
                  className={selectionStatus === 'pending' ? '' : 'hover:bg-gray-50'}
                >
                  Pending
                </Button>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t">
              <Button
                onClick={handleSave}
                disabled={updateSketch.isPending}
                className="w-full"
              >
                {updateSketch.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
              {updateSketch.isError && (
                <p className="text-red-600 text-sm mt-2">
                  Error: {updateSketch.error?.message}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
