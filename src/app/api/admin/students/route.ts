import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const students = await prisma.studentProfile.findMany({
    include: {
      user: { select: { email: true, role: true } },
    },
    orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ students });
}
