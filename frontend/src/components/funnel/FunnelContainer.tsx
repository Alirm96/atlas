import { useState } from 'react';
import { useFunnelState, useAdvanceFunnelRound, useGenerateFunnelSketches } from '@/hooks/useFunnel';
import { FunnelProgressBar } from './FunnelProgressBar';
import { FunnelRoundView } from './FunnelRoundView';
import { FunnelSummary } from './FunnelSummary';

export interface FunnelContainerProps {
  anchorId: string;
}

export function FunnelContainer({ anchorId }: FunnelContainerProps) {
  const [showSummary, setShowSummary] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: funnelState, isLoading, isError } = useFunnelState(anchorId);
  const advanceRoundMutation = useAdvanceFunnelRound();
  const generateSketchesMutation = useGenerateFunnelSketches();

  const handleAdvanceClick = () => {
    setShowSummary(true);
  };

  const handleConfirmAdvance = async () => {
    if (!funnelState) return;

    try {
      setIsGenerating(true);

      // Advance to next round
      await advanceRoundMutation.mutateAsync({
        anchorId,
        round: funnelState.currentRound,
      });

      // Generate sketches for the new round (except when advancing from Round 4 to Variant Matrix)
      if (funnelState.currentRound < 4) {
        const newRound = (funnelState.currentRound + 1) as 1 | 2 | 3 | 4;
        let selections: any;

        // Prepare selections based on the round we just completed
        switch (funnelState.currentRound) {
          case 1:
            selections = funnelState.round1Selections;
            break;
          case 2:
            selections = funnelState.round2Selections;
            break;
          case 3:
            selections = funnelState.round3Selections;
            break;
        }

        await generateSketchesMutation.mutateAsync({
          anchorId,
          round: newRound,
          selections,
        });
      }

      setShowSummary(false);
    } catch (error) {
      console.error('Error advancing round:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRoundClick = (round: 1 | 2 | 3 | 4) => {
    // TODO: Implement navigation to previous rounds if needed
    console.log('Navigate to round', round);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading funnel state...</div>
      </div>
    );
  }

  if (isError || !funnelState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading funnel state</div>
          <p className="text-gray-600">
            Make sure the anchor is in a funnel round state (FUNNEL_ROUND_1-4).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Progress Bar */}
      <FunnelProgressBar
        progress={funnelState.progressMetrics}
        onRoundClick={handleRoundClick}
      />

      {/* Generation Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl px-8 py-6 max-w-md">
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <div>
                <div className="font-semibold text-gray-900">Generating sketches...</div>
                <div className="text-sm text-gray-600">
                  Advancing to Round {funnelState.currentRound + 1}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Round View */}
      <div className="py-6">
        <FunnelRoundView
          anchorId={anchorId}
          round={funnelState.currentRound}
          onAdvance={handleAdvanceClick}
        />
      </div>

      {/* Summary Modal */}
      {showSummary && (
        <FunnelSummary
          funnelState={funnelState}
          onConfirmAdvance={handleConfirmAdvance}
          onCancel={() => setShowSummary(false)}
        />
      )}
    </div>
  );
}
