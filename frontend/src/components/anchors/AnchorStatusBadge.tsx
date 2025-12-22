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
