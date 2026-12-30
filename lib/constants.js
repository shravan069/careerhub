export const STAGES = ['APPLIED', 'SHORTLISTED', 'HIRED', 'REJECTED'];

export const STAGE_LABELS = {
  APPLIED: 'Applied',
  SHORTLISTED: 'Shortlisted',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

export const STAGE_STYLES = {
  APPLIED: 'bg-slate-100 text-slate-700 ring-slate-200',
  SHORTLISTED: 'bg-amber-50 text-amber-700 ring-amber-200',
  HIRED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const EMPLOYMENT_TYPES = ['Full-time', 'Internship', 'Contract', 'Part-time'];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const CATEGORIES = [
  'Engineering',
  'Data',
  'Design',
  'Product',
  'Marketing',
  'Sales',
  'Operations',
  'Support',
];

export function timeAgo(date) {
  const then = new Date(date).getTime();
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return (mins) + 'm ago';
  const hours = Math.floor(mins / 60);
  if (hours < 24) return (hours) + 'h ago';
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 30) return (days) + 'd ago';
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
