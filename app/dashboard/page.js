import Link from 'next/link';
import { prisma } from '../../lib/db';
import { requireCandidate } from '../../lib/auth';
import { formatDate } from '../../lib/constants';
import SiteHeader from '../../components/SiteHeader';
import StageBadge from '../../components/StageBadge';
import StatCard from '../../components/StatCard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ searchParams }) {
  const user = await requireCandidate();

  const applications = await prisma.application.findMany({
    where: { candidateId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { job: { include: { company: true } } },
  });

  const counts = {
    total: applications.length,
    active: applications.filter((a) => a.stage === 'APPLIED' || a.stage === 'SHORTLISTED').length,
    shortlisted: applications.filter((a) => a.stage === 'SHORTLISTED').length,
    hired: applications.filter((a) => a.stage === 'HIRED').length,
  };

  return (
    <>
      <SiteHeader user={user} />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Hi {user.name.split(' ')[0]}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {user.headline || 'Candidate'} {user.location ? '· ' + (user.location) : ''}
            </p>
          </div>
          <Link href="/" className="btn-primary">
            Browse jobs
          </Link>
        </div>

        {searchParams?.applied && (
          <p className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
            Application submitted. You can track its status here.
          </p>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Applications" value={counts.total} />
          <StatCard label="In progress" value={counts.active} hint="Applied or shortlisted" />
          <StatCard label="Shortlisted" value={counts.shortlisted} />
          <StatCard label="Offers" value={counts.hired} />
        </div>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">My applications</h2>

          {applications.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="text-slate-700">No applications yet.</p>
              <p className="mt-1 text-sm text-slate-500">
                Find a role that fits and apply with your resume — it takes a minute.
              </p>
              <Link href="/" className="btn-primary mt-4">
                Browse open roles
              </Link>
            </div>
          ) : (
            <div className="card mt-4 overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Company</th>
                    <th className="px-5 py-3 font-medium">Applied</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((application) => (
                    <tr key={application.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <Link href={'/jobs/' + (application.job.id)} className="font-medium text-slate-900 hover:text-indigo-700">
                          {application.job.title}
                        </Link>
                        <p className="text-xs text-slate-500">{application.job.location}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{application.job.company.name}</td>
                      <td className="px-5 py-4 text-slate-600">{formatDate(application.createdAt)}</td>
                      <td className="px-5 py-4">
                        <StageBadge stage={application.stage} />
                      </td>
                      <td className="px-5 py-4">
                        <a
                          href={'/api/resume/' + (application.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline"
                        >
                          {application.resumeName}
                        </a>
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
