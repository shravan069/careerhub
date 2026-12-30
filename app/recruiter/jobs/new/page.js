import Link from 'next/link';
import { requireRecruiter } from '../../../../lib/auth';
import { CATEGORIES, EMPLOYMENT_TYPES, WORK_MODES } from '../../../../lib/constants';
import SiteHeader from '../../../../components/SiteHeader';
import { postJobAction } from '../../../actions';

export const dynamic = 'force-dynamic';

export default async function NewJobPage({ searchParams }) {
  const user = await requireRecruiter();
  const error = searchParams?.error;

  return (
    <>
      <SiteHeader user={user} />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link href="/recruiter" className="text-sm text-slate-500 hover:text-slate-700">
          ← Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">Post a job</h1>
        <p className="mt-1 text-sm text-slate-600">
          It goes live on the job board straight away. You can close it any time.
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
            {error}
          </p>
        )}

        <form action={postJobAction} className="card mt-6 space-y-5 p-6">
          <div>
            <label htmlFor="title" className="label">
              Job title
            </label>
            <input id="title" name="title" required className="input" placeholder="Frontend Engineer" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="location" className="label">
                Location
              </label>
              <input id="location" name="location" required className="input" placeholder="Chennai, India" />
            </div>
            <div>
              <label htmlFor="workMode" className="label">
                Work mode
              </label>
              <select id="workMode" name="workMode" className="input" defaultValue="On-site">
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="employmentType" className="label">
                Employment type
              </label>
              <select id="employmentType" name="employmentType" className="input" defaultValue="Full-time">
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="category" className="label">
                Category
              </label>
              <select id="category" name="category" className="input" defaultValue="Engineering">
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="salaryRange" className="label">
                Salary range <span className="text-slate-400">(optional)</span>
              </label>
              <input id="salaryRange" name="salaryRange" className="input" placeholder="₹12–18 LPA" />
            </div>
            <div>
              <label htmlFor="experience" className="label">
                Experience <span className="text-slate-400">(optional)</span>
              </label>
              <input id="experience" name="experience" className="input" placeholder="2–4 years" />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={10}
              className="input"
              placeholder={'What the person will do, what you are looking for, and how the team works.\n\nBlank lines are preserved.'}
            />
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary">
              Publish job
            </button>
            <Link href="/recruiter" className="btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </>
  );
}
