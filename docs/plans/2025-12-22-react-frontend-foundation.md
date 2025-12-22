# React Frontend Foundation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build React frontend foundation with API client, component library, and Region/Anchor management UI

**Architecture:** Vite + React 18 + TypeScript + TanStack Query for data fetching. Component-driven design with shared UI primitives. API client layer abstracts backend communication. Testing with Vitest for unit tests.

**Tech Stack:** React 18, TypeScript 5.2, Vite 5, TanStack Query 5, React Router 6, Vitest 1.0

---

## Task 1: Project Structure and Configuration

**Files:**
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/vite-env.d.ts`
- Create: `frontend/index.html`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/vitest.config.ts`

**Step 1: Create Vite TypeScript config**

```typescript
// frontend/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 2: Create Node TypeScript config**

```typescript
// frontend/tsconfig.node.json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

**Step 3: Create Vite config**

```typescript
// frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://backend:3001',
        changeOrigin: true,
      },
    },
  },
});
```

**Step 4: Create Vitest config**

```typescript
// frontend/vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**Step 5: Create HTML entry point**

```html
<!-- frontend/index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Artistic Atlas</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 6: Create Vite environment types**

```typescript
// frontend/src/vite-env.d.ts
/// <reference types="vite/client" />
```

**Step 7: Create main entry point**

```typescript
// frontend/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

**Step 8: Create basic App component**

```typescript
// frontend/src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div>
        <h1>AI Artistic Atlas</h1>
        <p>Frontend initialization successful</p>
      </div>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
```

**Step 9: Verify build**

Run: `cd frontend && npm run build`
Expected: Build completes successfully

**Step 10: Commit**

```bash
git add frontend/
git commit -m "feat: initialize React frontend with Vite and TypeScript config"
```

---

## Task 2: API Client Foundation

**Files:**
- Create: `frontend/src/lib/api/client.ts`
- Create: `frontend/src/lib/api/types.ts`
- Create: `frontend/src/test/setup.ts`
- Test: `frontend/src/lib/api/client.test.ts`

**Step 1: Write failing test for API client**

```typescript
// frontend/src/lib/api/client.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiClient } from './client';

