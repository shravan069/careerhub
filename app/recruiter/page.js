import Link from 'next/link';
import { prisma } from '../../lib/db';
import { requireRecruiter } from '../../lib/auth';
import { timeAgo } from '../../lib/constants';
import SiteHeader from '../../components/SiteHeader';
import StatCard from '../../components/StatCard';

export const dynamic = 'force-dynamic';

export default async function RecruiterDashboard() {
  const user = await requireRecruiter();

  const jobs = await prisma.job.findMany({
    where: { recruiterId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { applications: true } },
      applications: { select: { stage: true } },
    },
  });

  const allApplications = jobs.flatMap((job) => job.applications);
  const counts = {
    jobs: jobs.filter((job) => job.active).length,
    applicants: allApplications.length,
    shortlisted: allApplications.filter((a) => a.stage === 'SHORTLISTED').length,
    hired: allApplications.filter((a) => a.stage === 'HIRED').length,
  };

  return (
    <>
      <SiteHeader user={user} />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Recruiter dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              {user.company?.name || 'Your company'} · signed in as {user.name}
            </p>
          </div>
          <Link href="/recruiter/jobs/new" className="btn-primary">
            Post a job
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active jobs" value={counts.jobs} hint={(jobs.length) + ' total posted'} />
          <StatCard label="Applicants" value={counts.applicants} />
          <StatCard label="Shortlisted" value={counts.shortlisted} />
          <StatCard label="Hired" value={counts.hired} />
        </div>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Your job posts</h2>

          {jobs.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="text-slate-700">You have not posted a job yet.</p>
              <p className="mt-1 text-sm text-slate-500">Post your first role and applicants will show up here.</p>
              <Link href="/recruiter/jobs/new" className="btn-primary mt-4">
                Post a job
              </Link>
            </div>
          ) : (
            <div className="card mt-4 overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Applicants</th>
                    <th className="px-5 py-3 font-medium">Posted</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{job.title}</p>
                        <p className="text-xs text-slate-500">
                          {job.location} · {job.employmentType}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={'inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ' + (
                            job.active
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-slate-100 text-slate-600 ring-slate-200'
                          )}
                        >
                          {job.active ? 'Open' : 'Closed'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{job._count.applications}</td>
                      <td className="px-5 py-4 text-slate-600">{timeAgo(job.createdAt)}</td>
                      <td className="px-5 py-4 text-right">
                        <Link href={'/recruiter/jobs/' + (job.id)} className="text-indigo-600 hover:underline">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
