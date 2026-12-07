import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-indigo-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">That tool does not exist</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page you are looking for may have moved. Try the search box above, or jump back to the tool hubs.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">
          Go Home
        </Link>
        <Link href="/image-tools/" className="btn-secondary">
          Image Tools
        </Link>
        <Link href="/pdf-tools/" className="btn-secondary">
          PDF Tools
        </Link>
      </div>
    </div>
  );
}
