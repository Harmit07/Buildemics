import { z } from "zod";
import type { ExtractedProfilePayload } from "./types";

const researchProjectSchema = z.object({
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(800),
  subject: z.string().trim().max(80).default("Interdisciplinary Research"),
  role: z.string().trim().max(100).default("Student Researcher"),
  mentorshipProgram: z.string().trim().max(120).optional().default(""),
  outcomes: z.string().trim().max(240).optional().default(""),
  url: z.string().trim().max(300).optional().default(""),
});

const studentLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().url().max(300),
});

export const extractedProfileSchema = z.object({
  fullName: z.string().trim().max(100).default(""),
  school: z.string().trim().max(140).default(""),
  grade: z.string().trim().max(40).default(""),
  location: z.string().trim().max(100).default(""),
  headline: z.string().trim().max(180).default(""),
  bio: z.string().trim().max(700).default(""),
  skills: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  subjects: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
  researchProjects: z.array(researchProjectSchema).max(10).default([]),
  links: z.array(studentLinkSchema).max(10).default([]),
});

function buildSystemPrompt(): string {
  return `You are an expert academic profile structuring assistant for Buildemics (a platform pairing school students with PhD mentors for real research projects).
Read the student's uploaded resume text (which may be messy, have broken line wraps, bullet artifacts, or shorthand) and any uploaded project descriptions/links/files.
Extract and synthesize a clean, accurate, structured student profile in JSON with these exact keys:
{
  "fullName": string,
  "school": string (school, high school, academy, or university/college name if stated, else ""),
  "grade": string (normalize high school grades to "Grade 9", "Grade 10", "Grade 11", "Grade 12"; if college/university or other, use degree/year e.g. "B.Tech CS" or ""; empty string if unknown),
  "location": string (city/country if stated, else ""),
  "headline": string (one crisp academic & builder headline, max 120 chars),
  "bio": string (2-3 sentence third-person or first-person academic summary grounded strictly in the uploads),
  "skills": string[] (up to 12 concise technical/research skills),
  "subjects": string[] (up to 4 broad research subjects, e.g. "Data Science & AI", "Climate Science", "Life Sciences", "Biotechnology", "Economics & Management", "Robotics & Hardware", "Astrophysics & Physics", "Urban Sustainability", "Civil & Environmental Engineering", "Education Technology"),
  "researchProjects": [
    {
      "title": string,
      "summary": string (clear 1-3 sentence description of problem, method, and work done),
      "subject": string,
      "role": string,
      "mentorshipProgram": string (optional, e.g. "Buildemics 10-Week Research Programme" if mentioned),
      "outcomes": string (optional metrics, papers, awards, or results),
      "url": string (optional valid URL if present in input, else "")
    }
  ],
  "links": [
    { "label": string (e.g. "GitHub", "Portfolio", "Paper", "LinkedIn"), "url": string }
  ]
}

Rules:
- Never return null for any field — always use "" for missing strings and [] for missing arrays.
- Never fabricate schools, grades, awards, metrics, or URLs that are not supported by the input.
- Deduplicate overlapping projects mentioned in both the resume and the project notes.
- Clean up messy PDF text (broken words, bullet symbols, ALL CAPS headings).
- Return ONLY valid JSON matching the schema above.`;
}

function normalizeGrade(raw: string): string {
  const match = raw.match(/(?:grade|class|std\.?)\s*(9|10|11|12|ix|x|xi|xii)\b/i);
  if (!match) return "";
  const val = match[1].toUpperCase();
  const map: Record<string, string> = {
    "9": "Grade 9",
    IX: "Grade 9",
    "10": "Grade 10",
    X: "Grade 10",
    "11": "Grade 11",
    XI: "Grade 11",
    "12": "Grade 12",
    XII: "Grade 12",
  };
  return map[val] ?? `Grade ${val}`;
}

