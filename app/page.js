import Link from 'next/link';
import { prisma } from '../lib/db';
import { getCurrentUser } from '../lib/auth';
import { EMPLOYMENT_TYPES } from '../lib/constants';
import SiteHeader from '../components/SiteHeader';
import JobCard from '../components/JobCard';
import { ensureSeeded } from '../lib/bootstrap';

export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }) {
  await ensureSeeded();
  const user = await getCurrentUser();
  const q = (searchParams.q || '').trim();
  const location = (searchParams.location || '').trim();
  const type = searchParams.type || '';

  const where = { active: true };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { category: { contains: q, mode: 'insensitive' } },
      { company: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }
  if (location) where.location = { contains: location, mode: 'insensitive' };
  if (type) where.employmentType = type;

  const [jobs, openRoles, companyCount] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: { company: true, _count: { select: { applications: true } } },
    }),
    prisma.job.count({ where: { active: true } }),
    prisma.company.count(),
  ]);

  const hasFilters = Boolean(q || location || type);

  return (
    <>
      <SiteHeader user={user} />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm font-medium text-indigo-600">Job search, without the spreadsheet</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Find the role. Apply once. Track everything.
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            CareerHub brings open roles and the people hiring for them into one place — apply with your
            resume and follow every application from applied to hired.
          </p>

          <form method="get" action="/" className="mt-8 grid gap-3 sm:grid-cols-[1.6fr_1fr_auto_auto]">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Role, skill or company"
              className="input"
              aria-label="Search jobs"
            />
            <input
              type="text"
              name="location"
              defaultValue={location}
              placeholder="Location"
              className="input"
              aria-label="Location"
            />
            <select name="type" defaultValue={type} className="input sm:w-40" aria-label="Employment type">
              <option value="">Any type</option>
              {EMPLOYMENT_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-500">
            {openRoles} open {openRoles === 1 ? 'role' : 'roles'} across {companyCount}{' '}
            {companyCount === 1 ? 'company' : 'companies'}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {hasFilters ? 'Search results' : 'Latest openings'}
          </h2>
          {hasFilters && (
            <Link href="/" className="text-sm text-indigo-600 hover:underline">
              Clear filters
            </Link>
          )}
        </div>

        {jobs.length === 0 ? (
          <div className="card mt-4 p-10 text-center">
            <p className="text-slate-700">No roles match that search yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Try a broader keyword, another location, or clear the filters.
            </p>
            <Link href="/" className="btn-secondary mt-4">
              Show all jobs
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>CareerHub — a demo recruitment platform built with Next.js and PostgreSQL.</span>
          <span className="flex gap-4">
            <Link href="/login" className="hover:text-slate-700">
              Candidate sign in
            </Link>
            <Link href="/login" className="hover:text-slate-700">
              Recruiter sign in
            </Link>
          </span>
        </div>
      </footer>
    </>
  );
}
