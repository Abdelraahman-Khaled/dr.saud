import Link from 'next/link';

// Page title with a "Home > Page" trail, as in the TailAdmin template.
export default function PageBreadcrumb({ pageTitle }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold text-gray-800">{pageTitle}</h2>
      <nav>
        <ol className="flex items-center gap-1.5 text-sm">
          <li>
            <Link className="text-gray-500 hover:text-gray-700" href="/dashboard/blogs">
              Home
            </Link>
          </li>
          <li className="text-gray-400">/</li>
          <li className="text-gray-800">{pageTitle}</li>
        </ol>
      </nav>
    </div>
  );
}