const KNOWN_SKILLS = [
  "Python",
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "PyTorch",
  "TensorFlow",
  "Scikit-learn",
  "Pandas",
  "NumPy",
  "R",
  "SQL",
  "PostgreSQL",
  "Prisma",
  "C++",
  "Java",
  "GIS",
  "QGIS",
  "Google Earth Engine",
  "Remote Sensing",
  "Bioinformatics",
  "Biopython",
  "CRISPR",
  "LaTeX",
  "Machine Learning",
  "Deep Learning",
  "Computer Vision",
  "NLP",
  "Data Analysis",
  "Data Visualization",
  "Climate Modeling",
  "Statistical Modeling",
  "ESP32",
  "Arduino",
  "Raspberry Pi",
  "CAD",
  "MATLAB",
  "FastAPI",
  "Docker",
];

const SUBJECT_RULES: Array<{ subject: string; keywords: RegExp }> = [
  { subject: "Climate Science", keywords: /\b(climate|carbon|solar|heat island|emissions|sustainability|agroforestry|weather|coral|ocean|renewable)\b/i },
  { subject: "Data Science & AI", keywords: /\b(machine learning|deep learning|neural|ai|artificial intelligence|nlp|computer vision|transformer|data science|pytorch|tensorflow)\b/i },
  { subject: "Healthcare & Biomedical", keywords: /\b(medical|health|clinical|retinopathy|diagnosis|patient|hospital|biomedical|radiology|disease)\b/i },
  { subject: "Biotechnology", keywords: /\b(crispr|rna|dna|genome|bioinformatics|assay|protein|genetics|microbiome)\b/i },
  { subject: "Economics & Management", keywords: /\b(econom|finance|micro-credit|market|policy|supply chain|business|inequality)\b/i },
  { subject: "Robotics & Hardware", keywords: /\b(robot|arduino|esp32|sensor|buoy|embedded|drone|hardware|cad|iot)\b/i },
  { subject: "Astrophysics & Physics", keywords: /\b(exoplanet|astrophysics|astronomy|tess|quantum|physics|photometry|telescope)\b/i },
  { subject: "Education Technology", keywords: /\b(education|learning|classroom|dyslexia|edtech|literacy|curriculum)\b/i },
];

