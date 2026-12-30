import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { loginAction } from '../actions';
import SiteHeader from '../../components/SiteHeader';

export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === 'RECRUITER' ? '/recruiter' : '/dashboard');

  const error = searchParams?.error;
  const next = searchParams?.next || '';

  return (
    <>
      <SiteHeader user={null} />
      <main className="mx-auto flex max-w-md flex-col px-4 py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to CareerHub</h1>
        <p className="mt-1 text-sm text-slate-600">
          One account for applying to roles or managing your hiring pipeline.
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
            {error}
          </p>
        )}

        <form action={loginAction} className="card mt-6 space-y-4 p-6">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input id="password" name="password" type="password" required className="input" placeholder="Your password" />
          </div>
          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
          <p className="font-medium text-slate-800">Demo accounts</p>
          <p className="mt-1">
            Candidate: <span className="font-mono text-xs">candidate@careerhub.dev</span>
          </p>
          <p>
            Recruiter: <span className="font-mono text-xs">recruiter@careerhub.dev</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Password for both: Demo@1234</p>
        </div>

        <p className="mt-6 text-sm text-slate-600">
          New here?{' '}
          <Link href="/register" className="font-medium text-indigo-600 hover:underline">
            Create an account
          </Link>
        </p>
      </main>
    </>
  );
}
