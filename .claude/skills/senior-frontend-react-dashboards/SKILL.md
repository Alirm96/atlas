---
name: senior-frontend-atlas-production
description: |
  Senior Frontend Engineer skill for AI Artistic Atlas production system UI. Use when: (1) Building anchor/variant management interfaces, (2) Creating image gallery and portfolio views, (3) Implementing progressive funnel UI (round-by-round selection), (4) Building prompt iteration interface, (5) Creating full-text search UI, (6) Managing phase navigation and workflow state, (7) Writing TDD-first React components with accessibility.
---

# Senior Frontend: AI Artistic Atlas Production UI

Build interactive UI for the AI Artistic Atlas production system using React, TypeScript, and TanStack Query. Focus on image-heavy interfaces, workflow navigation, and AI iteration controls.

## Tech Stack

- **Framework**: React 18+ with TypeScript
- **State**: TanStack Query (React Query)
- **Routing**: React Router
- **Testing**: Jest, React Testing Library
- **Styling**: Tailwind CSS
- **Icons**: Lucide React or Heroicons

## Key UI Patterns

### 1. Anchor Management Interface

**Anchor List with State Indicators:**

```typescript
// src/components/anchors/AnchorList.tsx
import { useQuery } from '@tanstack/react-query';
import { Anchor, AnchorState } from '@/types';

const stateColors: Record<AnchorState, string> = {
  DRAFT: 'bg-gray-200 text-gray-700',
  ROUGH_SKETCHES: 'bg-blue-200 text-blue-700',
  FUNNEL_ROUND_1: 'bg-purple-200 text-purple-700',
  FUNNEL_ROUND_2: 'bg-purple-300 text-purple-800',
  FUNNEL_ROUND_3: 'bg-purple-400 text-purple-900',
  FUNNEL_ROUND_4: 'bg-purple-500 text-purple-950',
  VARIANT_MATRIX: 'bg-indigo-200 text-indigo-700',
  VARIANT_GENERATION: 'bg-amber-200 text-amber-700',
  PORTFOLIO_SELECTION: 'bg-green-200 text-green-700',
  COMPLETE: 'bg-emerald-500 text-white',
};

export const AnchorList: React.FC = () => {
  const { data: anchors, isLoading } = useQuery({
    queryKey: ['anchors'],
    queryFn: () => api.get<Anchor[]>('/anchors'),
  });

  if (isLoading) return <div>Loading anchors...</div>;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {anchors?.map((anchor) => (
        <div key={anchor.id} className="border rounded-lg p-4 hover:shadow-lg transition">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg">{anchor.name}</h3>
            <span className={`px-2 py-1 rounded text-xs ${stateColors[anchor.state]}`}>
              {anchor.state.replace(/_/g, ' ')}
            </span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{anchor.baseNarrative}</p>
          <div className="mt-4 flex gap-2">
            <Link
              to={`/anchors/${anchor.id}`}
              className="text-blue-600 hover:underline text-sm"
            >
              View Details
            </Link>
            {anchor.state !== 'COMPLETE' && (
              <button className="text-purple-600 hover:underline text-sm">
                Continue →
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
```

**TDD Test (Write First):**

```typescript
// src/components/anchors/AnchorList.test.tsx
describe('AnchorList', () => {
  it('displays anchors with state badges', async () => {
    const anchors = [
      { id: '1', name: 'The Long Lake', state: 'DRAFT', baseNarrative: 'A cold...' },
      { id: '2', name: 'Dale', state: 'COMPLETE', baseNarrative: 'Mountain town...' },
    ];

    mockApi.get.mockResolvedValue(anchors);

    render(<AnchorList />);

    await waitFor(() => {
      expect(screen.getByText('The Long Lake')).toBeInTheDocument();
      expect(screen.getByText('DRAFT')).toBeInTheDocument();
      expect(screen.getByText('COMPLETE')).toBeInTheDocument();
    });
  });

  it('shows continue button for incomplete anchors', async () => {
    const anchors = [
      { id: '1', name: 'Test', state: 'DRAFT', baseNarrative: 'Test' },
    ];

    mockApi.get.mockResolvedValue(anchors);
    render(<AnchorList />);

    await waitFor(() => {
      expect(screen.getByText('Continue →')).toBeInTheDocument();
    });
  });
});
```

---

### 2. Image Gallery / Portfolio View

**Masonry Grid with Selection:**

