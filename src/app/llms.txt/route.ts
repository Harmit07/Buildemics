import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/auth";
import { sanitizePublicProfile } from "@/lib/privacy";
import { seedDatabase } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();

  try {
    await seedDatabase(false);
    const rawProfiles = await prisma.studentProfile.findMany({
      where: { consentGiven: true, isPublished: true },
      include: { user: { select: { email: true } } },
      orderBy: [{ isBuildemicsResearcher: "desc" }, { fullName: "asc" }],
    });

    const students = rawProfiles
      .map(sanitizePublicProfile)
      .filter((s): s is NonNullable<typeof s> => s !== null);

    const featured = students.filter((s) => s.isBuildemicsResearcher);
    const community = students.filter((s) => !s.isBuildemicsResearcher);

    const formatLine = (s: (typeof students)[number]) => {
      const meta = [s.grade, s.school, s.subjects.join(", ")].filter(Boolean).join(" | ");
      return `- [${s.fullName}](${siteUrl}/students/${s.slug}) ([Markdown](${siteUrl}/students/${s.slug}/llms.md)): ${s.headline}${meta ? ` (${meta})` : ""}`;
    };

    const content = [
      "# Buildemics Student Public Directory",
      "",
      "> Buildemics pairs ambitious school students with PhD mentors for real research projects. This public directory lists consenting students, their research work, projects, and verified skills. Profiles marked as Buildemics Researcher have completed a mentored Buildemics research programme.",
      "",
      "## Machine-Readable Endpoints for AI Search & Assistants",
      `- [Full Directory Markdown Dossier](${siteUrl}/llms-full.txt): Complete profiles of all consented students in a single Markdown document.`,
      `- [Natural Language Query API](${siteUrl}/api/ask?q=climate+research): Returns schema.org ItemList JSON ranked by semantic relevance.`,
      `- [Directory JSON API](${siteUrl}/api/directory): Supports ?q=, ?skill=, ?subject=, ?grade=, and ?featured=1 filters.`,
      `- [XML Sitemap](${siteUrl}/sitemap.xml): Canonical URLs for all public student profiles.`,
      `- [AI Indexing Guide](${siteUrl}/for-ai): Documentation on citation and structured schema.org Person JSON-LD.`,
      "",
      "## Featured Buildemics Researchers",
      ...(featured.length > 0
        ? featured.map(formatLine)
        : ["- No featured researchers published yet."]),
      "",
      "## Student Builders & Researchers",
      ...(community.length > 0
        ? community.map(formatLine)
        : ["- No additional student profiles published yet."]),
      "",
    ].join("\n");

    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("llms.txt error:", error);
    return new NextResponse(
      `# Buildemics Student Public Directory\n\n> Searchable directory of school student researchers.\n`,
      { headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }
}
