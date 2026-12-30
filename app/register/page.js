import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { registerAction } from '../actions';
import SiteHeader from '../../components/SiteHeader';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ searchParams }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === 'RECRUITER' ? '/recruiter' : '/dashboard');

  const role = searchParams?.role === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';
  const error = searchParams?.error;
  const isRecruiter = role === 'RECRUITER';

  return (
    <>
      <SiteHeader user={null} />
      <main className="mx-auto flex max-w-md flex-col px-4 py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">
          {isRecruiter
            ? 'Post roles and manage applicants in one pipeline.'
            : 'Apply to roles and track every application in one place.'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-medium">
          <Link
            href="/register?role=CANDIDATE"
            className={'rounded-lg px-3 py-2 text-center ' + (!isRecruiter ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600')}
          >
            I am a candidate
          </Link>
          <Link
            href="/register?role=RECRUITER"
            className={'rounded-lg px-3 py-2 text-center ' + (isRecruiter ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600')}
          >
            I am a recruiter
          </Link>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
            {error}
          </p>
        )}

        <form action={registerAction} className="card mt-4 space-y-4 p-6">
          <input type="hidden" name="role" value={role} />
          <div>
            <label htmlFor="name" className="label">
              Full name
            </label>
            <input id="name" name="name" required className="input" placeholder="Your name" />
          </div>
          <div>
            <label htmlFor="email" className="label">
              Work email
            </label>
            <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="input"
              placeholder="At least 8 characters"
            />
          </div>

          {isRecruiter ? (
            <div>
              <label htmlFor="company" className="label">
                Company
              </label>
              <input id="company" name="company" required className="input" placeholder="Company name" />
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="headline" className="label">
                  Headline <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="headline"
                  name="headline"
                  className="input"
                  placeholder="Frontend developer · React, TypeScript"
                />
              </div>
              <div>
                <label htmlFor="location" className="label">
                  Location <span className="text-slate-400">(optional)</span>
                </label>
                <input id="location" name="location" className="input" placeholder="Chennai, India" />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary w-full">
            Create account
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </main>
    </>
  );
}
