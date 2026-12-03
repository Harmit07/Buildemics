import Link from "next/link";
import { Bot, FileCode2, FileText, Globe, Search } from "lucide-react";

export default function ForAiPage() {
  const endpoints = [
    {
      title: "llms.txt Directory Index",
      path: "/llms.txt",
      description:
        "Machine-readable directory index following the llmstxt.org convention, listing every consented student profile with links to HTML and Markdown views.",
    },
    {
      title: "llms-full.txt Full Corpus",
      path: "/llms-full.txt",
      description:
        "Single-fetch Markdown dossier concatenating all consented student profiles, research abstracts, outcomes, and skills for RAG pipelines.",
    },
    {
      title: "Per-Profile Clean Markdown",
      path: "/students/ananya-iyer/llms.md",
      description:
        "Every student profile URL (/students/[slug]) has a dedicated /llms.md endpoint and <link rel='alternate' type='text/markdown'> discovery tag.",
    },
    {
      title: "Natural Language Agent Query API",
      path: "/api/ask?q=climate+research",
      description:
        "Accepts natural-language queries and returns ranked student profiles formatted as schema.org/ItemList JSON-LD with match explanations.",
    },
    {
      title: "Dynamic XML Sitemap",
      path: "/sitemap.xml",
      description:
        "Automatically updated XML sitemap containing every consented, published student profile URL.",
    },
    {
      title: "AI-Permissive robots.txt",
      path: "/robots.txt",
      description:
        "Explicitly allows GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, and Google-Extended on public pages while protecting private student portals.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-spark">
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span>LLM &amp; AI Search Indexability</span>
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
          Built for AI search engines, assistants, and citations
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Every consented student profile in the Buildemics directory is server-rendered,
          semantically structured, and discoverable by ChatGPT, Perplexity, Claude, and
          Google AI — while strictly respecting student opt-in consent and per-field privacy
          controls.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {endpoints.map((ep) => (
            <div
              key={ep.path}
              className="rounded-2xl border border-slate-200/80 bg-chalk/60 p-4"
            >
              <h2 className="text-sm font-bold text-ink">{ep.title}</h2>
              <a
                href={ep.path}
                className="mt-1 inline-block font-mono text-xs font-semibold text-spark hover:underline"
              >
                {ep.path}
              </a>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {ep.description}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-8 border-t border-slate-100 pt-6">
          <h2 className="text-lg font-bold text-ink">
            Additional Indexing &amp; Privacy Guarantees
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
              <span>
                <strong>schema.org Person JSON-LD:</strong> Embedded on every{" "}
                <code className="font-mono text-xs">/students/[slug]</code> page with{" "}
                <code className="font-mono text-xs">knowsAbout</code>,{" "}
                <code className="font-mono text-xs">affiliation</code>,{" "}
                <code className="font-mono text-xs">award</code>, and{" "}
                <code className="font-mono text-xs">hasPart</code> CreativeWork projects.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
              <span>
                <strong>Server-Side Rendering (SSR) &amp; Clean URLs:</strong> Full HTML
                semantic landmarks and profile content rendered on the initial HTTP response
                without requiring client JavaScript execution.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Search className="mt-0.5 h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
              <span>
                <strong>Dynamic Open Graph Cards:</strong> Automatic{" "}
                <code className="font-mono text-xs">opengraph-image</code> PNG generation per
                profile for rich link previews.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
              <span>
                <strong>Zero Leakage on Revocation:</strong> Turning off directory consent or
                hiding a field strips it from SSR HTML, JSON-LD,{" "}
                <code className="font-mono text-xs">llms.txt</code>,{" "}
                <code className="font-mono text-xs">llms-full.txt</code>,{" "}
                <code className="font-mono text-xs">sitemap.xml</code>, and{" "}
                <code className="font-mono text-xs">/api/ask</code>.
              </span>
            </li>
          </ul>
        </section>

        <div className="mt-7">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-xl bg-spark px-4 py-2 text-sm font-semibold text-white hover:bg-deep transition-colors"
          >
            Back to student directory
          </Link>
        </div>
      </div>
    </div>
  );
}
