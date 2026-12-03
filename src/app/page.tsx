import { prisma } from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed-data";
import { rankPublicProfiles } from "@/lib/search";
import { directoryToJsonLd } from "@/lib/llm-format";
import { getSiteUrl } from "@/lib/auth";
import { DirectoryClient } from "@/components/DirectoryClient";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    subject?: string;
    skill?: string;
    grade?: string;
    featured?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const q = params.q ?? "";
  const subject = params.subject ?? "";
  const skill = params.skill ?? "";
  const grade = params.grade ?? "";
  const featured = params.featured === "1" || params.featured === "true";

  let rawProfiles: Awaited<ReturnType<typeof prisma.studentProfile.findMany>> = [];
  let dbUnavailable = false;

  try {
    await seedDatabase(false);
    rawProfiles = await prisma.studentProfile.findMany({
      where: {
        consentGiven: true,
        isPublished: true,
      },
      include: {
        user: { select: { email: true } },
      },
      orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
    });
  } catch (error) {
    console.error("Directory page DB error:", error);
    dbUnavailable = true;
  }

  // Extract filter facets across all consented public profiles
  const allPublic = await rankPublicProfiles(rawProfiles, {});
  const subjectsSet = new Set<string>();
  const skillsSet = new Set<string>();
  const gradesSet = new Set<string>();

  for (const s of allPublic) {
    s.subjects.forEach((sub) => subjectsSet.add(sub));
    s.researchProjects.forEach((p) => p.subject && subjectsSet.add(p.subject));
    s.skills.forEach((sk) => skillsSet.add(sk));
    if (s.grade) gradesSet.add(s.grade);
  }

  const filteredStudents = await rankPublicProfiles(rawProfiles, {
    q,
    subject,
    skill,
    grade,
    featuredOnly: featured,
  });

  const jsonLd = directoryToJsonLd(allPublic, getSiteUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {dbUnavailable && (
        <div
          role="alert"
          className="mx-auto mt-6 max-w-6xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6"
        >
          Database is not connected yet. Set <code className="font-mono font-semibold">DATABASE_URL</code> and run{" "}
          <code className="font-mono font-semibold">npx prisma db push && npm run db:seed</code> to load the student directory.
        </div>
      )}
      <DirectoryClient
        initialStudents={filteredStudents}
        facets={{
          subjects: Array.from(subjectsSet).sort(),
          skills: Array.from(skillsSet).sort(),
          grades: Array.from(gradesSet).sort(),
        }}
        initialFilters={{ q, subject, skill, grade, featured }}
      />
    </>
  );
}
