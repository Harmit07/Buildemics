import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Privacy Policy — Buildemics Student Directory
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Consent-first public directory for Buildemics student researchers.
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-ink">1. Information We Collect</h2>
            <p className="mt-1">
              When you sign in with email or Google, we collect your name and email address to
              authenticate your account. Uploaded resumes and project notes are processed solely to
              structure your editable student profile card.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">2. Explicit Opt-In Consent</h2>
            <p className="mt-1">
              Nothing on your profile is made public unless you explicitly turn ON the consent
              switch (&ldquo;Show my profile in the Buildemics public directory.&rdquo;) and
              publish your card. You can turn consent off at any time, which immediately removes
              your profile from the directory, search results, APIs, sitemap, and{" "}
              <code className="font-mono text-xs">llms.txt</code>.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-ink">3. Per-Field Privacy Controls</h2>
            <p className="mt-1">
              Email addresses are hidden from public view by default. Students can independently
              hide their school name, grade level, email address, and external links from both the
              web UI and machine-readable AI endpoints.
            </p>
          </section>
        </div>

        <div className="mt-7">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-xl bg-spark px-4 py-2 text-sm font-semibold text-white hover:bg-deep transition-colors"
          >
            Back to directory
          </Link>
        </div>
      </div>
    </div>
  );
}
