import { render, screen, fireEvent } from '@testing-library/react';
import { FunnelGroupedGrid } from './FunnelGroupedGrid';
import type { SketchGroup } from '@/lib/api/types';

// Mock SketchCard component
jest.mock('../sketches/SketchCard', () => ({
  SketchCard: ({ sketch, onCardClick }: any) => (
    <div data-testid={`sketch-${sketch.id}`} onClick={() => onCardClick(sketch.id)}>
      {sketch.id}
    </div>
  ),
}));

describe('FunnelGroupedGrid', () => {
  const mockGroups: SketchGroup[] = [
    {
      code: 'C1',
      label: 'Aerial View',
      sketches: [
        { id: 'sketch-1', imageUrl: 'url1', selectionStatus: 'pending' } as any,
        { id: 'sketch-2', imageUrl: 'url2', selectionStatus: 'selected' } as any,
      ],
      selectedCount: 1,
      totalCount: 2,
    },
    {
      code: 'C2',
      label: 'Eye Level',
      sketches: [{ id: 'sketch-3', imageUrl: 'url3', selectionStatus: 'pending' } as any],
      selectedCount: 0,
      totalCount: 1,
    },
  ];

  const defaultProps = {
    groups: mockGroups,
    selectedIds: new Set<string>(),
    onSelectToggle: jest.fn(),
    onCardClick: jest.fn(),
    isMultiSelectMode: false,
  };

  it('should render all groups', () => {
    render(<FunnelGroupedGrid {...defaultProps} />);

    expect(screen.getByText('C1')).toBeInTheDocument();
    expect(screen.getByText('Aerial View')).toBeInTheDocument();
    expect(screen.getByText('C2')).toBeInTheDocument();
    expect(screen.getByText('Eye Level')).toBeInTheDocument();
  });

  it('should show sketch counts', () => {
    render(<FunnelGroupedGrid {...defaultProps} />);

    expect(screen.getByText('2 sketches')).toBeInTheDocument();
    expect(screen.getByText('1 sketches')).toBeInTheDocument();
  });

  it('should show selected count when sketches are selected', () => {
    render(<FunnelGroupedGrid {...defaultProps} />);

    expect(screen.getByText('1 selected')).toBeInTheDocument();
  });

  it('should expand/collapse groups on header click', () => {
    render(<FunnelGroupedGrid {...defaultProps} />);

    const group1Header = screen.getByText('Aerial View');

    // Initially expanded (sketches visible)
    expect(screen.getByTestId('sketch-sketch-1')).toBeInTheDocument();

    // Click to collapse
    fireEvent.click(group1Header);
    expect(screen.queryByTestId('sketch-sketch-1')).not.toBeInTheDocument();

    // Click to expand
    fireEvent.click(group1Header);
    expect(screen.getByTestId('sketch-sketch-1')).toBeInTheDocument();
  });

  it('should show Select All button in multi-select mode', () => {
    render(<FunnelGroupedGrid {...defaultProps} isMultiSelectMode={true} />);

    const selectAllButtons = screen.getAllByText('Select All');
    expect(selectAllButtons).toHaveLength(2); // One for each group
  });

  it('should not show Select All button when not in multi-select mode', () => {
    render(<FunnelGroupedGrid {...defaultProps} isMultiSelectMode={false} />);

    expect(screen.queryByText('Select All')).not.toBeInTheDocument();
  });

  it('should call onSelectToggle for all sketches when Select All is clicked', () => {
    const onSelectToggle = jest.fn();
    render(
      <FunnelGroupedGrid
        {...defaultProps}
        isMultiSelectMode={true}
        onSelectToggle={onSelectToggle}
      />,
    );

    const selectAllButtons = screen.getAllByText('Select All');
    fireEvent.click(selectAllButtons[0]);

    expect(onSelectToggle).toHaveBeenCalledWith('sketch-1');
    expect(onSelectToggle).toHaveBeenCalledWith('sketch-2');
  });

  it('should show empty state when no groups', () => {
    render(<FunnelGroupedGrid {...defaultProps} groups={[]} />);

    expect(
      screen.getByText('No sketches available for this round. Generate sketches to begin.'),
    ).toBeInTheDocument();
  });

  it('should call onCardClick when sketch is clicked', () => {
    const onCardClick = jest.fn();
    render(<FunnelGroupedGrid {...defaultProps} onCardClick={onCardClick} />);

    const sketch = screen.getByTestId('sketch-sketch-1');
    fireEvent.click(sketch);

    expect(onCardClick).toHaveBeenCalledWith('sketch-1');
  });
});
