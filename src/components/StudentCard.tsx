import Link from "next/link";
import { Award, ArrowRight, GraduationCap, MapPin } from "lucide-react";
import type { PublicStudentSearchResult } from "@/lib/types";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface StudentCardProps {
  student: PublicStudentSearchResult;
  previewMode?: boolean;
}

export function StudentCard({ student, previewMode = false }: StudentCardProps) {
  const topProject = student.researchProjects[0];
  const visibleSkills = student.skills.slice(0, 3);
  const extraSkillCount = Math.max(0, student.skills.length - visibleSkills.length);
  const primarySubject =
    student.subjects[0] || topProject?.subject || "Student Research";

  const cardClasses = `group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 transition-all duration-150 ${
    student.isBuildemicsResearcher
      ? "border-spark/30 shadow-sm hover:-translate-y-0.5 hover:border-spark/60 hover:shadow-md"
      : "border-slate-200 shadow-xs hover:-translate-y-0.5 hover:border-spark/40 hover:shadow-md"
  }`;

  const content = (
    <>
      {student.isBuildemicsResearcher && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-lilac via-spark to-deep"
        />
      )}

      <div>
        {/* Top meta row: Badge / Subject on left, Grade on right (prevents name truncation) */}
        <div className="flex items-center justify-between gap-2">
          {student.isBuildemicsResearcher ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 text-[11px] font-semibold text-spark ring-1 ring-spark/20">
              <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Buildemics Researcher</span>
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-chalk px-2.5 py-1 text-[11px] font-medium text-slate-600">
              {primarySubject}
            </span>
          )}

          {student.grade && (
            <span className="shrink-0 text-xs font-medium text-slate-500">
              {student.grade}
            </span>
          )}
        </div>

        {/* Identity row: Avatar + Full Name + School (full width, never squeezed) */}
        <div className="mt-4 flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
              student.isBuildemicsResearcher
                ? "bg-gradient-to-br from-lilac to-deep text-white shadow-xs"
                : "bg-lavender text-spark"
            }`}
          >
            {getInitials(student.fullName)}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold tracking-tight text-ink group-hover:text-spark transition-colors">
              {student.fullName}
            </h2>
            {student.school ? (
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{student.school}</span>
              </p>
            ) : student.location ? (
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{student.location}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Headline */}
        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-700">
          {student.headline || "Student researcher and builder"}
        </p>

        {/* Semantic match pill when searching */}
        {student.matchReason && (
          <div className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-lavender px-2.5 py-1 text-xs font-medium text-deep">
            <span className="truncate">{student.matchReason}</span>
            {typeof student.matchScore === "number" && student.matchScore > 0 && (
              <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-spark">
                {student.matchScore}%
              </span>
            )}
          </div>
        )}

        {/* Featured project highlight — clean subtle left accent, no nested box clutter */}
        {topProject && (
          <div className="mt-4 border-l-2 border-spark/35 pl-3">
            <p className="line-clamp-1 text-xs font-semibold text-ink">
              {topProject.title}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
              {topProject.summary}
            </p>
          </div>
        )}
      </div>

      {/* Bottom row: Clean single-line skills + subtle CTA */}
      <div className="mt-5 pt-3.5 border-t border-slate-100">
        {visibleSkills.length > 0 && (
          <ul className="flex flex-wrap items-center gap-1.5" aria-label="Skills">
            {visibleSkills.map((skill) => (
              <li
                key={skill}
                className="rounded-md bg-chalk px-2 py-0.5 text-xs font-medium text-ink"
              >
                {skill}
              </li>
            ))}
            {extraSkillCount > 0 && (
              <li className="rounded-md bg-lavender px-2 py-0.5 text-xs font-semibold text-spark">
                +{extraSkillCount}
              </li>
            )}
          </ul>
        )}

        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500">
            {student.researchProjects.length}{" "}
            {student.researchProjects.length === 1 ? "project" : "projects"}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-spark group-hover:translate-x-0.5 transition-transform">
            <span>View profile</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </>
  );

  if (previewMode) {
    return <article className={cardClasses}>{content}</article>;
  }

  return (
    <article className="h-full">
      <Link href={`/students/${student.slug}`} className={cardClasses}>
        {content}
      </Link>
    </article>
  );
}