describe('apiClient', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('should make GET request with correct URL', async () => {
    const mockResponse = { data: 'test' };
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await apiClient.get('/test');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/test',
      expect.objectContaining({
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(result).toEqual(mockResponse);
  });

  it('should make POST request with body', async () => {
    const mockBody = { name: 'Test' };
    const mockResponse = { id: '123', ...mockBody };
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await apiClient.post('/test', mockBody);

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/test',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mockBody),
      }),
    );
    expect(result).toEqual(mockResponse);
  });

  it('should throw error on failed request', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    });

    await expect(apiClient.get('/test')).rejects.toThrow('HTTP error: 404 Not Found');
  });
});
```

**Step 2: Create test setup file**

```typescript
// frontend/src/test/setup.ts
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
```

**Step 3: Run test to verify it fails**

Run: `npm test -- client.test.ts`
Expected: FAIL with "Cannot find module './client'"

**Step 4: Create API types**

```typescript
// frontend/src/lib/api/types.ts
export interface Region {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CreateRegionDto {
  name: string;
  description: string;
}

export interface UpdateRegionDto {
  name?: string;
  description?: string;
}

export enum AnchorStatus {
  DRAFT = 'draft',
  ROUGH_SKETCHES = 'rough_sketches',
  FUNNEL_ROUND_1 = 'funnel_round_1',
  FUNNEL_ROUND_2 = 'funnel_round_2',
  FUNNEL_ROUND_3 = 'funnel_round_3',
  FUNNEL_ROUND_4 = 'funnel_round_4',
  VARIANT_MATRIX = 'variant_matrix',
  VARIANT_GENERATION = 'variant_generation',
  PORTFOLIO_SELECTION = 'portfolio_selection',
  COMPLETE = 'complete',
}

export interface Anchor {
  id: string;
  region_id: string;
  name: string;
  status: AnchorStatus;
  lore_identity: string;
  geographic_truth: string;
  scale_relationships: string;
  material_logic: string;
  base_narrative: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAnchorDto {
  region_id: string;
  name: string;
  lore_identity: string;
  geographic_truth: string;
  scale_relationships: string;
  material_logic: string;
  base_narrative?: string;
}

export interface UpdateAnchorDto {
  name?: string;
  lore_identity?: string;
  geographic_truth?: string;
  scale_relationships?: string;
  material_logic?: string;
  base_narrative?: string;
}
```

**Step 5: Implement API client**

```typescript
// frontend/src/lib/api/client.ts
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  method: HttpMethod;
  headers: Record<string, string>;
  body?: string;
}

async function request<T>(endpoint: string, options: RequestOptions): Promise<T> {
  const response = await fetch(`/api${endpoint}`, options);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const apiClient = {
  get: <T>(endpoint: string): Promise<T> => {
    return request<T>(endpoint, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
  },

  post: <T>(endpoint: string, data: unknown): Promise<T> => {
    return request<T>(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  put: <T>(endpoint: string, data: unknown): Promise<T> => {
    return request<T>(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  delete: <T>(endpoint: string): Promise<T> => {
    return request<T>(endpoint, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
```

**Step 6: Run test to verify it passes**

Run: `npm test -- client.test.ts`
Expected: PASS (all tests)

**Step 7: Install missing test dependencies**

Run: `npm install --save-dev @testing-library/react @testing-library/user-event jsdom`

**Step 8: Commit**

```bash
git add frontend/src/lib/ frontend/src/test/
git commit -m "feat: implement API client with fetch wrapper"
```

---

## Task 3: Regions API Integration

**Files:**
- Create: `frontend/src/lib/api/regions.ts`
- Test: `frontend/src/lib/api/regions.test.ts`

**Step 1: Write failing test for regions API**

```typescript
// frontend/src/lib/api/regions.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { regionsApi } from './regions';
import type { Region, CreateRegionDto } from './types';

describe('regionsApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('should fetch all regions', async () => {
    const mockRegions: Region[] = [
      {
        id: '123',
        name: 'Test Region',
        description: 'A test region',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRegions,
    });

    const result = await regionsApi.getAll();

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockRegions);
  });

  it('should fetch region by id', async () => {
    const mockRegion: Region = {
      id: '123',
      name: 'Test Region',
      description: 'A test region',
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRegion,
    });

    const result = await regionsApi.getById('123');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions/123',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockRegion);
  });

  it('should create new region', async () => {
    const createDto: CreateRegionDto = {
      name: 'New Region',
      description: 'Description',
    };

    const mockResponse: Region = {
      id: '456',
      ...createDto,
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await regionsApi.create(createDto);

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(createDto),
      }),
    );
    expect(result).toEqual(mockResponse);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- regions.test.ts`
Expected: FAIL with "Cannot find module './regions'"

**Step 3: Implement regions API**

```typescript
// frontend/src/lib/api/regions.ts
import { apiClient } from './client';
import type { Region, CreateRegionDto, UpdateRegionDto } from './types';

export const regionsApi = {
  getAll: (): Promise<Region[]> => {
    return apiClient.get<Region[]>('/regions');
  },

  getById: (id: string): Promise<Region> => {
    return apiClient.get<Region>(`/regions/${id}`);
  },

  create: (data: CreateRegionDto): Promise<Region> => {
    return apiClient.post<Region>('/regions', data);
  },

  update: (id: string, data: UpdateRegionDto): Promise<Region> => {
    return apiClient.put<Region>(`/regions/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return apiClient.delete<void>(`/regions/${id}`);
  },
};
```

**Step 4: Run test to verify it passes**

Run: `npm test -- regions.test.ts`
Expected: PASS (all tests)

**Step 5: Commit**

```bash
git add frontend/src/lib/api/regions.ts frontend/src/lib/api/regions.test.ts
git commit -m "feat: implement regions API client"
```

---

## Task 4: Anchors API Integration

**Files:**
- Create: `frontend/src/lib/api/anchors.ts`
- Test: `frontend/src/lib/api/anchors.test.ts`

**Step 1: Write failing test for anchors API**

```typescript
// frontend/src/lib/api/anchors.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { anchorsApi } from './anchors';
import type { Anchor, CreateAnchorDto } from './types';
import { AnchorStatus } from './types';

describe('anchorsApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('should fetch anchors by region', async () => {
    const mockAnchors: Anchor[] = [
      {
        id: '123',
        region_id: 'region-1',
        name: 'Test Anchor',
        status: AnchorStatus.DRAFT,
        lore_identity: 'Ancient fortress',
        geographic_truth: 'Mountain peak',
        scale_relationships: 'Towering',
        material_logic: 'Stone and iron',
        base_narrative: 'A fortress...',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockAnchors,
    });

    const result = await anchorsApi.getByRegion('region-1');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions/region-1/anchors',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockAnchors);
  });

  it('should create new anchor', async () => {
    const createDto: CreateAnchorDto = {
      region_id: 'region-1',
      name: 'New Anchor',
      lore_identity: 'Ancient',
      geographic_truth: 'Mountain',
      scale_relationships: 'Large',
      material_logic: 'Stone',
    };

    const mockResponse: Anchor = {
      id: '456',
      ...createDto,
      status: AnchorStatus.DRAFT,
      base_narrative: '',
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await anchorsApi.create(createDto);

    expect(result).toEqual(mockResponse);
  });

  it('should transition anchor state', async () => {
    const mockAnchor: Anchor = {
      id: '123',
      region_id: 'region-1',
      name: 'Test',
      status: AnchorStatus.ROUGH_SKETCHES,
      lore_identity: '',
      geographic_truth: '',
      scale_relationships: '',
      material_logic: '',
      base_narrative: '',
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockAnchor,
    });

    const result = await anchorsApi.transition('123', AnchorStatus.ROUGH_SKETCHES);

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/anchors/123/transition',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ status: AnchorStatus.ROUGH_SKETCHES }),
      }),
    );
    expect(result.status).toBe(AnchorStatus.ROUGH_SKETCHES);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- anchors.test.ts`
Expected: FAIL with "Cannot find module './anchors'"

**Step 3: Implement anchors API**

```typescript
// frontend/src/lib/api/anchors.ts
import { apiClient } from './client';
import type { Anchor, CreateAnchorDto, UpdateAnchorDto, AnchorStatus } from './types';

export const anchorsApi = {
  getByRegion: (regionId: string): Promise<Anchor[]> => {
    return apiClient.get<Anchor[]>(`/regions/${regionId}/anchors`);
  },

  getById: (id: string): Promise<Anchor> => {
    return apiClient.get<Anchor>(`/anchors/${id}`);
  },

  create: (data: CreateAnchorDto): Promise<Anchor> => {
    return apiClient.post<Anchor>('/anchors', data);
  },

  update: (id: string, data: UpdateAnchorDto): Promise<Anchor> => {
    return apiClient.put<Anchor>(`/anchors/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return apiClient.delete<void>(`/anchors/${id}`);
  },

  transition: (id: string, status: AnchorStatus): Promise<Anchor> => {
    return apiClient.post<Anchor>(`/anchors/${id}/transition`, { status });
  },
};
```

**Step 4: Run test to verify it passes**

Run: `npm test -- anchors.test.ts`
Expected: PASS (all tests)

**Step 5: Commit**

```bash
git add frontend/src/lib/api/anchors.ts frontend/src/lib/api/anchors.test.ts
git commit -m "feat: implement anchors API client with state transitions"
```

---

## Task 5: React Query Hooks for Regions

**Files:**
- Create: `frontend/src/hooks/useRegions.ts`
- Test: `frontend/src/hooks/useRegions.test.tsx`

**Step 1: Write failing test for useRegions hook**

```typescript
// frontend/src/hooks/useRegions.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRegions, useRegion, useCreateRegion } from './useRegions';
import * as regionsApi from '@/lib/api/regions';
import type { Region } from '@/lib/api/types';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useRegions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch all regions', async () => {
    const mockRegions: Region[] = [
      {
        id: '1',
        name: 'Test Region',
        description: 'Desc',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    vi.spyOn(regionsApi.regionsApi, 'getAll').mockResolvedValue(mockRegions);

    const { result } = renderHook(() => useRegions(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockRegions);
  });

  it('should create new region', async () => {
    const newRegion = { name: 'New', description: 'Desc' };
    const mockResponse: Region = {
      id: '2',
      ...newRegion,
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    vi.spyOn(regionsApi.regionsApi, 'create').mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useCreateRegion(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.mutate).toBeDefined());

    result.current.mutate(newRegion);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockResponse);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- useRegions.test.tsx`
Expected: FAIL with "Cannot find module './useRegions'"

**Step 3: Implement useRegions hook**

```typescript
// frontend/src/hooks/useRegions.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { regionsApi } from '@/lib/api/regions';
import type { CreateRegionDto, UpdateRegionDto } from '@/lib/api/types';

const REGIONS_KEY = ['regions'] as const;

export function useRegions() {
  return useQuery({
    queryKey: REGIONS_KEY,
    queryFn: () => regionsApi.getAll(),
  });
}

export function useRegion(id: string) {
  return useQuery({
    queryKey: [...REGIONS_KEY, id],
    queryFn: () => regionsApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRegionDto) => regionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}

export function useUpdateRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRegionDto }) =>
      regionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}

export function useDeleteRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => regionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- useRegions.test.tsx`
Expected: PASS (all tests)

**Step 5: Commit**

```bash
git add frontend/src/hooks/useRegions.ts frontend/src/hooks/useRegions.test.tsx
git commit -m "feat: implement React Query hooks for regions"
```

---

## Task 6: React Query Hooks for Anchors

**Files:**
- Create: `frontend/src/hooks/useAnchors.ts`
- Test: `frontend/src/hooks/useAnchors.test.tsx`

**Step 1: Write failing test for useAnchors hook**

```typescript
// frontend/src/hooks/useAnchors.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAnchors, useAnchor, useTransitionAnchor } from './useAnchors';
import * as anchorsApi from '@/lib/api/anchors';
import { AnchorStatus, type Anchor } from '@/lib/api/types';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useAnchors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch anchors by region', async () => {
    const mockAnchors: Anchor[] = [
      {
        id: '1',
        region_id: 'region-1',
        name: 'Anchor 1',
        status: AnchorStatus.DRAFT,
        lore_identity: '',
        geographic_truth: '',
        scale_relationships: '',
        material_logic: '',
        base_narrative: '',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    vi.spyOn(anchorsApi.anchorsApi, 'getByRegion').mockResolvedValue(mockAnchors);

    const { result } = renderHook(() => useAnchors('region-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockAnchors);
  });

  it('should transition anchor status', async () => {
    const mockAnchor: Anchor = {
      id: '1',
      region_id: 'region-1',
      name: 'Anchor',
      status: AnchorStatus.ROUGH_SKETCHES,
      lore_identity: '',
      geographic_truth: '',
      scale_relationships: '',
      material_logic: '',
      base_narrative: '',
      created_at: '2025-01-01',
      updated_at: '2025-01-01',
    };

    vi.spyOn(anchorsApi.anchorsApi, 'transition').mockResolvedValue(mockAnchor);

    const { result } = renderHook(() => useTransitionAnchor(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      id: '1',
      status: AnchorStatus.ROUGH_SKETCHES,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.status).toBe(AnchorStatus.ROUGH_SKETCHES);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- useAnchors.test.tsx`
Expected: FAIL with "Cannot find module './useAnchors'"

**Step 3: Implement useAnchors hook**

```typescript
// frontend/src/hooks/useAnchors.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { anchorsApi } from '@/lib/api/anchors';
import type {
  CreateAnchorDto,
  UpdateAnchorDto,
  AnchorStatus,
} from '@/lib/api/types';

const ANCHORS_KEY = ['anchors'] as const;

export function useAnchors(regionId: string) {
  return useQuery({
    queryKey: [...ANCHORS_KEY, 'region', regionId],
    queryFn: () => anchorsApi.getByRegion(regionId),
    enabled: !!regionId,
  });
}

export function useAnchor(id: string) {
  return useQuery({
    queryKey: [...ANCHORS_KEY, id],
    queryFn: () => anchorsApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAnchorDto) => anchorsApi.create(data),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.region_id],
      });
    },
  });
}

export function useUpdateAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAnchorDto }) =>
      anchorsApi.update(id, data),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({ queryKey: [...ANCHORS_KEY, anchor.id] });
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.region_id],
      });
    },
  });
}

