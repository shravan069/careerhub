import Link from 'next/link';
import { logoutAction } from '../app/actions';

export default function SiteHeader({ user }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            CH
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">CareerHub</span>
        </Link>

        <nav className="flex items-center gap-2 text-sm sm:gap-4">
          <Link href="/" className="hidden text-slate-600 hover:text-slate-900 sm:inline">
            Find jobs
          </Link>

          {user?.role === 'CANDIDATE' && (
            <Link href="/dashboard" className="text-slate-600 hover:text-slate-900">
              My applications
            </Link>
          )}

          {user?.role === 'RECRUITER' && (
            <Link href="/recruiter" className="text-slate-600 hover:text-slate-900">
              Dashboard
            </Link>
          )}

          {!user && (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-slate-600 hover:text-slate-900">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}

          {user && (
            <div className="flex items-center gap-3">
              <span className="hidden text-slate-500 sm:inline">{user.name}</span>
              <form action={logoutAction}>
                <button type="submit" className="btn-secondary px-3 py-1.5">
                  Sign out
                </button>
              </form>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
