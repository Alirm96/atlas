import { useRegions } from '@/hooks/useRegions';
import { Card } from '../ui/Card';

interface RegionListProps {
  onSelectRegion: (regionId: string) => void;
}

export function RegionList({ onSelectRegion }: RegionListProps) {
  const { data: regions, isLoading, isError, error } = useRegions();

  if (isLoading) {
    return <div className="text-center py-8">Loading regions...</div>;
  }

  if (isError) {
    return (
      <div className="text-center py-8 text-red-600">
        Error loading regions: {error?.message}
      </div>
    );
  }

  if (!regions || regions.length === 0) {
    return <div className="text-center py-8 text-gray-500">No regions found</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {regions.map((region) => (
        <Card
          key={region.id}
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onSelectRegion(region.id)}
        >
          <h3 className="text-xl font-bold mb-2">{region.name}</h3>
          <p className="text-gray-600">{region.description}</p>
        </Card>
      ))}
    </div>
  );
}