export function useDeleteAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => anchorsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ANCHORS_KEY });
    },
  });
}

export function useTransitionAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AnchorStatus }) =>
      anchorsApi.transition(id, status),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({ queryKey: [...ANCHORS_KEY, anchor.id] });
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.region_id],
      });
    },
  });
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- useAnchors.test.tsx`
Expected: PASS (all tests)

**Step 5: Commit**

```bash
git add frontend/src/hooks/useAnchors.ts frontend/src/hooks/useAnchors.test.tsx
git commit -m "feat: implement React Query hooks for anchors with state transitions"
```

---

## Task 7: Basic UI Components

**Files:**
- Create: `frontend/src/components/ui/Button.tsx`
- Create: `frontend/src/components/ui/Card.tsx`
- Create: `frontend/src/components/ui/Input.tsx`
- Test: `frontend/src/components/ui/Button.test.tsx`

**Step 1: Write failing test for Button component**

```typescript
// frontend/src/components/ui/Button.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('should render with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click</Button>);

    await user.click(screen.getByText('Click'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);

    const button = screen.getByText('Disabled');
    expect(button).toBeDisabled();
  });

  it('should apply variant classes', () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(screen.getByText('Primary')).toHaveClass('btn-primary');

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByText('Secondary')).toHaveClass('btn-secondary');
  });
});
```

**Step 2: Update test setup to include DOM matchers**

```typescript
// frontend/src/test/setup.ts
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend Vitest's expect with DOM matchers
expect.extend(matchers);

