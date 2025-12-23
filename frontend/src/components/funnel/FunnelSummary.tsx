import { Button } from '../ui/Button';
import type { FunnelState } from '@/lib/api/types';

export interface FunnelSummaryProps {
  funnelState: FunnelState;
  onConfirmAdvance: () => void;
  onCancel: () => void;
}

export function FunnelSummary({ funnelState, onConfirmAdvance, onCancel }: FunnelSummaryProps) {
  const { currentRound, progressMetrics } = funnelState;

  const nextRoundInfo = {
    1: { name: 'Round 2: Light Exploration', estimated: 16-24 },
    2: { name: 'Round 3: Palette Exploration', estimated: '16-32' },
    3: { name: 'Round 4: Style Exploration', estimated: '24-40' },
    4: { name: 'Variant Matrix', estimated: '5-8 variants' },
  }[currentRound as 1 | 2 | 3 | 4];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Advance to Next Round?</h2>
        </div>

        <div className="px-6 py-6 space-y-6">
          {/* Current Progress */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Current Progress</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 px-4 py-3 rounded-lg">
                <div className="text-sm text-blue-600 font-medium">Current Round</div>
                <div className="text-2xl font-bold text-blue-900">Round {currentRound}</div>
              </div>
              <div className="bg-green-50 px-4 py-3 rounded-lg">
                <div className="text-sm text-green-600 font-medium">Total Sketches</div>
                <div className="text-2xl font-bold text-green-900">
                  {progressMetrics.totalSketchesGenerated}
                </div>
              </div>
            </div>
          </div>

          {/* Round Completion Status */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Round Status</h3>
            <div className="space-y-2">
              {[
                { round: 1, complete: progressMetrics.round1Complete, label: 'Composition' },
                { round: 2, complete: progressMetrics.round2Complete, label: 'Light' },
                { round: 3, complete: progressMetrics.round3Complete, label: 'Palette' },
                { round: 4, complete: progressMetrics.round4Complete, label: 'Style' },
              ].map(({ round, complete, label }) => (
                <div
                  key={round}
                  className="flex items-center justify-between px-4 py-2 rounded border"
                  style={{
                    borderColor: complete ? '#10b981' : '#d1d5db',
                    backgroundColor: complete ? '#f0fdf4' : '#ffffff',
                  }}
                >
                  <span className="font-medium text-gray-900">
                    Round {round}: {label}
                  </span>
                  {complete ? (
                    <span className="text-green-600 font-semibold">✓ Complete</span>
                  ) : (
                    <span className="text-gray-400">Pending</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Next Round Info */}
          <div className="bg-blue-50 px-4 py-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Next: {nextRoundInfo?.name}</h3>
            <p className="text-sm text-blue-700">
              Estimated sketches: <span className="font-bold">{nextRoundInfo?.estimated}</span>
            </p>
            <p className="text-sm text-blue-600 mt-2">
              {currentRound === 4
                ? 'This will formalize your 5-8 winning variants for high-quality generation.'
                : 'Generation will happen automatically based on your current selections.'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end space-x-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirmAdvance}>
            Confirm & Advance
          </Button>
        </div>
      </div>
    </div>
  );
}