export function heuristicExtractProfile(
  combinedText: string,
  fallbackName = ""
): ExtractedProfilePayload {
  const lines = combinedText
    .split(/\n+/)
    .map((l) => l.replace(/^[•●▪*\-\s]+/, "").trim())
    .filter(Boolean);

  // Name guess: first short non-header line without URL/email
  const firstLine = lines.find(
    (l) =>
      l.length >= 3 &&
      l.length <= 50 &&
      !/@|https?:\/\/|resume|curriculum vitae|education|skills|projects/i.test(l)
  );
  const fullName = firstLine || fallbackName || "Student Researcher";

  // School guess
  const schoolLine = lines.find((l) =>
    /(school|academy|high|collegiate|vidyalaya|public school|international)/i.test(l)
  );
  const school = schoolLine
    ? schoolLine.replace(/\|.*$/, "").replace(/,?\s*(grade|class)\s*\w+.*$/i, "").trim().slice(0, 120)
    : "";

  const grade = normalizeGrade(combinedText);

  // URLs
  const urlMatches = Array.from(
    new Set(combinedText.match(/https?:\/\/[^\s),>\]"']+/g) ?? [])
  ).slice(0, 8);

  const links = urlMatches.map((url) => {
    const lower = url.toLowerCase();
    let label = "Project Link";
    if (lower.includes("github.com")) label = "GitHub";
    else if (lower.includes("linkedin.com")) label = "LinkedIn";
    else if (lower.includes("arxiv.org")) label = "arXiv";
    else if (lower.includes("scholar.google")) label = "Google Scholar";
    else if (lower.includes("youtube.com") || lower.includes("loom.com")) label = "Demo";
    return { label, url };
  });

  // Skills (word-boundary match so "R" or "Java" don't false-match inside words)
  const skills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^a-z0-9+])${escaped}(?:$|[^a-z0-9+])`, "i").test(
      combinedText
    );
  }).slice(0, 12);

  // Subjects
  const subjects = SUBJECT_RULES.filter((r) => r.keywords.test(combinedText))
    .map((r) => r.subject)
    .slice(0, 4);
  if (subjects.length === 0) {
    subjects.push("Interdisciplinary Research");
  }

  // Projects: capture meaningful multi-word sentences/bullets
  const projectCandidates = lines.filter(
    (l) =>
      l.length > 35 &&
      l.length < 360 &&
      l !== schoolLine &&
      !l.toLowerCase().startsWith("email") &&
      !l.toLowerCase().startsWith("phone")
  );

  const researchProjects = projectCandidates.slice(0, 3).map((line, index) => {
    const colonIdx = line.indexOf(":");
    const dashIdx = line.indexOf(" - ");
    let title = `Research Project ${index + 1}`;
    let summary = line;
    if (colonIdx > 4 && colonIdx < 80) {
      title = line.slice(0, colonIdx).trim();
      summary = line.slice(colonIdx + 1).trim() || line;
    } else if (dashIdx > 4 && dashIdx < 80) {
      title = line.slice(0, dashIdx).trim();
      summary = line.slice(dashIdx + 3).trim() || line;
    } else {
      title = line.split(/[.,;]/)[0].slice(0, 75).trim();
    }

    return {
      title,
      summary,
      subject: subjects[0] ?? "Interdisciplinary Research",
      role: "Student Researcher",
      mentorshipProgram: /buildemics/i.test(line) ? "Buildemics Research Programme" : "",
      outcomes: "",
      url: urlMatches[index] ?? "",
    };
  });

  const headline =
    researchProjects[0]?.title
      ? `${subjects[0]} student researcher — ${researchProjects[0].title}`.slice(0, 140)
      : `${grade || "High school"} student exploring ${subjects.join(" & ")}`;

  const bio =
    researchProjects.length > 0
      ? `Student researcher working in ${subjects.join(", ")}. Highlights include ${researchProjects
          .map((p) => p.title)
          .join("; ")}.`.slice(0, 450)
      : `High school student building projects across ${subjects.join(", ")}.`;

  return {
    fullName,
    school,
    grade,
    location: "",
    headline,
    bio,
    skills,
    subjects,
    researchProjects,
    links,
  };
}

function asStr(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function normalizeUrl(value: unknown): string {
  const raw = asStr(value, 300);
  if (!raw) return "";
  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : /^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(raw)
    ? `https://${raw}`
    : "";
  if (!candidate) return "";
  try {
    return new URL(candidate).toString();
  } catch {
    return "";
  }
}

export function cleanAndValidate(
  rawJson: unknown,
  fallbackText: string,
  fallbackName: string
): ExtractedProfilePayload {
  if (!rawJson || typeof rawJson !== "object" || Array.isArray(rawJson)) {
    return heuristicExtractProfile(fallbackText, fallbackName);
  }

  const obj = rawJson as Record<string, unknown>;

  const rawSkills = Array.isArray(obj.skills)
    ? obj.skills.map((s) => asStr(s, 50)).filter(Boolean)
    : [];
  const rawSubjects = Array.isArray(obj.subjects)
    ? obj.subjects.map((s) => asStr(s, 60)).filter(Boolean)
    : [];

  const rawProjects = Array.isArray(obj.researchProjects)
    ? obj.researchProjects
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
        .map((p) => ({
          title: asStr(p.title, 160),
          summary: asStr(p.summary, 800),
          subject: asStr(p.subject, 80) || "Interdisciplinary Research",
          role: asStr(p.role, 100) || "Student Researcher",
          mentorshipProgram: asStr(p.mentorshipProgram, 120),
          outcomes: asStr(p.outcomes, 240),
          url: normalizeUrl(p.url),
        }))
        .filter((p) => p.title && p.summary)
    : [];

  const rawLinks = Array.isArray(obj.links)
    ? obj.links
        .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === "object"))
        .map((l) => ({
          label: asStr(l.label, 60) || "Link",
          url: normalizeUrl(l.url),
        }))
        .filter((l) => Boolean(l.url))
    : [];

  const normalized = {
    fullName: asStr(obj.fullName, 100) || fallbackName || "Student Researcher",
    school: asStr(obj.school, 140),
    grade: asStr(obj.grade, 40),
    location: asStr(obj.location, 100),
    headline: asStr(obj.headline, 180),
    bio: asStr(obj.bio, 700),
    skills: Array.from(new Set(rawSkills)).slice(0, 20),
    subjects: Array.from(new Set(rawSubjects)).slice(0, 8),
    researchProjects: rawProjects.slice(0, 10),
    links: rawLinks.slice(0, 10),
  };

  const parsed = extractedProfileSchema.safeParse(normalized);
  if (parsed.success) {
    return parsed.data;
  }

  console.warn("Normalized profile still failed Zod validation:", parsed.error.issues);
  return heuristicExtractProfile(fallbackText, fallbackName);
}