// Cleanup after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
```

**Step 3: Install testing library dependencies**

Run: `npm install --save-dev @testing-library/jest-dom`

**Step 4: Run test to verify it fails**

Run: `npm test -- Button.test.tsx`
Expected: FAIL with "Cannot find module './Button'"

**Step 5: Implement Button component**

```typescript
// frontend/src/components/ui/Button.tsx
import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const baseStyles = 'rounded font-medium transition-colors focus:outline-none focus:ring-2';
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const classes = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} btn-${variant} ${className}`;

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
```

**Step 6: Implement Card component**

```typescript
// frontend/src/components/ui/Card.tsx
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      {children}
    </div>
  );
}
```

**Step 7: Implement Input component**

```typescript
// frontend/src/components/ui/Input.tsx
import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="mb-4">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error ? 'border-red-500' : 'border-gray-300'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
```

**Step 8: Run test to verify it passes**

Run: `npm test -- Button.test.tsx`
Expected: PASS (all tests)

**Step 9: Commit**

```bash
git add frontend/src/components/ui/
git commit -m "feat: implement basic UI components (Button, Card, Input)"
```

---

## Task 8: Region List Component

**Files:**
- Create: `frontend/src/components/regions/RegionList.tsx`
- Test: `frontend/src/components/regions/RegionList.test.tsx`

