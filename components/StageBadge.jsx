import { STAGE_LABELS, STAGE_STYLES } from '../lib/constants';

export default function StageBadge({ stage }) {
  return (
    <span
      className={'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ' + (STAGE_STYLES[stage] || STAGE_STYLES.APPLIED)}
    >
      {STAGE_LABELS[stage] || stage}
    </span>
  );
}
