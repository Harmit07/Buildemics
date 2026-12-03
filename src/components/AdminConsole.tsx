"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, ExternalLink } from "lucide-react";

export interface AdminStudentRow {
  id: string;
  slug: string;
  fullName: string;
  email: string;
  school: string;
  grade: string;
  consentGiven: boolean;
  isPublished: boolean;
  isBuildemicsResearcher: boolean;
  researcherCohort: string | null;
}

export function AdminConsole({ initialStudents }: { initialStudents: AdminStudentRow[] }) {
  const [students, setStudents] = useState(initialStudents);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  async function toggleResearcher(row: AdminStudentRow) {
    setSavingId(row.id);
    setStatus("");
    const nextValue = !row.isBuildemicsResearcher;

    try {
      const res = await fetch(`/api/admin/students/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isBuildemicsResearcher: nextValue,
          researcherCohort: row.researcherCohort || "2026 Research Cohort",
        }),
      });

      if (res.ok) {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === row.id
              ? {
                  ...s,
                  isBuildemicsResearcher: nextValue,
                  researcherCohort: nextValue
                    ? row.researcherCohort || "2026 Research Cohort"
                    : null,
                }
              : s
          )
        );
        setStatus(
          `${row.fullName} ${nextValue ? "granted" : "removed"} Buildemics Researcher badge.`
        );
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-spark">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Flag Management</span>
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
              Featured Buildemics Researchers
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Toggle the &ldquo;Buildemics Researcher&rdquo; badge for students who completed a
              Buildemics mentored research programme. Featured students appear first in the
              directory.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-spark hover:bg-lavender"
          >
            <span>View directory</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div aria-live="polite" className="mt-4">
          {status && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>{status}</span>
            </div>
          )}
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th scope="col" className="py-3 pr-4">Student</th>
                <th scope="col" className="py-3 pr-4">School &amp; Grade</th>
                <th scope="col" className="py-3 pr-4">Directory Status</th>
                <th scope="col" className="py-3 pr-4">Buildemics Researcher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((row) => (
                <tr key={row.id}>
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-ink">{row.fullName}</div>
                    <div className="text-xs text-slate-500">{row.email}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-600">
                    {[row.grade, row.school].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="py-3.5 pr-4">
                    {row.consentGiven && row.isPublished ? (
                      <Link
                        href={`/students/${row.slug}`}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 hover:underline"
                      >
                        Public
                      </Link>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        Private / No consent
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      <input
                        id={`badge-${row.id}`}
                        type="checkbox"
                        role="switch"
                        aria-label={`Buildemics Researcher badge for ${row.fullName}`}
                        checked={row.isBuildemicsResearcher}
                        disabled={savingId === row.id}
                        onChange={() => void toggleResearcher(row)}
                        className="bm-switch"
                      />
                      <span className="text-xs font-semibold text-deep">
                        {row.isBuildemicsResearcher ? "Featured" : "Standard"}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
