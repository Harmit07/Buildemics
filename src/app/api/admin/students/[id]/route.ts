import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  isBuildemicsResearcher: z.boolean(),
  researcherCohort: z.string().trim().max(80).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }

  const updated = await prisma.studentProfile.update({
    where: { id },
    data: {
      isBuildemicsResearcher: parsed.data.isBuildemicsResearcher,
      researcherCohort: parsed.data.isBuildemicsResearcher
        ? parsed.data.researcherCohort || "Buildemics Research Cohort"
        : null,
    },
  });

  return NextResponse.json({ student: updated });
}
