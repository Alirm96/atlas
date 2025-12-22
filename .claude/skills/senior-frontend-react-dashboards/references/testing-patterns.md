# Frontend Testing Patterns Reference

## TDD Workflow

1. Write failing test
2. Implement minimum code to pass
3. Refactor
4. Repeat

```typescript
// 1. Test first
describe('TaskCard', () => {
  it('displays task title', () => {
    render(<TaskCard task={mockTask} />);
    expect(screen.getByText(mockTask.title)).toBeInTheDocument();
  });
});

// 2. Then implement
const TaskCard: React.FC<TaskCardProps> = ({ task }) => (
  <div>{task.title}</div>
);
```

## Component Testing with React Testing Library

### Basic Component Tests

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('EisenhowerMatrix', () => {
  const mockTasks = [
    { id: '1', title: 'Urgent Important', urgency: 0.9, importance: 0.8 },
    { id: '2', title: 'Not Urgent Important', urgency: 0.3, importance: 0.9 },
    { id: '3', title: 'Urgent Not Important', urgency: 0.8, importance: 0.2 },
    { id: '4', title: 'Neither', urgency: 0.2, importance: 0.3 },
  ];

  it('places tasks in correct quadrants based on thresholds', () => {
    render(
      <EisenhowerMatrix 
        tasks={mockTasks} 
        thresholds={{ urgency: 0.5, importance: 0.5 }}
      />
    );
    
    // Q1: Do (urgent & important)
    expect(
      within(screen.getByTestId('quadrant-do'))
        .getByText('Urgent Important')
    ).toBeInTheDocument();
    
    // Q2: Decide (important, not urgent)
    expect(
      within(screen.getByTestId('quadrant-decide'))
        .getByText('Not Urgent Important')
    ).toBeInTheDocument();
  });

  it('calls onTaskSelect when task clicked', async () => {
    const onSelect = jest.fn();
    render(
      <EisenhowerMatrix 
        tasks={mockTasks} 
        thresholds={{ urgency: 0.5, importance: 0.5 }}
        onTaskSelect={onSelect}
      />
    );
    
    await userEvent.click(screen.getByText('Urgent Important'));
    
    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it('updates placement when thresholds change', () => {
    const { rerender } = render(
      <EisenhowerMatrix 
        tasks={mockTasks} 
        thresholds={{ urgency: 0.5, importance: 0.5 }}
      />
    );
    
    // Task with urgency 0.3 is in Q2
    expect(
      within(screen.getByTestId('quadrant-decide'))
        .getByText('Not Urgent Important')
    ).toBeInTheDocument();
    
    // Lower threshold
    rerender(
      <EisenhowerMatrix 
        tasks={mockTasks} 
        thresholds={{ urgency: 0.2, importance: 0.5 }}
      />
    );
    
    // Now same task is in Q1 (urgent because 0.3 > 0.2)
    expect(
      within(screen.getByTestId('quadrant-do'))
        .getByText('Not Urgent Important')
    ).toBeInTheDocument();
  });
});
```

### Async Data Fetching Tests

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  rest.get('/api/dashboard/next_week', (req, res, ctx) => {
    return res(ctx.json({
      eisenhower_buckets: {
        do: [{ id: '1', title: 'Test Task', urgency: 0.9, importance: 0.9 }],
        decide: [],
        delegate: [],
        delete: []
      },
      candidate_tasks: [],
      generated_at: new Date().toISOString()
    }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('NextWeekDashboard', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={new QueryClient({
      defaultOptions: { queries: { retry: false } }
    })}>
      {children}
    </QueryClientProvider>
  );

  it('displays loading state initially', () => {
    render(<NextWeekDashboard />, { wrapper });
    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument();
  });

  it('displays tasks after loading', async () => {
    render(<NextWeekDashboard />, { wrapper });
    
    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    server.use(
      rest.get('/api/dashboard/next_week', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }));
      })
    );
    
    render(<NextWeekDashboard />, { wrapper });
    
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

### Accessibility Testing

```typescript
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

describe('TaskCard accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<TaskCard task={mockTask} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('is keyboard navigable', async () => {
    const onSelect = jest.fn();
    render(<TaskCard task={mockTask} onSelect={onSelect} />);
    
    const card = screen.getByRole('button');
    card.focus();
    
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalled();
  });

  it('has appropriate ARIA labels', () => {
    render(<TaskCard task={mockTask} selected />);
    
    expect(screen.getByRole('button')).toHaveAttribute('aria-selected', 'true');
  });
});
```

## Integration Tests with Cypress

```typescript
// cypress/e2e/dashboard.cy.ts
describe('Dashboard E2E', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/dashboard/next_week', { fixture: 'dashboard.json' }).as('getDashboard');
    cy.visit('/dashboard');
    cy.wait('@getDashboard');
  });

  it('displays Eisenhower matrix with tasks', () => {
    cy.get('[data-testid="quadrant-do"]').should('contain', 'High Priority Task');
    cy.get('[data-testid="quadrant-decide"]').should('contain', 'Plan Meeting');
  });

  it('allows drag-drop task reordering', () => {
    cy.get('[data-testid="task-1"]')
      .drag('[data-testid="quadrant-delegate"]');
    
    cy.get('[data-testid="quadrant-delegate"]')
      .should('contain', 'Task 1');
  });

  it('opens task detail on click', () => {
    cy.get('[data-testid="task-1"]').click();
    
    cy.get('[data-testid="task-detail-panel"]').should('be.visible');
    cy.get('[data-testid="task-detail-panel"]').should('contain', 'Task Details');
  });

  it('updates real-time when events received', () => {
    // Simulate WebSocket message
    cy.window().then((win) => {
      win.dispatchEvent(new CustomEvent('ws-message', {
        detail: {
          type: 'task.schedule.updated',
          payload: { task_id: '1', urgency: 0.95 }
        }
      }));
    });
    
    // Task should move to different quadrant
    cy.get('[data-testid="quadrant-do"]').should('contain', 'Task 1');
  });
});
```

## State Management Tests

```typescript
import { act, renderHook } from '@testing-library/react';
import { useDashboardStore } from './store';