```typescript
// src/components/gallery/ImageGallery.tsx
import { useState } from 'react';

interface Image {
  id: string;
  url: string;
  promptText: string;
  compositionCode: string;
  lightCode: string;
  paletteCode: string;
  styleCode: string;
  selected?: boolean;
}

interface ImageGalleryProps {
  images: Image[];
  selectable?: boolean;
  onSelectionChange?: (selectedIds: string[]) => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  selectable = false,
  onSelectionChange,
}) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
    onSelectionChange?.(Array.from(newSelected));
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {images.map((image) => (
        <div
          key={image.id}
          className={`relative group cursor-pointer rounded-lg overflow-hidden ${
            selected.has(image.id) ? 'ring-4 ring-blue-500' : ''
          }`}
          onClick={() => selectable && toggleSelection(image.id)}
        >
          <img
            src={image.url}
            alt={image.promptText.substring(0, 50)}
            className="w-full h-auto object-cover"
          />

          {/* Overlay with codes */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition flex items-end p-2">
            <div className="text-white text-xs opacity-0 group-hover:opacity-100 transition">
              <div className="flex gap-1">
                <span className="px-1 bg-blue-600 rounded">{image.compositionCode}</span>
                <span className="px-1 bg-amber-600 rounded">{image.lightCode}</span>
                <span className="px-1 bg-purple-600 rounded">{image.paletteCode}</span>
                <span className="px-1 bg-green-600 rounded">{image.styleCode}</span>
              </div>
            </div>
          </div>

          {/* Selection checkbox */}
          {selectable && (
            <div className="absolute top-2 right-2">
              <input
                type="checkbox"
                checked={selected.has(image.id)}
                onChange={() => toggleSelection(image.id)}
                className="w-5 h-5"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
```

**TDD Test:**

```typescript
describe('ImageGallery', () => {
  it('displays images in grid', () => {
    const images = [
      { id: '1', url: '/img1.jpg', promptText: 'Test', compositionCode: 'C1', lightCode: 'L7', paletteCode: 'P1', styleCode: 'S5' },
    ];

    render(<ImageGallery images={images} />);

    expect(screen.getByAlt(/Test/)).toBeInTheDocument();
  });

  it('allows selection when selectable is true', () => {
    const images = [
      { id: '1', url: '/img1.jpg', promptText: 'Test', compositionCode: 'C1', lightCode: 'L7', paletteCode: 'P1', styleCode: 'S5' },
    ];
    const handleSelection = jest.fn();

    render(<ImageGallery images={images} selectable onSelectionChange={handleSelection} />);

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);

    expect(handleSelection).toHaveBeenCalledWith(['1']);
  });
});
```

---

### 3. Progressive Funnel UI (Round-by-Round Selection)

**Funnel Round Component:**

```typescript
// src/components/funnel/FunnelRound.tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface FunnelRoundProps {
  anchorId: string;
  round: number;
  sketches: Sketch[];
  onComplete: () => void;
}

export const FunnelRound: React.FC<FunnelRoundProps> = ({
  anchorId,
  round,
  sketches,
  onComplete,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const queryClient = useQueryClient();

  const selectWinnersMutation = useMutation({
    mutationFn: (ids: string[]) =>
      api.post(`/funnel/${anchorId}/round${round}/select`, { selectedIds: ids }),
    onSuccess: () => {
      queryClient.invalidateQueries(['anchor', anchorId]);
      onComplete();
    },
  });

  const roundTitles = {
    1: 'Select 2-3 Best Compositions',
    2: 'Select 2-3 Best Lights per Composition',
    3: 'Select 2-3 Best Palettes',
    4: 'Select Final Styles (5-8 total)',
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Round {round}</h2>
        <p className="text-gray-600">{roundTitles[round as keyof typeof roundTitles]}</p>
        <p className="text-sm text-gray-500 mt-2">
          Selected: {selectedIds.length} / {round === 4 ? '5-8' : '2-3'}
        </p>
      </div>

      <ImageGallery
        images={sketches}
        selectable
        onSelectionChange={setSelectedIds}
      />

      <div className="mt-6 flex justify-end gap-4">
        <button
          className="px-4 py-2 border rounded hover:bg-gray-50"
          onClick={() => setSelectedIds([])}
        >
          Clear Selection
        </button>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={selectedIds.length < 2}
          onClick={() => selectWinnersMutation.mutate(selectedIds)}
        >
          Confirm Selection & Continue →
        </button>
      </div>
    </div>
  );
};
```

**TDD Test:**

