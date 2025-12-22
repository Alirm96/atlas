# Visualization Patterns Reference

## Gantt Chart with D3.js

### Basic Structure

```typescript
import * as d3 from 'd3';
import { useRef, useEffect } from 'react';

interface GanttTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  progress: number;
  critical: boolean;
  dependencies: string[];
}

const GanttChart: React.FC<{ tasks: GanttTask[]; width?: number }> = ({ 
  tasks, 
  width = 800 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const rowHeight = 40;
  const height = tasks.length * rowHeight + 60; // +60 for axis

  useEffect(() => {
    if (!svgRef.current || !tasks.length) return;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render
    
    // Margins
    const margin = { top: 40, right: 20, bottom: 20, left: 150 };
    const chartWidth = width - margin.left - margin.right;
    
    // Create chart group
    const chart = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);
    
    // Time scale
    const timeExtent = d3.extent(tasks.flatMap(t => [t.start, t.end])) as [Date, Date];
    const xScale = d3.scaleTime()
      .domain(timeExtent)
      .range([0, chartWidth]);
    
    // Y scale
    const yScale = d3.scaleBand()
      .domain(tasks.map(t => t.id))
      .range([0, tasks.length * rowHeight])
      .padding(0.2);
    
    // Draw task bars
    chart.selectAll('.task-bar')
      .data(tasks)
      .join('rect')
      .attr('class', 'task-bar')
      .attr('x', d => xScale(d.start))
      .attr('y', d => yScale(d.id)!)
      .attr('width', d => xScale(d.end) - xScale(d.start))
      .attr('height', yScale.bandwidth())
      .attr('fill', d => d.critical ? '#ef4444' : '#3b82f6')
      .attr('rx', 4);
    
    // Draw progress overlay
    chart.selectAll('.progress-bar')
      .data(tasks)
      .join('rect')
      .attr('class', 'progress-bar')
      .attr('x', d => xScale(d.start))
      .attr('y', d => yScale(d.id)!)
      .attr('width', d => (xScale(d.end) - xScale(d.start)) * d.progress)
      .attr('height', yScale.bandwidth())
      .attr('fill', d => d.critical ? '#b91c1c' : '#1d4ed8')
      .attr('rx', 4);
    
    // Draw dependency lines
    tasks.forEach(task => {
      task.dependencies.forEach(depId => {
        const dep = tasks.find(t => t.id === depId);
        if (!dep) return;
        
        chart.append('path')
          .attr('class', 'dependency-line')
          .attr('d', `
            M ${xScale(dep.end)} ${yScale(dep.id)! + yScale.bandwidth() / 2}
            L ${xScale(task.start)} ${yScale(task.id)! + yScale.bandwidth() / 2}
          `)
          .attr('stroke', '#9ca3af')
          .attr('stroke-width', 1)
          .attr('fill', 'none')
          .attr('marker-end', 'url(#arrow)');
      });
    });
    
    // X Axis
    const xAxis = d3.axisTop(xScale)
      .ticks(d3.timeWeek.every(1))
      .tickFormat(d3.timeFormat('%b %d') as any);
    
    chart.append('g')
      .attr('class', 'x-axis')
      .call(xAxis);
    
    // Y Axis (task labels)
    chart.selectAll('.task-label')
      .data(tasks)
      .join('text')
      .attr('class', 'task-label')
      .attr('x', -10)
      .attr('y', d => yScale(d.id)! + yScale.bandwidth() / 2)
      .attr('text-anchor', 'end')
      .attr('alignment-baseline', 'middle')
      .attr('font-size', '12px')
      .text(d => d.title.length > 20 ? d.title.slice(0, 20) + '...' : d.title);
      
  }, [tasks, width]);

  return (
    <svg 
      ref={svgRef} 
      width={width} 
      height={height}
      role="img"
      aria-label="Project timeline Gantt chart"
    >
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#9ca3af" />
        </marker>
      </defs>
    </svg>
  );
};
```

## Alignment Tree with React Flow

