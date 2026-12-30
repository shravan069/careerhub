import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-medium text-indigo-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">That job may have been closed or the link is wrong.</p>
      <Link href="/" className="btn-primary mt-6">
        Back to jobs
      </Link>
    </main>
  );
}
