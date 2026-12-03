import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractUploadText } from "@/lib/pdf";
import { extractStructuredProfileWithAI } from "@/lib/ai";

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB per file

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const resumeFile = formData.get("resume");
    const projectFiles = formData.getAll("projectFiles");
    const projectsNotes = String(formData.get("projectsText") ?? "").trim();

    let resumeText = "";
    if (resumeFile instanceof File && resumeFile.size > 0) {
      if (resumeFile.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Resume file exceeds the 6 MB size limit." },
          { status: 400 }
        );
      }
      resumeText = await extractUploadText(resumeFile);
    }

    const projectFileTexts: string[] = [];
    for (const item of projectFiles) {
      if (item instanceof File && item.size > 0) {
        if (item.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: `Project file "${item.name}" exceeds the 6 MB limit.` },
            { status: 400 }
          );
        }
        const extracted = await extractUploadText(item);
        if (extracted) {
          projectFileTexts.push(`[File: ${item.name}]\n${extracted}`);
        }
      }
    }

    const combinedProjectsText = [projectsNotes, ...projectFileTexts]
      .filter(Boolean)
      .join("\n\n");

    if (!resumeText.trim() && !combinedProjectsText.trim()) {
      const uploadedResume = resumeFile instanceof File && resumeFile.size > 0;
      return NextResponse.json(
        {
          error: uploadedResume
            ? "No selectable text was found in this PDF (it may be an image-only scan). Please upload a text-selectable PDF or paste your details in the notes box."
            : "Please upload a PDF resume or add project descriptions, links, or files for AI to build your card.",
        },
        { status: 400 }
      );
    }

    const { profile, modelUsed } = await extractStructuredProfileWithAI({
      resumeText,
      projectsText: combinedProjectsText,
      fallbackName: user.name,
    });

    // Store raw inputs and draft fields privately; student still reviews & controls consent/publish
    const existing = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (existing) {
      await prisma.studentProfile.update({
        where: { userId: user.id },
        data: {
          rawResumeText: resumeText || undefined,
          rawProjectsInput: combinedProjectsText || undefined,
          aiModelUsed: modelUsed,
        },
      });
    }

    return NextResponse.json({
      extracted: profile,
      modelUsed,
      extractedTextPreview: {
        resumeChars: resumeText.length,
        projectsChars: combinedProjectsText.length,
      },
    });
  } catch (error) {
    console.error("AI extract error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to parse uploaded files. Please ensure PDFs contain selectable text or paste project notes directly.",
      },
      { status: 500 }
    );
  }
}
