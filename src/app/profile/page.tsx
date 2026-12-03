import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureUniqueSlug } from "@/lib/slug";
import type { ResearchProject, StudentLink } from "@/lib/types";
import { ProfileStudio } from "@/components/ProfileStudio";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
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

  const researchProjects = Array.isArray(profile.researchProjects)
    ? (profile.researchProjects as unknown as ResearchProject[])
    : [];
  const links = Array.isArray(profile.links)
    ? (profile.links as unknown as StudentLink[])
    : [];

  return (
    <ProfileStudio
      user={user}
      initialProfile={{
        id: profile.id,
        slug: profile.slug,
        fullName: profile.fullName,
        school: profile.school,
        grade: profile.grade,
        location: profile.location,
        headline: profile.headline,
        bio: profile.bio,
        skills: profile.skills,
        subjects: profile.subjects,
        researchProjects,
        links,
        consentGiven: profile.consentGiven,
        isPublished: profile.isPublished,
        isBuildemicsResearcher: profile.isBuildemicsResearcher,
        researcherCohort: profile.researcherCohort,
        hideSchool: profile.hideSchool,
        hideGrade: profile.hideGrade,
        hideEmail: profile.hideEmail,
        hideLinks: profile.hideLinks,
        aiModelUsed: profile.aiModelUsed,
        rawProjectsInput: profile.rawProjectsInput,
      }}
    />
  );
}