**Step 1: Write failing test for RegionList**

```typescript
// frontend/src/components/regions/RegionList.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RegionList } from './RegionList';
import * as useRegionsHook from '@/hooks/useRegions';
import type { Region } from '@/lib/api/types';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('RegionList', () => {
  it('should show loading state', () => {
    vi.spyOn(useRegionsHook, 'useRegions').mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
    } as any);

    render(<RegionList onSelectRegion={vi.fn()} />, { wrapper: createWrapper() });

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should show error state', () => {
    vi.spyOn(useRegionsHook, 'useRegions').mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Failed to fetch'),
    } as any);

    render(<RegionList onSelectRegion={vi.fn()} />, { wrapper: createWrapper() });

    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });

  it('should render list of regions', () => {
    const mockRegions: Region[] = [
      {
        id: '1',
        name: 'Northern Wastes',
        description: 'Cold region',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
      {
        id: '2',
        name: 'Southern Isles',
        description: 'Tropical region',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    vi.spyOn(useRegionsHook, 'useRegions').mockReturnValue({
      data: mockRegions,
      isLoading: false,
      isError: false,
      error: null,
      isSuccess: true,
    } as any);

    render(<RegionList onSelectRegion={vi.fn()} />, { wrapper: createWrapper() });

    expect(screen.getByText('Northern Wastes')).toBeInTheDocument();
    expect(screen.getByText('Southern Isles')).toBeInTheDocument();
    expect(screen.getByText('Cold region')).toBeInTheDocument();
  });

  it('should call onSelectRegion when region is clicked', async () => {
    const mockRegions: Region[] = [
      {
        id: '1',
        name: 'Test Region',
        description: 'Desc',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    vi.spyOn(useRegionsHook, 'useRegions').mockReturnValue({
      data: mockRegions,
      isLoading: false,
      isError: false,
      error: null,
      isSuccess: true,
    } as any);

    const handleSelect = vi.fn();
    const user = await import('@testing-library/user-event').then((m) => m.default.setup());

    render(<RegionList onSelectRegion={handleSelect} />, { wrapper: createWrapper() });

    await user.click(screen.getByText('Test Region'));

    expect(handleSelect).toHaveBeenCalledWith('1');
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- RegionList.test.tsx`
Expected: FAIL with "Cannot find module './RegionList'"

