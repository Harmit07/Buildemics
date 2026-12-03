import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminConsole } from "@/components/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/profile");
  }

  const rows = await prisma.studentProfile.findMany({
    include: { user: { select: { email: true } } },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { fullName: "asc" }],
  });

  return (
    <AdminConsole
      initialStudents={rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        fullName: r.fullName,
        email: r.user.email,
        school: r.school,
        grade: r.grade,
        consentGiven: r.consentGiven,
        isPublished: r.isPublished,
        isBuildemicsResearcher: r.isBuildemicsResearcher,
        researcherCohort: r.researcherCohort,
      }))}
    />
  );
}
