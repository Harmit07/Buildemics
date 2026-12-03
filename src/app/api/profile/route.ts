import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUniqueSlug } from "@/lib/slug";
import { buildSearchText } from "@/lib/privacy";
import { computeTextEmbedding } from "@/lib/search";

const projectSchema = z.object({
  title: z.string().trim().min(1, "Project title is required.").max(160),
  summary: z.string().trim().min(1, "Project summary is required.").max(1000),
  subject: z.string().trim().max(80).default("Interdisciplinary Research"),
  role: z.string().trim().max(100).default("Student Researcher"),
  mentorshipProgram: z.string().trim().max(120).optional().default(""),
  outcomes: z.string().trim().max(260).optional().default(""),
  url: z.string().trim().max(300).optional().default(""),
});

const linkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().url("Please enter a valid URL starting with http:// or https://").max(300),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  school: z.string().trim().max(140).default(""),
  grade: z.string().trim().max(40).default(""),
  location: z.string().trim().max(100).default(""),
  headline: z.string().trim().max(180).default(""),
  bio: z.string().trim().max(1000).default(""),
  skills: z.array(z.string().trim().min(1).max(50)).max(25).default([]),
  subjects: z.array(z.string().trim().min(1).max(60)).max(10).default([]),
  researchProjects: z.array(projectSchema).max(12).default([]),
  links: z.array(linkSchema).max(12).default([]),
  consentGiven: z.boolean(),
  isPublished: z.boolean(),
  hideSchool: z.boolean().default(false),
  hideGrade: z.boolean().default(false),
  hideEmail: z.boolean().default(true),
  hideLinks: z.boolean().default(false),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let profile = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
  });

  if (!profile) {
    const slug = await ensureUniqueSlug(user.name);
    profile = await prisma.studentProfile.create({
      data: {
        userId: user.id,
        slug,
        fullName: user.name,
        consentGiven: false,
        isPublished: false,
        hideEmail: true,
      },
    });
  }

  return NextResponse.json({
    user,
    profile,
  });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Hard enforce: cannot publish without explicit consent
    const effectivePublished = data.consentGiven ? data.isPublished : false;

    const existing = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });

    const slug =
      existing && existing.fullName === data.fullName
        ? existing.slug
        : await ensureUniqueSlug(data.fullName, existing?.id);

    const searchText = data.consentGiven
      ? buildSearchText({
          fullName: data.fullName,
          school: data.school,
          grade: data.grade,
          location: data.location,
          headline: data.headline,
          bio: data.bio,
          skills: data.skills,
          subjects: data.subjects,
          researchProjects: data.researchProjects,
          isBuildemicsResearcher: existing?.isBuildemicsResearcher ?? false,
          hideSchool: data.hideSchool,
          hideGrade: data.hideGrade,
        })
      : "";

    const embedding =
      effectivePublished && searchText ? await computeTextEmbedding(searchText) : [];

    const consentChanged = existing?.consentGiven !== data.consentGiven;

    const updated = await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: {
        slug,
        fullName: data.fullName,
        school: data.school,
        grade: data.grade,
        location: data.location,
        headline: data.headline,
        bio: data.bio,
        skills: Array.from(new Set(data.skills)),
        subjects: Array.from(new Set(data.subjects)),
        researchProjects: data.researchProjects as unknown as object,
        links: data.links as unknown as object,
        consentGiven: data.consentGiven,
        consentUpdatedAt: consentChanged ? new Date() : existing?.consentUpdatedAt,
        isPublished: effectivePublished,
        hideSchool: data.hideSchool,
        hideGrade: data.hideGrade,
        hideEmail: data.hideEmail,
        hideLinks: data.hideLinks,
        searchText,
        embedding,
      },
      create: {
        userId: user.id,
        slug,
        fullName: data.fullName,
        school: data.school,
        grade: data.grade,
        location: data.location,
        headline: data.headline,
        bio: data.bio,
        skills: Array.from(new Set(data.skills)),
        subjects: Array.from(new Set(data.subjects)),
        researchProjects: data.researchProjects as unknown as object,
        links: data.links as unknown as object,
        consentGiven: data.consentGiven,
        consentUpdatedAt: data.consentGiven ? new Date() : null,
        isPublished: effectivePublished,
        hideSchool: data.hideSchool,
        hideGrade: data.hideGrade,
        hideEmail: data.hideEmail,
        hideLinks: data.hideLinks,
        searchText,
        embedding,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { name: data.fullName },
    });

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("Save profile error:", error);
    return NextResponse.json(
      { error: "Unable to save profile right now." },
      { status: 500 }
    );
  }
}
