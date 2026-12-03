import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed-data";
import { rankPublicProfiles } from "@/lib/search";
import { getSiteUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * AI-agent friendly natural-language search endpoint returning schema.org ItemList JSON.
 * Inspired by zynd.ai's /ask endpoint for LLM assistants and search tools.
 */
export async function GET(request: Request) {
  try {
    await seedDatabase(false);
    const url = new URL(request.url);
    const q = url.searchParams.get("q") ?? "";
    const siteUrl = getSiteUrl();

    const rawProfiles = await prisma.studentProfile.findMany({
      where: { consentGiven: true, isPublished: true },
      include: { user: { select: { email: true } } },
    });

    const matches = await rankPublicProfiles(rawProfiles, { q });

    return NextResponse.json(
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: q
          ? `Buildemics Student Directory results for "${q}"`
          : "Buildemics Student Public Directory",
        url: `${siteUrl}/?q=${encodeURIComponent(q)}`,
        numberOfItems: matches.length,
        itemListElement: matches.map((student, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Person",
            name: student.fullName,
            url: `${siteUrl}/students/${student.slug}`,
            markdownUrl: `${siteUrl}/students/${student.slug}/llms.md`,
            description: student.headline || student.bio,
            knowsAbout: [...student.subjects, ...student.skills],
            ...(student.school
              ? { affiliation: { "@type": "EducationalOrganization", name: student.school } }
              : {}),
            ...(student.isBuildemicsResearcher
              ? { award: "Buildemics Researcher" }
              : {}),
            matchScore: student.matchScore ?? null,
            matchReason: student.matchReason ?? null,
          },
        })),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("/api/ask error:", error);
    return NextResponse.json(
      { error: "Unable to execute directory query." },
      { status: 500 }
    );
  }
}