```typescript
describe('FunnelRound', () => {
  it('displays round title and selection count', () => {
    const sketches = [];

    render(<FunnelRound anchorId="1" round={1} sketches={sketches} onComplete={jest.fn()} />);

    expect(screen.getByText('Round 1')).toBeInTheDocument();
    expect(screen.getByText('Select 2-3 Best Compositions')).toBeInTheDocument();
  });

  it('disables confirm button until minimum selection', () => {
    render(<FunnelRound anchorId="1" round={1} sketches={[]} onComplete={jest.fn()} />);

    const button = screen.getByText(/Confirm Selection/);
    expect(button).toBeDisabled();
  });
});
```

---

### 4. Prompt Iteration Interface

**Iteration History with Versioning:**

```typescript
// src/components/variants/PromptIterationPanel.tsx
interface PromptVersion {
  id: string;
  versionNumber: number;
  promptText: string;
  textAiInstruction: string;
  imageUrl: string;
  isKeeper: boolean;
  notes: string;
  createdAt: string;
}

interface PromptIterationPanelProps {
  variantId: string;
  versions: PromptVersion[];
  onNewIteration: (instruction: string) => void;
}

export const PromptIterationPanel: React.FC<PromptIterationPanelProps> = ({
  variantId,
  versions,
  onNewIteration,
}) => {
  const [instruction, setInstruction] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <div className="space-y-6">
      {/* Current Image (Latest Version) */}
      <div className="border rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold">
            Current Version (v{versions[versions.length - 1]?.versionNumber || 0})
          </h3>
          {versions[versions.length - 1]?.isKeeper && (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">
              ✓ Keeper
            </span>
          )}
        </div>
        <img
          src={versions[versions.length - 1]?.imageUrl}
          alt="Current iteration"
          className="w-full rounded"
        />
      </div>

      {/* Iteration Controls */}
      <div className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Refine Prompt Generation</h3>
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="How should the Text AI adjust? (e.g., 'emphasize atmosphere more', 'add more detail to structures')"
          className="w-full border rounded p-2 mb-3"
          rows={3}
        />
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes about what you're changing and why..."
          className="w-full border rounded p-2 mb-3"
          rows={2}
        />
        <div className="flex gap-2">
          <button
            onClick={() => {
              onNewIteration(instruction);
              setInstruction('');
              setNotes('');
            }}
            disabled={!instruction}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Generate New Iteration
          </button>
          <button className="px-4 py-2 border rounded hover:bg-gray-50">
            Mark Current as Keeper ✓
          </button>
        </div>
      </div>

      {/* Version History */}
      <div>
        <h3 className="font-semibold mb-3">Version History</h3>
        <div className="space-y-2">
          {versions.map((version) => (
            <div
              key={version.id}
              className={`border rounded p-3 ${version.isKeeper ? 'border-green-500 bg-green-50' : ''}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm">v{version.versionNumber}</span>
                <span className="text-xs text-gray-500">
                  {new Date(version.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-2">{version.notes}</p>
              <button className="text-blue-600 text-sm hover:underline">
                View Image
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

---

### 5. Full-Text Search UI

**Search with Results:**

```typescript
// src/components/search/PromptSearch.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export const PromptSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => api.get(`/prompts/search?q=${debouncedQuery}`),
    enabled: debouncedQuery.length >= 3,
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search prompts... (e.g., 'weathered timber', 'atmospheric depth')"
          className="w-full border rounded-lg p-3 text-lg"
        />
        <p className="text-sm text-gray-500 mt-2">
          {debouncedQuery.length < 3
            ? 'Type at least 3 characters to search'
            : `Searching for "${debouncedQuery}"...`}
        </p>
      </div>

      {isLoading && <div>Searching...</div>}

      {results && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Found {results.length} {results.length === 1 ? 'result' : 'results'}
          </p>
          {results.map((result: any) => (
            <div key={result.id} className="border rounded-lg p-4">
              <div className="flex gap-4">
                <img
                  src={result.imageUrl}
                  alt="Result"
                  className="w-32 h-32 object-cover rounded"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-sm">v{result.versionNumber}</span>
                    {result.isKeeper && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                        Keeper
                      </span>
                    )}
                  </div>
                  <p className="text-sm mb-2">
                    {highlightQuery(result.promptText, debouncedQuery)}
                  </p>
                  <div className="text-xs text-gray-500">
                    Anchor: {result.anchorName} • Variant: {result.variantNumber}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function highlightQuery(text: string, query: string): React.ReactNode {
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="bg-yellow-200">{part}</mark>
    ) : (
      part
    )
  );
}
```

---

### 6. Phase Navigation

**Workflow Stepper:**

```typescript
// src/components/workflow/PhaseNavigator.tsx
const phases = [
  { state: 'DRAFT', label: 'Definition', icon: FileText },
  { state: 'ROUGH_SKETCHES', label: 'Rough Sketches', icon: Pencil },
  { state: 'FUNNEL_ROUND_1', label: 'Funnel R1', icon: Filter },
  { state: 'FUNNEL_ROUND_2', label: 'Funnel R2', icon: Filter },
  { state: 'FUNNEL_ROUND_3', label: 'Funnel R3', icon: Filter },
  { state: 'FUNNEL_ROUND_4', label: 'Funnel R4', icon: Filter },
  { state: 'VARIANT_MATRIX', label: 'Matrix', icon: Grid },
  { state: 'VARIANT_GENERATION', label: 'Generation', icon: Sparkles },
  { state: 'PORTFOLIO_SELECTION', label: 'Portfolio', icon: Star },
  { state: 'COMPLETE', label: 'Complete', icon: CheckCircle },
];

export const PhaseNavigator: React.FC<{ currentState: AnchorState }> = ({
  currentState,
}) => {
  const currentIndex = phases.findIndex((p) => p.state === currentState);

  return (
    <div className="flex items-center justify-between mb-8">
      {phases.map((phase, index) => {
        const Icon = phase.icon;
        const isComplete = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isUpcoming = index > currentIndex;

        return (
          <div key={phase.state} className="flex items-center">
            <div
              className={`flex flex-col items-center ${
                isCurrent ? 'text-blue-600' : isComplete ? 'text-green-600' : 'text-gray-400'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-50'
                    : isComplete
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-300 bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs mt-1">{phase.label}</span>
            </div>
            {index < phases.length - 1 && (
              <div
                className={`h-0.5 w-8 mx-2 ${
                  index < currentIndex ? 'bg-green-600' : 'bg-gray-300'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
```

---

## TDD Patterns for React

**Component Test (Unit):**

```typescript
// Write test FIRST
describe('ImageGallery', () => {
  it('shows axis codes on hover', async () => {
    const images = [
      { id: '1', url: '/test.jpg', compositionCode: 'C1', /* ... */ },
    ];

    render(<ImageGallery images={images} />);

    const image = screen.getByAlt(/test/);
    fireEvent.mouseOver(image.parentElement!);

    await waitFor(() => {
      expect(screen.getByText('C1')).toBeVisible();
    });
  });
});
```

**Integration Test (with API):**

```typescript
// Can write alongside implementation
describe('AnchorList - Integration', () => {
  it('fetches and displays anchors from API', async () => {
    mockApi.get.mockResolvedValue([
      { id: '1', name: 'Test', state: 'DRAFT' },
    ]);

    render(<AnchorList />);

    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument();
    });

    expect(mockApi.get).toHaveBeenCalledWith('/anchors');
  });
});
```

---

## Common UI Patterns

### Data Fetching with TanStack Query

```typescript
const useAnchor = (id: string) => {
  return useQuery({
    queryKey: ['anchor', id],
    queryFn: () => api.get<Anchor>(`/anchors/${id}`),
    staleTime: 60_000,
  });
};
```

### Optimistic Updates

```typescript
const updateAnchorMutation = useMutation({
  mutationFn: (data: UpdateAnchorDto) => api.patch(`/anchors/${id}`, data),
  onMutate: async (newData) => {
    await queryClient.cancelQueries(['anchor', id]);
    const previous = queryClient.getQueryData(['anchor', id]);
    queryClient.setQueryData(['anchor', id], (old: Anchor) => ({
      ...old,
      ...newData,
    }));
    return { previous };
  },
  onError: (err, variables, context) => {
    queryClient.setQueryData(['anchor', id], context?.previous);
  },
  onSettled: () => {
    queryClient.invalidateQueries(['anchor', id]);
  },
});
```

### Loading States

```typescript
if (isLoading) return <Spinner />;
if (error) return <ErrorMessage error={error} />;
if (!data) return null;
```

---

## Accessibility Requirements

- Use semantic HTML (`<button>`, `<nav>`, etc.)
- Add `aria-label` to icon buttons
- Ensure keyboard navigation works
- Add `alt` text to all images
- Test with screen readers

---

## Key Principles

1. **Image-first UI** - Large, clear image displays with overlay controls
2. **Iteration-friendly** - Easy to compare versions and regenerate
3. **Selection clarity** - Visual feedback for selected items
4. **Phase awareness** - Always show current workflow phase
5. **Search discoverability** - Make prompt history searchable and browsable
6. **Responsive design** - Grid layouts adapt to screen size
7. **Test-first development** - Write component tests before implementation
