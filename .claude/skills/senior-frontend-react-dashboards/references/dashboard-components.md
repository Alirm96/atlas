# Dashboard Components Reference

## Read-Model DTOs

### Dashboard Next Week

```typescript
interface DashboardNextWeek {
  user_id: string;
  week_start: string; // ISO date
  eisenhower_buckets: {
    do: TaskSummary[];
    decide: TaskSummary[];
    delegate: TaskSummary[];
    delete: TaskSummary[];
  };
  candidate_tasks: TaskSummary[];
  milestones: MilestoneSummary[];
  generated_at: string;
}
```

### Dashboard Today

```typescript
interface DashboardToday {
  user_id: string;
  date: string;
  scheduled_tasks: TaskWithTracking[];
  habits: HabitChecklistItem[];
  milestones: MilestoneSummary[];
  time_tracked_minutes: number;
  resources_used: ResourceSummary[];
}

interface TaskWithTracking {
  task_id: string;
  title: string;
  project_title: string;
  importance: number;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  time_entries: TimeEntry[];
  total_time_minutes: number;
}
```

### Task Detail

```typescript
interface TaskDetail {
  task_id: string;
  project_id: string;
  title: string;
  description: string;
  task_type: string;
  status: string;
  
  // Alignment (from AlignmentService)
  alignment_vector: Record<string, number>;
  importance: number;
  taxonomy_version_id: string;
  
  // Schedule (from SchedulerService)
  pert: { best_min: number; likely_min: number; worst_min: number };
  expected_duration_days: number;
  earliest_start: string;
  latest_start: string;
  slack_days: number;
  critical: boolean;
  dependencies: string[];
  
  // Resources
  time_logged_minutes: number;
  resources_used: ResourceUsage[];
  
  // Evaluation
  evaluation?: TaskEvaluation;
}
```

## Component Specifications

### TaskCard

```typescript
interface TaskCardProps {
  task: TaskSummary;
  variant?: 'compact' | 'detailed';
  selected?: boolean;
  onSelect?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task, variant = 'compact', selected, onSelect
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-selected={selected}
      className={cn(
        'p-3 rounded-lg border cursor-pointer',
        selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200',
        task.critical && 'border-l-4 border-l-red-500'
      )}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect?.()}
    >
      <h4 className="font-medium">{task.title}</h4>
      <p className="text-sm text-gray-500">{task.project_title}</p>
      <ImportanceIndicator value={task.importance} />
    </div>
  );
};
```

### HabitStreakDisplay

```typescript
const HabitStreakDisplay: React.FC<{ habit: HabitWithHistory; days?: number }> = ({ 
  habit, 
  days = 30 
}) => {
  const streakData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: days }, (_, i) => {
      const date = subDays(today, days - 1 - i);
      const completed = habit.history.some(h => 
        isSameDay(new Date(h.timestamp), date) && h.completed
      );
      return { date, completed };
    });
  }, [habit.history, days]);

  return (
    <div className="flex gap-1" role="img" aria-label={`${habit.current_streak} day streak`}>
      {streakData.map(({ date, completed }) => (
        <div
          key={date.toISOString()}
          className={cn('w-3 h-3 rounded-sm', completed ? 'bg-green-500' : 'bg-gray-200')}
          title={format(date, 'MMM d')}
        />
      ))}
    </div>
  );
};
```

## Accessibility Requirements

- All interactive elements have visible focus states
- ARIA labels on data visualizations
- Keyboard navigation for task interactions
- Screen reader announcements for updates
- Color contrast meets WCAG 2.1 AA
- Reduced motion support for animations
