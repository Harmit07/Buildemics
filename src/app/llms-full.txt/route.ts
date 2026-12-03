import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/auth";
import { sanitizePublicProfile } from "@/lib/privacy";
import { studentToMarkdown } from "@/lib/llm-format";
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

    const header = [
      "# Buildemics Student Public Directory — Full Corpus",
      "",
      `> ${students.length} consented student profiles indexed from ${siteUrl}.`,
      "",
      "---",
      "",
    ].join("\n");

    const body = students.map((s) => studentToMarkdown(s, siteUrl)).join("\n---\n\n");

    return new NextResponse(header + body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("llms-full.txt error:", error);
    return new NextResponse("# Buildemics Directory\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
