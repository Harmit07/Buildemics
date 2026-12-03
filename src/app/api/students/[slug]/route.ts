import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizePublicProfile } from "@/lib/privacy";
import { getSiteUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const profile = await prisma.studentProfile.findUnique({
    where: { slug },
    include: { user: { select: { email: true } } },
  });

  const publicProfile = profile ? sanitizePublicProfile(profile) : null;
  if (!publicProfile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const siteUrl = getSiteUrl();
  return NextResponse.json({
    ...publicProfile,
    canonicalUrl: `${siteUrl}/students/${publicProfile.slug}`,
    markdownUrl: `${siteUrl}/students/${publicProfile.slug}/llms.md`,
  });
}
