import { useAnchors } from '@/hooks/useAnchors';
import { Card } from '../ui/Card';
import { AnchorStatusBadge } from './AnchorStatusBadge';

interface AnchorListProps {
  regionId: string;
  onSelectAnchor: (anchorId: string) => void;
}

export function AnchorList({ regionId, onSelectAnchor }: AnchorListProps) {
  const { data: anchors, isLoading, isError, error } = useAnchors(regionId);

  if (isLoading) {
    return <div className="text-center py-8">Loading anchors...</div>;
  }

  if (isError) {
    return (
      <div className="text-center py-8 text-red-600">
        Error loading anchors: {error?.message}
      </div>
    );
  }

  if (!anchors || anchors.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No anchors found for this region
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {anchors.map((anchor) => (
        <Card
          key={anchor.id}
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onSelectAnchor(anchor.id)}
        >
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-bold">{anchor.name}</h3>
            <AnchorStatusBadge status={anchor.status} />
          </div>
          <p className="text-sm text-gray-600 mb-2">{anchor.code}</p>
          <p className="text-xs text-gray-500">{anchor.baseNarrative?.substring(0, 100) || 'No narrative yet'}</p>
        </Card>
      ))}
    </div>
  );
}
