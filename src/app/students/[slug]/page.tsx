import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Mail,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/auth";
import { sanitizePublicProfile } from "@/lib/privacy";
import { studentToJsonLd } from "@/lib/llm-format";
import { ShareButton } from "@/components/ShareButton";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPublicStudent(slug: string) {
  const profile = await prisma.studentProfile.findUnique({
    where: { slug },
    include: { user: { select: { email: true } } },
  });
  return profile ? sanitizePublicProfile(profile) : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const student = await getPublicStudent(slug);
  if (!student) {
    return {
      title: "Profile Not Found",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/students/${student.slug}`;
  const description =
    student.headline ||
    student.bio ||
    `${student.fullName} — student researcher profile on Buildemics.`;

  return {
    title: student.fullName,
    description,
    alternates: {
      canonical: canonicalUrl,
      types: {
        "text/markdown": `${canonicalUrl}/llms.md`,
      },
    },
    openGraph: {
      type: "profile",
      url: canonicalUrl,
      title: `${student.fullName} | Buildemics Student Directory`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${student.fullName} | Buildemics Student Directory`,
      description,
    },
  };
}

export default async function StudentProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const student = await getPublicStudent(slug);
  if (!student) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const jsonLd = studentToJsonLd(student, siteUrl);
  const canonicalUrl = `${siteUrl}/students/${student.slug}`;

  const initials = student.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-700 hover:text-spark transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to directory</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`/students/${student.slug}/llms.md`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-spark/40 hover:text-spark transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-spark" aria-hidden="true" />
            <span>Markdown / AI view</span>
          </a>
          <ShareButton
            title={`${student.fullName} — Buildemics Student Profile`}
            text={student.headline || student.bio}
            url={canonicalUrl}
          />
        </div>
      </div>

      {/* Header Profile Card */}
      <article className="mt-5 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
        <div className="h-2 w-full bg-gradient-to-r from-lilac via-spark to-deep" />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                aria-hidden="true"
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold ${
                  student.isBuildemicsResearcher
                    ? "bg-gradient-to-br from-lilac to-deep text-white shadow-sm"
                    : "bg-lavender text-spark ring-1 ring-spark/20"
                }`}
              >
                {initials}
              </div>

              <div>
                {student.isBuildemicsResearcher && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-spark to-deep px-3 py-1 text-xs font-semibold text-white shadow-xs">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Buildemics Researcher
                      {student.researcherCohort ? ` · ${student.researcherCohort}` : ""}
                    </span>
                  </div>
                )}

                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {student.fullName}
                </h1>

                {student.headline && (
                  <p className="mt-1.5 text-base font-medium text-slate-700">
                    {student.headline}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
                  {(student.grade || student.school) && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-spark" aria-hidden="true" />
                      <span>
                        {[student.grade, student.school].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  )}
                  {student.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-spark" aria-hidden="true" />
                      <span>{student.location}</span>
                    </span>
                  )}
                  {student.email && (
                    <a
                      href={`mailto:${student.email}`}
                      className="inline-flex items-center gap-1.5 font-medium text-spark hover:underline"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{student.email}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          {student.bio && (
            <section className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                About
              </h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink">
                {student.bio}
              </p>
            </section>
          )}

          {/* Subjects & Skills */}
          {(student.subjects.length > 0 || student.skills.length > 0) && (
            <section className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
              {student.subjects.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Research Subjects
                  </h2>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {student.subjects.map((subject) => (
                      <li key={subject}>
                        <Link
                          href={`/?subject=${encodeURIComponent(subject)}`}
                          className="inline-flex items-center rounded-lg bg-lavender px-3 py-1.5 text-xs font-semibold text-deep hover:bg-spark hover:text-white transition-colors"
                        >
                          {subject}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {student.skills.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Skills &amp; Tools
                  </h2>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {student.skills.map((skill) => (
                      <li key={skill}>
                        <Link
                          href={`/?skill=${encodeURIComponent(skill)}`}
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-chalk px-3 py-1.5 text-xs font-medium text-ink hover:border-spark/40 hover:bg-lavender hover:text-spark transition-colors"
                        >
                          {skill}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Research & Projects */}
          <section className="mt-7 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Research &amp; Projects ({student.researchProjects.length})
            </h2>

            {student.researchProjects.length > 0 ? (
              <div className="mt-3.5 space-y-4">
                {student.researchProjects.map((project, idx) => (
                  <div
                    key={`${project.title}-${idx}`}
                    className="rounded-2xl border border-slate-200/80 bg-chalk/60 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-spark">
                          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{project.subject || "Research Project"}</span>
                          {project.mentorshipProgram && (
                            <span className="rounded-full bg-lavender px-2 py-0.5 text-[11px] font-semibold text-deep">
                              {project.mentorshipProgram}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-lg font-bold text-ink">
                          {project.title}
                        </h3>
                        {project.role && (
                          <p className="text-xs font-medium text-slate-600">
                            {project.role}
                          </p>
                        )}
                      </div>

                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-spark hover:border-spark transition-colors"
                        >
                          <span>Open project</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-ink">
                      {project.summary}
                    </p>

                    {project.outcomes && (
                      <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-medium text-deep ring-1 ring-spark/10">
                        <strong className="font-semibold">Outcomes:</strong>{" "}
                        {project.outcomes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                No research projects listed yet.
              </p>
            )}
          </section>

          {/* External Links */}
          {student.links.length > 0 && (
            <section className="mt-7 border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Links
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {student.links.map((link, idx) => (
                  <li key={`${link.url}-${idx}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-spark hover:border-spark hover:bg-lavender transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
