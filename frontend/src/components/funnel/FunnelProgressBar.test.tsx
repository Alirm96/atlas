import { render, screen, fireEvent } from '@testing-library/react';
import { FunnelProgressBar } from './FunnelProgressBar';
import type { FunnelProgress } from '@/lib/api/types';

describe('FunnelProgressBar', () => {
  const mockProgress: FunnelProgress = {
    currentRound: 1,
    round1Complete: false,
    round2Complete: false,
    round3Complete: false,
    round4Complete: false,
    totalSketchesGenerated: 8,
    finalVariantsSelected: 0,
  };

  it('should render all 4 rounds', () => {
    render(<FunnelProgressBar progress={mockProgress} />);

    expect(screen.getByText('Round 1')).toBeInTheDocument();
    expect(screen.getByText('Round 2')).toBeInTheDocument();
    expect(screen.getByText('Round 3')).toBeInTheDocument();
    expect(screen.getByText('Round 4')).toBeInTheDocument();
  });

  it('should highlight current round', () => {
    render(<FunnelProgressBar progress={mockProgress} />);

    const round1Button = screen.getByText('Round 1').closest('button');
    expect(round1Button).toHaveClass('bg-blue-600', 'text-white');
  });

  it('should show completed rounds with checkmark', () => {
    const completedProgress = {
      ...mockProgress,
      currentRound: 3,
      round1Complete: true,
      round2Complete: true,
    };

    render(<FunnelProgressBar progress={completedProgress} />);

    const round1 = screen.getByText('Round 1').closest('button');
    const round2 = screen.getByText('Round 2').closest('button');

    expect(round1).toHaveClass('bg-green-100', 'text-green-800');
    expect(round2).toHaveClass('bg-green-100', 'text-green-800');
  });

  it('should display total sketches count', () => {
    render(<FunnelProgressBar progress={mockProgress} />);

    expect(screen.getByText('Total Sketches:')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('should display final variants when Round 4 is complete', () => {
    const finalProgress = {
      ...mockProgress,
      currentRound: 4,
      round4Complete: true,
      finalVariantsSelected: 6,
    };

    render(<FunnelProgressBar progress={finalProgress} />);

    expect(screen.getByText('Final Variants:')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('should call onRoundClick when round is clicked', () => {
    const handleRoundClick = jest.fn();
    render(<FunnelProgressBar progress={mockProgress} onRoundClick={handleRoundClick} />);

    const round2Button = screen.getByText('Round 2').closest('button');
    fireEvent.click(round2Button!);

    expect(handleRoundClick).toHaveBeenCalledWith(2);
  });

  it('should not call onRoundClick when callback is not provided', () => {
    render(<FunnelProgressBar progress={mockProgress} />);

    const round1Button = screen.getByText('Round 1').closest('button');
    expect(round1Button).toBeDisabled();
  });
});