**Step 3: Implement RegionList component**

```typescript
// frontend/src/components/regions/RegionList.tsx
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
```

**Step 4: Fix Card component to accept onClick**

```typescript
// frontend/src/components/ui/Card.tsx
import { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}
```

**Step 5: Run test to verify it passes**

Run: `npm test -- RegionList.test.tsx`
Expected: PASS (all tests)

**Step 6: Commit**

```bash
git add frontend/src/components/regions/ frontend/src/components/ui/Card.tsx
git commit -m "feat: implement RegionList component with loading/error states"
```

---

## Task 9: Create Region Form

**Files:**
- Create: `frontend/src/components/regions/CreateRegionForm.tsx`
- Test: `frontend/src/components/regions/CreateRegionForm.test.tsx`

**Step 1: Write failing test for CreateRegionForm**

```typescript
// frontend/src/components/regions/CreateRegionForm.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreateRegionForm } from './CreateRegionForm';
import * as useRegionsHook from '@/hooks/useRegions';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('CreateRegionForm', () => {
  it('should render form fields', () => {
    render(<CreateRegionForm onSuccess={vi.fn()} />, { wrapper: createWrapper() });

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create/i })).toBeInTheDocument();
  });

  it('should submit form with valid data', async () => {
    const mockMutate = vi.fn();
    vi.spyOn(useRegionsHook, 'useCreateRegion').mockReturnValue({
      mutate: mockMutate,
      isLoading: false,
      isError: false,
      isSuccess: false,
    } as any);

    const user = userEvent.setup();

    render(<CreateRegionForm onSuccess={vi.fn()} />, { wrapper: createWrapper() });

    await user.type(screen.getByLabelText(/name/i), 'New Region');
    await user.type(screen.getByLabelText(/description/i), 'A test region');
    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith({
        name: 'New Region',
        description: 'A test region',
      });
    });
  });

  it('should show validation errors for empty fields', async () => {
    const user = userEvent.setup();

    render(<CreateRegionForm onSuccess={vi.fn()} />, { wrapper: createWrapper() });

    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- CreateRegionForm.test.tsx`
