import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '../../../lib/db';
import { getCurrentUser } from '../../../lib/auth';
import { formatDate, timeAgo } from '../../../lib/constants';
import SiteHeader from '../../../components/SiteHeader';
import StageBadge from '../../../components/StageBadge';
import { applyAction } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function JobPage({ params, searchParams }) {
  const user = await getCurrentUser();

  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: { company: true, _count: { select: { applications: true } } },
  });

  if (!job) notFound();

  const existingApplication =
    user?.role === 'CANDIDATE'
      ? await prisma.application.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: user.id } },
        })
      : null;

  const error = searchParams?.error;

  return (
    <>
      <SiteHeader user={user} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
          ← Back to all jobs
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <article className="card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{job.title}</h1>
                <p className="mt-1 text-slate-600">
                  {job.company.name}
                  {job.company.industry ? ' · ' + (job.company.industry) : ''}
                </p>
              </div>
              {!job.active && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  Closed
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">{job.location}</span>
              <span className="chip">{job.workMode}</span>
              <span className="chip">{job.employmentType}</span>
              <span className="chip">{job.category}</span>
              {job.experience && <span className="chip">{job.experience}</span>}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Posted {timeAgo(job.createdAt)} · {job._count.applications}{' '}
              {job._count.applications === 1 ? 'applicant' : 'applicants'}
            </p>

            <section className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                About the role
              </h2>
              <div className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">
                {job.description}
              </div>
            </section>

            {job.company.about && (
              <section className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  About {job.company.name}
                </h2>
                <p className="mt-3 text-[15px] leading-7 text-slate-700">{job.company.about}</p>
                {job.company.website && (
                  <p className="mt-2 text-sm text-indigo-600">{job.company.website}</p>
                )}
              </section>
            )}
          </article>

          <aside className="space-y-4">
            <div className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Apply for this role</h2>

              {job.salaryRange && (
                <p className="mt-2 text-sm text-slate-600">
                  <span className="font-medium text-slate-900">{job.salaryRange}</span> · {job.employmentType}
                </p>
              )}

              {error && (
                <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
                  {error}
                </p>
              )}

              {!user && (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-slate-600">
                    Sign in as a candidate to apply. One profile, one resume, every application tracked.
                  </p>
                  <Link href={'/login?next=/jobs/' + (job.id)} className="btn-primary w-full">
                    Sign in to apply
                  </Link>
                  <Link href="/register?role=CANDIDATE" className="btn-secondary w-full">
                    Create a candidate account
                  </Link>
                </div>
              )}

              {user?.role === 'RECRUITER' && (
                <p className="mt-4 text-sm text-slate-600">
                  You are signed in as a recruiter. Switch to a candidate account to apply for roles.
                </p>
              )}

              {user?.role === 'CANDIDATE' && existingApplication && (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-slate-600">
                    You applied {formatDate(existingApplication.createdAt)}. Current status:
                  </p>
                  <StageBadge stage={existingApplication.stage} />
                  <Link href="/dashboard" className="btn-secondary mt-2 w-full">
                    View my applications
                  </Link>
                </div>
              )}

              {user?.role === 'CANDIDATE' && !existingApplication && (
                <form action={applyAction} className="mt-4 space-y-4">
                  <input type="hidden" name="jobId" value={job.id} />
                  <div>
                    <label htmlFor="note" className="label">
                      Short note to the recruiter <span className="text-slate-400">(optional)</span>
                    </label>
                    <textarea
                      id="note"
                      name="note"
                      rows={4}
                      maxLength={800}
                      placeholder="Two or three lines on why you fit this role."
                      className="input"
                    />
                  </div>
                  <div>
                    <label htmlFor="resume" className="label">
                      Resume <span className="text-slate-400">(PDF, DOC or DOCX, max 5 MB)</span>
                    </label>
                    <input
                      id="resume"
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      required
                      className="block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full">
                    Submit application
                  </button>
                  <p className="text-xs text-slate-500">
                    Your resume is shared only with this recruiter.
                  </p>
                </form>
              )}
            </div>

            <div className="card p-6 text-sm text-slate-600">
              <h2 className="text-base font-semibold text-slate-900">Hiring team</h2>
              <p className="mt-2">{job.company.name}</p>
              {job.company.website && <p className="text-indigo-600">{job.company.website}</p>}
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