```typescript
import ReactFlow, { 
  Node, 
  Edge, 
  Background, 
  Controls,
  MiniMap 
} from 'reactflow';
import 'reactflow/dist/style.css';

interface AlignmentHierarchy {
  project: { id: string; title: string; importance: number };
  jobs: Array<{ id: string; title: string; weight: number }>;
  goals: Array<{ id: string; title: string; jobId: string; weight: number }>;
  domains: Array<{ id: string; name: string; goalId: string; weight: number }>;
  values: Array<{ id: string; name: string; domainId: string; weight: number }>;
}

const AlignmentTree: React.FC<{ data: AlignmentHierarchy }> = ({ data }) => {
  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    let y = 0;
    
    // Project node (root)
    nodes.push({
      id: data.project.id,
      type: 'project',
      position: { x: 400, y: y },
      data: { label: data.project.title, importance: data.project.importance }
    });
    y += 120;
    
    // Job nodes
    data.jobs.forEach((job, i) => {
      nodes.push({
        id: job.id,
        type: 'job',
        position: { x: 200 + i * 200, y },
        data: { label: job.title, weight: job.weight }
      });
      edges.push({
        id: `${data.project.id}-${job.id}`,
        source: data.project.id,
        target: job.id,
        label: `${(job.weight * 100).toFixed(0)}%`
      });
    });
    y += 120;
    
    // Continue for goals, domains, values...
    // Similar pattern with positioning
    
    return { nodes, edges };
  }, [data]);

  return (
    <div style={{ height: 600 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={customNodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};

// Custom node types
const customNodeTypes = {
  project: ProjectNode,
  job: JobNode,
  goal: GoalNode,
  domain: DomainNode,
  value: ValueNode
};

const ProjectNode: React.FC<{ data: { label: string; importance: number } }> = ({ data }) => (
  <div className="px-4 py-2 rounded-lg bg-blue-600 text-white shadow-lg">
    <div className="font-bold">{data.label}</div>
    <div className="text-xs opacity-80">Importance: {(data.importance * 100).toFixed(0)}%</div>
  </div>
);
```

## Recharts for Reports

```typescript
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar 
} from 'recharts';

interface TimeAllocationData {
  week: string;
  career: number;
  health: number;
  learning: number;
  family: number;
}

const DomainTimeAllocationChart: React.FC<{ data: TimeAllocationData[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={400}>
    <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="week" />
      <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
      <Tooltip />
      <Legend />
      <Bar dataKey="career" stackId="a" fill="#3b82f6" name="Career" />
      <Bar dataKey="health" stackId="a" fill="#10b981" name="Health" />
      <Bar dataKey="learning" stackId="a" fill="#f59e0b" name="Learning" />
      <Bar dataKey="family" stackId="a" fill="#ec4899" name="Family" />
    </BarChart>
  </ResponsiveContainer>
);

interface EstimationAccuracyData {
  month: string;
  actual: number;
  estimated: number;
  ratio: number;
}

const EstimationAccuracyChart: React.FC<{ data: EstimationAccuracyData[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" />
      <YAxis domain={[0, 2]} />
      <Tooltip />
      <Legend />
      <Line 
        type="monotone" 
        dataKey="ratio" 
        stroke="#8884d8" 
        name="Actual/Estimated Ratio"
        dot={{ r: 4 }}
      />
      <Line 
        type="monotone" 
        dataKey={() => 1} 
        stroke="#82ca9d" 
        strokeDasharray="5 5"
        name="Perfect Accuracy"
      />
    </LineChart>
  </ResponsiveContainer>
);
```

## TDD Tests for Visualizations

```typescript
describe('GanttChart', () => {
  it('renders task bars for all tasks', () => {
    const tasks = [
      { id: '1', title: 'Task 1', start: new Date('2024-01-01'), end: new Date('2024-01-05'), progress: 0.5, critical: false, dependencies: [] },
      { id: '2', title: 'Task 2', start: new Date('2024-01-03'), end: new Date('2024-01-08'), progress: 0.2, critical: true, dependencies: ['1'] }
    ];
    
    render(<GanttChart tasks={tasks} />);
    
    const bars = document.querySelectorAll('.task-bar');
    expect(bars).toHaveLength(2);
  });

  it('renders dependency lines between tasks', () => {
    const tasks = [
      { id: '1', title: 'Task 1', start: new Date('2024-01-01'), end: new Date('2024-01-05'), progress: 1, critical: false, dependencies: [] },
      { id: '2', title: 'Task 2', start: new Date('2024-01-05'), end: new Date('2024-01-10'), progress: 0, critical: false, dependencies: ['1'] }
    ];
    
    render(<GanttChart tasks={tasks} />);
    
    const depLines = document.querySelectorAll('.dependency-line');
    expect(depLines).toHaveLength(1);
  });

  it('highlights critical path tasks in red', () => {
    const tasks = [
      { id: '1', title: 'Critical', start: new Date('2024-01-01'), end: new Date('2024-01-05'), progress: 0, critical: true, dependencies: [] }
    ];
    
    render(<GanttChart tasks={tasks} />);
    
    const bar = document.querySelector('.task-bar');
    expect(bar).toHaveAttribute('fill', '#ef4444');
  });
});
```
