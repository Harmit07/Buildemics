import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed-data";
import { rankPublicProfiles } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await seedDatabase(false);

    const url = new URL(request.url);
    const q = url.searchParams.get("q") ?? "";
    const skill = url.searchParams.get("skill") ?? "";
    const subject = url.searchParams.get("subject") ?? "";
    const grade = url.searchParams.get("grade") ?? "";
    const featuredOnly = url.searchParams.get("featured") === "1" || url.searchParams.get("featured") === "true";

    const rawProfiles = await prisma.studentProfile.findMany({
      where: {
        consentGiven: true,
        isPublished: true,
      },
      include: {
        user: { select: { email: true } },
      },
      orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
    });

    const students = await rankPublicProfiles(rawProfiles, {
      q,
      skill,
      subject,
      grade,
      featuredOnly,
    });

    return NextResponse.json({
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Directory API error:", error);
    return NextResponse.json(
      { error: "Unable to load public directory." },
      { status: 500 }
    );
  }
}
