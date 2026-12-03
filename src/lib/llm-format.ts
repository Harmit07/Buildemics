import type { PublicStudentProfile } from "./types";

export function studentToJsonLd(student: PublicStudentProfile, siteUrl: string) {
  const canonicalUrl = `${siteUrl}/students/${student.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${canonicalUrl}#person`,
    name: student.fullName,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    description: student.headline || student.bio,
    ...(student.email ? { email: student.email } : {}),
    ...(student.school
      ? {
          affiliation: {
            "@type": "EducationalOrganization",
            name: student.school,
          },
        }
      : {}),
    ...(student.location
      ? {
          homeLocation: {
            "@type": "Place",
            name: student.location,
          },
        }
      : {}),
    knowsAbout: Array.from(new Set([...student.subjects, ...student.skills])),
    ...(student.isBuildemicsResearcher
      ? {
          award: student.researcherCohort
            ? `Buildemics Researcher (${student.researcherCohort})`
            : "Buildemics Researcher",
        }
      : {}),
    ...(student.links.length > 0
      ? { sameAs: student.links.map((l) => l.url) }
      : {}),
    ...(student.researchProjects.length > 0
      ? {
          hasPart: student.researchProjects.map((project) => ({
            "@type": "CreativeWork",
            name: project.title,
            description: project.summary,
            about: project.subject,
            ...(project.url ? { url: project.url } : {}),
          })),
        }
      : {}),
  };
}

export function directoryToJsonLd(
  students: PublicStudentProfile[],
  siteUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Buildemics Student Public Directory",
    description:
      "Searchable public directory of school students building real research projects with PhD mentors through Buildemics.",
    url: siteUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: students.length,
      itemListElement: students.map((student, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/students/${student.slug}`,
        name: student.fullName,
      })),
    },
  };
}

export function studentToMarkdown(
  student: PublicStudentProfile,
  siteUrl: string
): string {
  const canonicalUrl = `${siteUrl}/students/${student.slug}`;
  const lines: string[] = [];

  lines.push(`# ${student.fullName}`);
  lines.push("");

  if (student.headline) {
    lines.push(`> ${student.headline}`);
    lines.push("");
  }

  lines.push(`- **Profile URL**: ${canonicalUrl}`);
  lines.push(`- **JSON API**: ${siteUrl}/api/students/${student.slug}`);
  if (student.isBuildemicsResearcher) {
    lines.push(
      `- **Status**: Buildemics Researcher${student.researcherCohort ? ` (${student.researcherCohort})` : ""}`
    );
  }
  if (student.school) lines.push(`- **School**: ${student.school}`);
  if (student.grade) lines.push(`- **Grade**: ${student.grade}`);
  if (student.location) lines.push(`- **Location**: ${student.location}`);
  if (student.email) lines.push(`- **Contact**: ${student.email}`);
  lines.push("");

  if (student.bio) {
    lines.push("## About");
    lines.push(student.bio);
    lines.push("");
  }

  if (student.subjects.length > 0) {
    lines.push("## Research Subjects");
    lines.push(student.subjects.map((s) => `- ${s}`).join("\n"));
    lines.push("");
  }

  if (student.skills.length > 0) {
    lines.push("## Skills & Tools");
    lines.push(student.skills.join(", "));
    lines.push("");
  }

  if (student.researchProjects.length > 0) {
    lines.push("## Research & Projects");
    for (const p of student.researchProjects) {
      lines.push(`### ${p.title}`);
      lines.push(`- **Subject**: ${p.subject}`);
      if (p.role) lines.push(`- **Role**: ${p.role}`);
      if (p.mentorshipProgram) {
        lines.push(`- **Programme**: ${p.mentorshipProgram}`);
      }
      lines.push("");
      lines.push(p.summary);
      if (p.outcomes) {
        lines.push("");
        lines.push(`**Outcomes**: ${p.outcomes}`);
      }
      if (p.url) {
        lines.push("");
        lines.push(`**Link**: ${p.url}`);
      }
      lines.push("");
    }
  }

  if (student.links.length > 0) {
    lines.push("## Links");
    for (const l of student.links) {
      lines.push(`- [${l.label}](${l.url})`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}