function parseJsonLenient(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error("No valid JSON object found in model output");
  }
}

async function callOpenRouterModel(params: {
  apiKey: string;
  model: string;
  siteUrl: string;
  combined: string;
  useJsonMode: boolean;
}): Promise<{ ok: true; text: string; resolvedModel: string } | { ok: false; status: number; detail: string }> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
      "HTTP-Referer": params.siteUrl,
      "X-Title": "Buildemics Student Directory",
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.2,
      max_tokens: 1500,
      ...(params.useJsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: params.combined },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    return { ok: false, status: response.status, detail: detail.slice(0, 300) };
  }

  const data = (await response.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    return { ok: false, status: 502, detail: "Empty response from OpenRouter" };
  }
  return { ok: true, text, resolvedModel: data.model ?? params.model };
}

export async function extractStructuredProfileWithAI(params: {
  resumeText: string;
  projectsText: string;
  fallbackName?: string;
}): Promise<{ profile: ExtractedProfilePayload; modelUsed: string }> {
  const combined = [
    params.resumeText ? `=== UPLOADED RESUME TEXT ===\n${params.resumeText}` : "",
    params.projectsText ? `=== PROJECTS, LINKS & NOTES ===\n${params.projectsText}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 24000);

  const fallbackName = params.fallbackName ?? "";

  if (!combined.trim()) {
    return {
      profile: heuristicExtractProfile("", fallbackName),
      modelUsed: "heuristic-fallback",
    };
  }

  // Try OpenRouter API if OPENROUTER_API_KEY is configured
  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openrouterKey) {
    const configured = process.env.OPENROUTER_MODEL?.trim();
    const candidates = Array.from(
      new Set([
        ...(configured && configured !== "google/gemini-2.5-flash" ? [configured] : []),
        "google/gemini-2.5-flash-lite",
        "openai/gpt-4o-mini",
        "openrouter/free",
      ])
    );
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

    for (const model of candidates) {
      try {
        let result = await callOpenRouterModel({
          apiKey: openrouterKey,
          model,
          siteUrl,
          combined,
          useJsonMode: true,
        });

        // Some OpenRouter models reject response_format; retry without it
        if (!result.ok && (result.status === 400 || result.status === 404)) {
          result = await callOpenRouterModel({
            apiKey: openrouterKey,
            model,
            siteUrl,
            combined,
            useJsonMode: false,
          });
        }

        if (result.ok) {
          const json = parseJsonLenient(result.text);
          return {
            profile: cleanAndValidate(json, combined, fallbackName),
            modelUsed: `openrouter:${result.resolvedModel}`,
          };
        }

        console.warn(
          `OpenRouter extraction error (${model}) HTTP ${result.status}:`,
          result.detail
        );
      } catch (error) {
        console.warn(`OpenRouter extraction failed for ${model}:`, error);
      }
    }
  }

  // Deterministic heuristic parser fallback (works offline / without keys)
  return {
    profile: heuristicExtractProfile(combined, fallbackName),
    modelUsed: "heuristic-fallback",
  };
}