describe('Dashboard Store', () => {
  beforeEach(() => {
    useDashboardStore.setState({
      selectedTaskId: null,
      viewMode: 'week',
      thresholds: { urgency: 0.5, importance: 0.5 }
    });
  });

  it('selects task', () => {
    const { result } = renderHook(() => useDashboardStore());
    
    act(() => {
      result.current.selectTask('task-1');
    });
    
    expect(result.current.selectedTaskId).toBe('task-1');
  });

  it('updates thresholds', () => {
    const { result } = renderHook(() => useDashboardStore());
    
    act(() => {
      result.current.updateThresholds({ urgency: 0.7 });
    });
    
    expect(result.current.thresholds.urgency).toBe(0.7);
    expect(result.current.thresholds.importance).toBe(0.5); // Unchanged
  });
});
```

## Contract Tests for Read-Models

```typescript
import Ajv from 'ajv';

const ajv = new Ajv();

const dashboardNextWeekSchema = {
  type: 'object',
  required: ['user_id', 'eisenhower_buckets', 'generated_at'],
  properties: {
    user_id: { type: 'string', format: 'uuid' },
    eisenhower_buckets: {
      type: 'object',
      required: ['do', 'decide', 'delegate', 'delete'],
      properties: {
        do: { type: 'array', items: { $ref: '#/definitions/taskSummary' } },
        decide: { type: 'array', items: { $ref: '#/definitions/taskSummary' } },
        delegate: { type: 'array', items: { $ref: '#/definitions/taskSummary' } },
        delete: { type: 'array', items: { $ref: '#/definitions/taskSummary' } }
      }
    }
  },
  definitions: {
    taskSummary: {
      type: 'object',
      required: ['task_id', 'title', 'importance', 'urgency'],
      properties: {
        task_id: { type: 'string' },
        title: { type: 'string' },
        importance: { type: 'number', minimum: 0, maximum: 1 },
        urgency: { type: 'number', minimum: 0, maximum: 1 }
      }
    }
  }
};

describe('Dashboard API Contract', () => {
  it('GET /dashboard/next_week matches schema', async () => {
    const response = await fetch('/api/dashboard/next_week');
    const data = await response.json();
    
    const validate = ajv.compile(dashboardNextWeekSchema);
    const valid = validate(data);
    
    expect(valid).toBe(true);
    if (!valid) console.error(validate.errors);
  });
});
```
