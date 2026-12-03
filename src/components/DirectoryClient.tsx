"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal, Sparkles, X, Award } from "lucide-react";
import type { PublicStudentSearchResult } from "@/lib/types";
import { StudentCard } from "./StudentCard";

interface DirectoryClientProps {
  initialStudents: PublicStudentSearchResult[];
  facets: {
    subjects: string[];
    skills: string[];
    grades: string[];
  };
  initialFilters: {
    q: string;
    subject: string;
    skill: string;
    grade: string;
    featured: boolean;
  };
}

const SEMANTIC_EXAMPLES = [
  "students who did climate research",
  "medical AI & diagnostics",
  "CRISPR and biotechnology",
  "urban sustainability & solar",
];

export function DirectoryClient({
  initialStudents,
  facets,
  initialFilters,
}: DirectoryClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(initialFilters.q);
  const [subject, setSubject] = useState(initialFilters.subject);
  const [skill, setSkill] = useState(initialFilters.skill);
  const [grade, setGrade] = useState(initialFilters.grade);
  const [featured, setFeatured] = useState(initialFilters.featured);

  const hasActiveFilters = Boolean(q || subject || skill || grade || featured);

  function applyFilters(next: {
    q: string;
    subject: string;
    skill: string;
    grade: string;
    featured: boolean;
  }) {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.subject) params.set("subject", next.subject);
    if (next.skill) params.set("skill", next.skill);
    if (next.grade) params.set("grade", next.grade);
    if (next.featured) params.set("featured", "1");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/?${qs}` : "/");
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters({ q, subject, skill, grade, featured });
  }

  function handleReset() {
    setQ("");
    setSubject("");
    setSkill("");
    setGrade("");
    setFeatured(false);
    startTransition(() => {
      router.push("/");
    });
  }

  const featuredCount = initialStudents.filter((s) => s.isBuildemicsResearcher).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Compact on-brand Hero section (Chalk surface with subtle purple accents) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-spark">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PhD-Mentored High School Research Directory</span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Discover what Buildemics students have researched and built.
            </h1>
            <p className="mt-2.5 text-base text-slate-600">
              Browse student researchers, independent projects, and verified skills.
              Alumni who completed a Buildemics mentorship programme are featured first.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            <Link
              href="/profile"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-spark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-deep transition-colors"
            >
              <span>Create your student card</span>
            </Link>
            <p className="text-center text-xs text-slate-500">
              Consent-first · AI-structured from your resume
            </p>
          </div>
        </div>

        {/* Semantic Search & Filters inside native <search> landmark */}
        <search className="mt-6 border-t border-slate-100 pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="directory-search"
                className="block text-sm font-semibold text-ink"
              >
                Search by research topic, skill, project, or ask in plain English
              </label>
              <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="directory-search"
                    name="q"
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder='Try "students who did climate research" or "PyTorch"'
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-300 bg-chalk/60 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-spark focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-deep px-5 py-2.5 text-sm font-semibold text-white hover:bg-spark transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? "Searching..." : "Search directory"}
                </button>
              </div>
            </div>

            {/* Example semantic queries */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Try:</span>
              {SEMANTIC_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setQ(example);
                    applyFilters({ q: example, subject, skill, grade, featured });
                  }}
                  className="rounded-full border border-slate-200 bg-chalk px-3 py-1 text-xs font-medium text-ink hover:border-spark/40 hover:bg-lavender hover:text-spark transition-colors cursor-pointer"
                >
                  {example}
                </button>
              ))}
            </div>

            {/* Structured filter controls */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="filter-subject"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Subject
                </label>
                <select
                  id="filter-subject"
                  name="subject"
                  value={subject}
                  onChange={(e) => {
                    const nextSubject = e.target.value;
                    setSubject(nextSubject);
                    applyFilters({ q, subject: nextSubject, skill, grade, featured });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                >
                  <option value="">All subjects</option>
                  {facets.subjects.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-skill"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Skill or tool
                </label>
                <select
                  id="filter-skill"
                  name="skill"
                  value={skill}
                  onChange={(e) => {
                    const nextSkill = e.target.value;
                    setSkill(nextSkill);
                    applyFilters({ q, subject, skill: nextSkill, grade, featured });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                >
                  <option value="">All skills</option>
                  {facets.skills.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-grade"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Grade
                </label>
                <select
                  id="filter-grade"
                  name="grade"
                  value={grade}
                  onChange={(e) => {
                    const nextGrade = e.target.value;
                    setGrade(nextGrade);
                    applyFilters({ q, subject, skill, grade: nextGrade, featured });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                >
                  <option value="">All grades</option>
                  {facets.grades.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <div className="flex w-full min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-lavender/60 px-3.5 py-2">
                  <label
                    htmlFor="filter-featured"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep cursor-pointer"
                  >
                    <Award className="h-3.5 w-3.5 text-spark" aria-hidden="true" />
                    <span>Buildemics Researchers only</span>
                  </label>
                  <input
                    id="filter-featured"
                    type="checkbox"
                    role="switch"
                    checked={featured}
                    onChange={(e) => {
                      const nextFeatured = e.target.checked;
                      setFeatured(nextFeatured);
                      applyFilters({ q, subject, skill, grade, featured: nextFeatured });
                    }}
                    className="bm-switch"
                  />
                </div>
              </div>
            </div>
          </form>
        </search>
      </section>

      {/* Results Header */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-700" aria-live="polite">
          <SlidersHorizontal className="h-4 w-4 text-spark" aria-hidden="true" />
          <span>
            Showing <strong className="font-semibold text-ink">{initialStudents.length}</strong>{" "}
            {initialStudents.length === 1 ? "student" : "students"}
            {featuredCount > 0 && !featured
              ? ` (${featuredCount} featured Buildemics ${featuredCount === 1 ? "Researcher" : "Researchers"} first)`
              : ""}
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {initialStudents.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {initialStudents.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-ink">
            No matching student profiles found.
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Try broadening your search terms or clearing active subject/skill filters.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-spark px-4 py-2 text-sm font-semibold text-white hover:bg-deep cursor-pointer"
          >
            Reset directory filters
          </button>
        </div>
      )}
    </div>
  );
}
