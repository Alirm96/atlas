import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RegionList } from './components/regions/RegionList';
import { AnchorList } from './components/anchors/AnchorList';
import { CreateRegionForm } from './components/regions/CreateRegionForm';
import { SketchGallery } from './components/sketches/SketchGallery';
import { Button } from './components/ui/Button';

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
              <div className="mb-6">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedAnchorId(null)}
                >
                  ← Back to Anchors
                </Button>
              </div>
              <h2 className="text-2xl font-semibold mb-6">Sketch Gallery</h2>
              <SketchGallery anchorId={selectedAnchorId} />
            </div>
          )}
        </main>
      </div>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
