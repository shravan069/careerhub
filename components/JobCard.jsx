import Link from 'next/link';
import { timeAgo } from '../lib/constants';

export default function JobCard({ job }) {
  return (
    <Link
      href={'/jobs/' + (job.id)}
      className="card group block p-5 transition hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {job.company.name}
            {job.company.industry ? ' · ' + (job.company.industry) : ''}
          </p>
        </div>
        <span className="chip shrink-0">{job.employmentType}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="chip">{job.location}</span>
        <span className="chip">{job.workMode}</span>
        {job.salaryRange && <span className="chip">{job.salaryRange}</span>}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>Posted {timeAgo(job.createdAt)}</span>
        <span className="font-medium text-indigo-600 group-hover:underline">View role</span>
      </div>
    </Link>
  );
}
