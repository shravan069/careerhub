import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '../../../../lib/db';
import { requireRecruiter } from '../../../../lib/auth';
import { STAGES, STAGE_LABELS, formatDate } from '../../../../lib/constants';
import SiteHeader from '../../../../components/SiteHeader';
import StageBadge from '../../../../components/StageBadge';
import { toggleJobAction, updateStageAction } from '../../../actions';

export const dynamic = 'force-dynamic';

export default async function RecruiterJobPage({ params, searchParams }) {
  const user = await requireRecruiter();

  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: {
      company: true,
      applications: {
        orderBy: { createdAt: 'desc' },
        include: { candidate: true },
      },
    },
  });

  if (!job || job.recruiterId !== user.id) notFound();

  const stageCounts = STAGES.reduce((acc, stage) => {
    acc[stage] = job.applications.filter((application) => application.stage === stage).length;
    return acc;
  }, {});

  return (
    <>
      <SiteHeader user={user} />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link href="/recruiter" className="text-sm text-slate-500 hover:text-slate-700">
          ← Back to dashboard
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{job.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {job.company.name} · {job.location} · {job.employmentType} · {job.workMode}
            </p>
            <p className="mt-1 text-xs text-slate-500">Posted {formatDate(job.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={'/jobs/' + (job.id)} className="btn-secondary">
              View public page
            </Link>
            <form action={toggleJobAction}>
              <input type="hidden" name="jobId" value={job.id} />
              <button type="submit" className="btn-secondary">
                {job.active ? 'Close job' : 'Reopen job'}
              </button>
            </form>
          </div>
        </div>

        {searchParams?.posted && (
          <p className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
            Job published. It is live on the job board now.
          </p>
        )}
        {searchParams?.updated && (
          <p className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
            Updated.
          </p>
        )}
        {searchParams?.error && (
          <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
            {searchParams.error}
          </p>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          {STAGES.map((stage) => (
            <div key={stage} className="card p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">{STAGE_LABELS[stage]}</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{stageCounts[stage]}</p>
            </div>
          ))}
        </div>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Applicants</h2>

          {job.applications.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="text-slate-700">No applicants yet.</p>
              <p className="mt-1 text-sm text-slate-500">Share the public job link to start collecting applications.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {job.applications.map((application) => (
                <div key={application.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">{application.candidate.name}</p>
                      <p className="text-sm text-slate-600">
                        {application.candidate.email}
                        {application.candidate.headline ? ' · ' + (application.candidate.headline) : ''}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Applied {formatDate(application.createdAt)}
                        {application.candidate.location ? ' · ' + (application.candidate.location) : ''}
                      </p>
                      {application.note && (
                        <p className="mt-3 max-w-2xl rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          “{application.note}”
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <StageBadge stage={application.stage} />
                      <a
                        href={'/api/resume/' + (application.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-indigo-600 hover:underline"
                      >
                        Open resume
                      </a>
                      <form action={updateStageAction} className="flex items-center gap-2">
                        <input type="hidden" name="applicationId" value={application.id} />
                        <select
                          name="stage"
                          defaultValue={application.stage}
                          className="input w-36 py-1.5 text-xs"
                          aria-label={'Stage for ' + (application.candidate.name)}
                        >
                          {STAGES.map((stage) => (
                            <option key={stage} value={stage}>
                              {STAGE_LABELS[stage]}
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="btn-secondary px-3 py-1.5 text-xs">
                          Update
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
