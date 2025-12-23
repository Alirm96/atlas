import type { FunnelProgress } from '@/lib/api/types';

export interface FunnelProgressBarProps {
  progress: FunnelProgress;
  onRoundClick?: (round: 1 | 2 | 3 | 4) => void;
}

export function FunnelProgressBar({ progress, onRoundClick }: FunnelProgressBarProps) {
  const rounds = [
    { number: 1, label: 'Composition', complete: progress.round1Complete },
    { number: 2, label: 'Light', complete: progress.round2Complete },
    { number: 3, label: 'Palette', complete: progress.round3Complete },
    { number: 4, label: 'Style', complete: progress.round4Complete },
  ] as const;

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          {/* Round indicators */}
          <div className="flex items-center space-x-2">
            {rounds.map((round, index) => (
              <div key={round.number} className="flex items-center">
                <button
                  onClick={() => onRoundClick?.(round.number)}
                  disabled={!onRoundClick}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors
                    ${
                      progress.currentRound === round.number
                        ? 'bg-blue-600 text-white'
                        : round.complete
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-500'
                    }
                    ${onRoundClick ? 'cursor-pointer' : 'cursor-default'}
                  `}
                >
                  <span className="font-semibold">Round {round.number}</span>
                  <span className="text-sm">{round.label}</span>
                  {round.complete && (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>

                {/* Connector */}
                {index < rounds.length - 1 && (
                  <div
                    className={`w-8 h-0.5 mx-1 ${
                      round.complete ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="flex items-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <span className="font-medium">Total Sketches:</span>
              <span className="font-bold text-gray-900">
                {progress.totalSketchesGenerated}
              </span>
            </div>
            {progress.round4Complete && (
              <div className="flex items-center space-x-2">
                <span className="font-medium">Final Variants:</span>
                <span className="font-bold text-green-600">
                  {progress.finalVariantsSelected}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
