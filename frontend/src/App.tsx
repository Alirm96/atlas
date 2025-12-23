import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RegionList } from './components/regions/RegionList';
import { AnchorList } from './components/anchors/AnchorList';
import { CreateRegionForm } from './components/regions/CreateRegionForm';
import { SketchGallery } from './components/sketches/SketchGallery';
import { FunnelContainer } from './components/funnel/FunnelContainer';
import { Button } from './components/ui/Button';
import { useQuery } from '@tanstack/react-query';
import { anchorsApi } from './lib/api/anchors';
import { AnchorStatus } from './lib/api/types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [view, setView] = useState<'funnel' | 'sketches'>('funnel');

  // Fetch anchor details when selected
  const { data: anchor } = useQuery({
    queryKey: ['anchors', selectedAnchorId],
    queryFn: () => anchorsApi.getById(selectedAnchorId!),
    enabled: !!selectedAnchorId,
  });

  // Check if anchor is in funnel phase
  const isFunnelPhase = anchor && [
    AnchorStatus.FUNNEL_ROUND_1,
    AnchorStatus.FUNNEL_ROUND_2,
    AnchorStatus.FUNNEL_ROUND_3,
    AnchorStatus.FUNNEL_ROUND_4,
  ].includes(anchor.status);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              AI Artistic Atlas
            </h1>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-8">
          {!selectedRegionId && !selectedAnchorId && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">Regions</h2>
                <Button onClick={() => setShowCreateForm(!showCreateForm)}>
                  {showCreateForm ? 'Cancel' : 'Create Region'}
                </Button>
              </div>

              {showCreateForm && (
                <div className="mb-6 max-w-md">
                  <CreateRegionForm
                    onSuccess={() => setShowCreateForm(false)}
                  />
                </div>
              )}

              <RegionList onSelectRegion={setSelectedRegionId} />
            </div>
          )}

          {selectedRegionId && !selectedAnchorId && (
            <div>
              <div className="mb-6">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedRegionId(null)}
                >
                  ← Back to Regions
                </Button>
              </div>
              <h2 className="text-2xl font-semibold mb-6">Anchors</h2>
              <AnchorList
                regionId={selectedRegionId}
                onSelectAnchor={setSelectedAnchorId}
              />
            </div>
          )}

          {selectedAnchorId && (
            <div>
              <div className="mb-6 flex items-center justify-between">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedAnchorId(null)}
                >
                  ← Back to Anchors
                </Button>

                {/* View Toggle (only show if in funnel phase) */}
                {isFunnelPhase && (
                  <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
                    <button
                      onClick={() => setView('funnel')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        view === 'funnel'
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Funnel Workflow
                    </button>
                    <button
                      onClick={() => setView('sketches')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        view === 'sketches'
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      All Sketches
                    </button>
                  </div>
                )}
              </div>

              {/* Anchor Status Badge */}
              {anchor && (
                <div className="mb-4 flex items-center space-x-3">
                  <h2 className="text-2xl font-semibold">{anchor.name}</h2>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    {anchor.status.replace(/_/g, ' ')}
                  </span>
                </div>
              )}

              {/* Content */}
              {view === 'funnel' && isFunnelPhase ? (
                <FunnelContainer anchorId={selectedAnchorId} />
              ) : (
                <>
                  <h3 className="text-xl font-semibold mb-6">Sketch Gallery</h3>
                  <SketchGallery anchorId={selectedAnchorId} />
                </>
              )}
            </div>
          )}
        </main>
      </div>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