Expected: FAIL with "Cannot find module './CreateRegionForm'"

**Step 3: Implement CreateRegionForm component**

```typescript
// frontend/src/components/regions/CreateRegionForm.tsx
import { useState } from 'react';
import { useCreateRegion } from '@/hooks/useRegions';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface CreateRegionFormProps {
  onSuccess?: () => void;
}

export function CreateRegionForm({ onSuccess }: CreateRegionFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  const createRegion = useCreateRegion();

  const validateForm = (): boolean => {
    const newErrors: { name?: string; description?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    createRegion.mutate(
      { name, description },
      {
        onSuccess: () => {
          setName('');
          setDescription('');
          setErrors({});
          onSuccess?.();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        placeholder="Enter region name"
      />

      <Input
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
        placeholder="Enter region description"
      />

      <Button
        type="submit"
        disabled={createRegion.isPending}
        className="w-full"
      >
        {createRegion.isPending ? 'Creating...' : 'Create Region'}
      </Button>

      {createRegion.isError && (
        <p className="text-red-600 text-sm">
          Error: {createRegion.error?.message}
        </p>
      )}
    </form>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `npm test -- CreateRegionForm.test.tsx`
Expected: PASS (all tests)

**Step 5: Commit**

```bash
git add frontend/src/components/regions/CreateRegionForm.tsx frontend/src/components/regions/CreateRegionForm.test.tsx
git commit -m "feat: implement CreateRegionForm with validation"
```

---

## Task 10: Anchor List Component

**Files:**
- Create: `frontend/src/components/anchors/AnchorList.tsx`
- Create: `frontend/src/components/anchors/AnchorStatusBadge.tsx`
- Test: `frontend/src/components/anchors/AnchorList.test.tsx`

**Step 1: Write failing test for AnchorList**

```typescript
// frontend/src/components/anchors/AnchorList.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnchorList } from './AnchorList';
import * as useAnchorsHook from '@/hooks/useAnchors';
import { AnchorStatus, type Anchor } from '@/lib/api/types';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('AnchorList', () => {
  it('should render list of anchors', () => {
    const mockAnchors: Anchor[] = [
      {
        id: '1',
        region_id: 'region-1',
        name: 'Ancient Fortress',
        status: AnchorStatus.DRAFT,
        lore_identity: 'Military stronghold',
        geographic_truth: 'Mountain peak',
        scale_relationships: 'Massive',
        material_logic: 'Stone',
        base_narrative: 'A fortress...',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
      {
        id: '2',
        region_id: 'region-1',
        name: 'Market Square',
        status: AnchorStatus.ROUGH_SKETCHES,
        lore_identity: 'Trade hub',
        geographic_truth: 'Valley center',
        scale_relationships: 'Medium',
        material_logic: 'Wood',
        base_narrative: 'A market...',
        created_at: '2025-01-01',
        updated_at: '2025-01-01',
      },
    ];

    vi.spyOn(useAnchorsHook, 'useAnchors').mockReturnValue({
      data: mockAnchors,
      isLoading: false,
      isError: false,
      error: null,
      isSuccess: true,
    } as any);

    render(<AnchorList regionId="region-1" onSelectAnchor={vi.fn()} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText('Ancient Fortress')).toBeInTheDocument();
    expect(screen.getByText('Market Square')).toBeInTheDocument();
  });

  it('should show empty state when no anchors', () => {
    vi.spyOn(useAnchorsHook, 'useAnchors').mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
      isSuccess: true,
    } as any);

    render(<AnchorList regionId="region-1" onSelectAnchor={vi.fn()} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText(/no anchors found/i)).toBeInTheDocument();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- AnchorList.test.tsx`
Expected: FAIL with "Cannot find module './AnchorList'"

**Step 3: Implement AnchorStatusBadge component**

```typescript
// frontend/src/components/anchors/AnchorStatusBadge.tsx
import { AnchorStatus } from '@/lib/api/types';

interface AnchorStatusBadgeProps {
  status: AnchorStatus;
}

const statusConfig: Record<
  AnchorStatus,
  { label: string; color: string }
> = {
  [AnchorStatus.DRAFT]: { label: 'Draft', color: 'bg-gray-200 text-gray-800' },
  [AnchorStatus.ROUGH_SKETCHES]: {
    label: 'Rough Sketches',
    color: 'bg-blue-200 text-blue-800',
  },
  [AnchorStatus.FUNNEL_ROUND_1]: {
    label: 'Funnel R1',
    color: 'bg-purple-200 text-purple-800',
  },
  [AnchorStatus.FUNNEL_ROUND_2]: {
    label: 'Funnel R2',
    color: 'bg-purple-300 text-purple-900',
  },
  [AnchorStatus.FUNNEL_ROUND_3]: {
    label: 'Funnel R3',
    color: 'bg-purple-400 text-purple-900',
  },
  [AnchorStatus.FUNNEL_ROUND_4]: {
    label: 'Funnel R4',
    color: 'bg-purple-500 text-white',
  },
  [AnchorStatus.VARIANT_MATRIX]: {
    label: 'Variant Matrix',
    color: 'bg-indigo-200 text-indigo-800',
  },
  [AnchorStatus.VARIANT_GENERATION]: {
    label: 'Generating',
    color: 'bg-green-200 text-green-800',
  },
  [AnchorStatus.PORTFOLIO_SELECTION]: {
    label: 'Portfolio',
    color: 'bg-yellow-200 text-yellow-800',
  },
  [AnchorStatus.COMPLETE]: {
    label: 'Complete',
    color: 'bg-green-500 text-white',
  },
};

export function AnchorStatusBadge({ status }: AnchorStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-block px-2 py-1 text-xs font-semibold rounded ${config.color}`}
    >
      {config.label}
    </span>
  );
}
```

**Step 4: Implement AnchorList component**

```typescript
// frontend/src/components/anchors/AnchorList.tsx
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
          <p className="text-sm text-gray-600 mb-2">{anchor.lore_identity}</p>
          <p className="text-xs text-gray-500">{anchor.geographic_truth}</p>
        </Card>
      ))}
    </div>
  );
}
```

**Step 5: Run test to verify it passes**

Run: `npm test -- AnchorList.test.tsx`
Expected: PASS (all tests)

**Step 6: Commit**

```bash
git add frontend/src/components/anchors/
git commit -m "feat: implement AnchorList component with status badges"
```

---

## Task 11: Integration and Final Verification

**Files:**
- Modify: `frontend/src/App.tsx`
- Create: `frontend/src/styles/index.css` (optional Tailwind setup)

**Step 1: Update App.tsx to use RegionList**

```typescript
// frontend/src/App.tsx
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RegionList } from './components/regions/RegionList';
import { AnchorList } from './components/anchors/AnchorList';
import { CreateRegionForm } from './components/regions/CreateRegionForm';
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
          {!selectedRegionId ? (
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
          ) : (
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
                onSelectAnchor={(id) => console.log('Selected anchor:', id)}
              />
            </div>
          )}
        </main>
      </div>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
```

**Step 2: Run all tests**

Run: `npm test`
Expected: All tests PASS

**Step 3: Run build**

Run: `npm run build`
Expected: Build completes successfully

**Step 4: Commit**

```bash
git add frontend/src/App.tsx
git commit -m "feat: integrate RegionList and AnchorList into main App"
```

---

## Execution Complete

Plan saved to `docs/plans/2025-12-22-react-frontend-foundation.md`.

All tasks implement:
- ✅ TDD approach (test-first for business logic)
- ✅ Exact file paths
- ✅ Complete code examples
- ✅ Verification steps
- ✅ Frequent commits
- ✅ DRY and YAGNI principles
