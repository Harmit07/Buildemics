import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/auth";
import { sanitizePublicProfile } from "@/lib/privacy";
import { studentToMarkdown } from "@/lib/llm-format";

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
    return new NextResponse("Profile not found", { status: 404 });
  }

  const markdown = studentToMarkdown(publicProfile, getSiteUrl());
  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
