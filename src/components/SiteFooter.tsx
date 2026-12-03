import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-semibold text-ink">
            Buildemics Student Public Directory
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Pairing school students with PhD mentors for real research projects.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
          <Link href="/" className="hover:text-spark">
            Browse Directory
          </Link>
          <Link href="/profile" className="hover:text-spark">
            Student Portal
          </Link>
          <Link href="/for-ai" className="hover:text-spark">
            LLM Indexing
          </Link>
          <Link href="/privacy" className="hover:text-spark">
            Privacy
          </Link>
          <a href="/llms.txt" className="hover:text-spark">
            llms.txt
          </a>
          <a href="/sitemap.xml" className="hover:text-spark">
            sitemap.xml
          </a>
          <a
            href="https://www.buildemics.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-spark"
          >
            buildemics.com
          </a>
        </nav>
      </div>
    </footer>
  );
}
