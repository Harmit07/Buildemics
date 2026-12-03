import type { StudentProfile, User } from "@prisma/client";
import { sanitizePublicProfile } from "./privacy";
import type { PublicStudentSearchResult } from "./types";

const SEMANTIC_CONCEPT_MAP: Record<string, string[]> = {
  climate: [
    "warming",
    "carbon",
    "emissions",
    "sustainability",
    "heat",
    "solar",
    "microgrid",
    "agroforestry",
    "coral",
    "bleaching",
    "ocean",
    "environmental",
    "ecology",
    "walkability",
    "renewable",
    "satellite",
    "landsat",
  ],
  environment: ["climate", "sustainability", "ecology", "carbon", "coral", "soil", "solar"],
  medical: ["healthcare", "biomedical", "retinopathy", "clinical", "diagnostics", "disease", "dengue", "crispr"],
  healthcare: ["medical", "biomedical", "diagnostics", "retinopathy", "clinical", "dengue", "accessibility"],
  biology: ["biotechnology", "crispr", "rna", "genome", "bioinformatics", "microbiome", "life sciences", "ecology"],
  ai: ["machine learning", "deep learning", "neural", "gnn", "transformer", "computer vision", "whisper", "xgboost"],
  economics: ["finance", "micro-credit", "upi", "policy", "econometrics", "agent-based", "commuter"],
  space: ["astrophysics", "exoplanet", "tess", "photometry", "astronomy", "bayesian"],
  robotics: ["hardware", "esp32", "buoy", "hydrophone", "raspberry pi", "sensor", "embedded"],
  education: ["edtech", "dyslexia", "reading", "phoneme", "school", "accessibility"],
};

export async function computeTextEmbedding(text: string): Promise<number[]> {
  const input = text.trim().slice(0, 6000);
  if (!input) return [];

  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openrouterKey) {
    const configured = process.env.OPENROUTER_EMBEDDING_MODEL?.trim();
    const models = Array.from(
      new Set([
        ...(configured ? [configured] : []),
        "openai/text-embedding-3-small",
        "nvidia/nemotron-3.5-embed-1b:free",
      ])
    );
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

    for (const model of models) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/embeddings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openrouterKey}`,
            "HTTP-Referer": siteUrl,
            "X-Title": "Buildemics Student Directory",
          },
          body: JSON.stringify({ model, input }),
        });
        if (res.ok) {
          const json = (await res.json()) as { data?: Array<{ embedding?: number[] }> };
          if (Array.isArray(json.data?.[0]?.embedding)) {
            return json.data[0].embedding;
          }
        }
      } catch {
        // Try next candidate or fall back gracefully
      }
    }
  }

  return [];
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "for",
  "who",
  "did",
  "with",
  "in",
  "on",
  "of",
  "to",
  "students",
  "student",
  "research",
  "project",
  "projects",
  "built",
  "build",
  "using",
]);

export function expandSemanticTerms(query: string): {
  directTerms: string[];
  expandedTerms: string[];
} {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s\-+]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const expanded = new Set<string>();
  for (const token of tokens) {
    for (const [concept, synonyms] of Object.entries(SEMANTIC_CONCEPT_MAP)) {
      if (token.includes(concept) || concept.includes(token) || synonyms.includes(token)) {
        expanded.add(concept);
        for (const syn of synonyms) expanded.add(syn);
      }
    }
  }

  for (const t of tokens) expanded.delete(t);

  return {
    directTerms: Array.from(new Set(tokens)),
    expandedTerms: Array.from(expanded),
  };
}

export interface SearchFilterOptions {
  q?: string;
  skill?: string;
  subject?: string;
  grade?: string;
  featuredOnly?: boolean;
}

export async function rankPublicProfiles(
  profiles: Array<StudentProfile & { user?: Pick<User, "email"> | null }>,
  options: SearchFilterOptions
): Promise<PublicStudentSearchResult[]> {
  const q = options.q?.trim() ?? "";
  const skillFilter = options.skill?.trim().toLowerCase() ?? "";
  const subjectFilter = options.subject?.trim().toLowerCase() ?? "";
  const gradeFilter = options.grade?.trim().toLowerCase() ?? "";

  // Only compute query embedding if query is present AND at least one profile has embeddings
  const hasStoredEmbeddings = profiles.some((p) => p.embedding.length > 0);
  const queryEmbedding = q && hasStoredEmbeddings ? await computeTextEmbedding(q) : [];

  const { directTerms, expandedTerms } = expandSemanticTerms(q);

  const results: Array<{ item: PublicStudentSearchResult; score: number }> = [];

  for (const raw of profiles) {
    const sanitized = sanitizePublicProfile(raw);
    if (!sanitized) continue;

    if (options.featuredOnly && !sanitized.isBuildemicsResearcher) continue;

    if (
      skillFilter &&
      !sanitized.skills.some((s) => s.toLowerCase().includes(skillFilter))
    ) {
      continue;
    }

    if (
      subjectFilter &&
      !sanitized.subjects.some((s) => s.toLowerCase().includes(subjectFilter)) &&
      !sanitized.researchProjects.some((p) => p.subject.toLowerCase().includes(subjectFilter))
    ) {
      continue;
    }

    if (
      gradeFilter &&
      (!sanitized.grade || sanitized.grade.toLowerCase() !== gradeFilter)
    ) {
      continue;
    }

    if (!q) {
      results.push({
        item: sanitized,
        score: sanitized.isBuildemicsResearcher ? 100 : 10,
      });
      continue;
    }

    const haystack = [
      sanitized.fullName,
      sanitized.school ?? "",
      sanitized.grade ?? "",
      sanitized.headline,
      sanitized.bio,
      sanitized.skills.join(" "),
      sanitized.subjects.join(" "),
      sanitized.researchProjects
        .map((p) => `${p.title} ${p.subject} ${p.summary} ${p.outcomes ?? ""}`)
        .join(" "),
    ]
      .join(" ")
      .toLowerCase();

    const matchesTerm = (term: string) => {
      if (term.length <= 3) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`\\b${escaped}\\b`, "i").test(haystack);
      }
      return haystack.includes(term);
    };

    const matchedDirect = directTerms.filter(matchesTerm);
    const matchedSemantic = expandedTerms.filter(matchesTerm);

    const vectorScore =
      queryEmbedding.length > 0 && raw.embedding.length === queryEmbedding.length
        ? Math.max(0, cosineSimilarity(queryEmbedding, raw.embedding))
        : 0;

    // Exact phrase bonus
    const phraseBonus = haystack.includes(q.toLowerCase()) ? 0.35 : 0;
    const directScore =
      directTerms.length > 0 ? (matchedDirect.length / directTerms.length) * 0.55 : 0;
    const semanticScore = Math.min(0.45, matchedSemantic.length * 0.12);
    const totalRelevance = Math.min(1, vectorScore * 0.65 + directScore + semanticScore + phraseBonus);

    if (totalRelevance < 0.1) continue;

    const reasons: string[] = [];
    if (matchedDirect.length > 0) {
      reasons.push(`Matches "${matchedDirect.slice(0, 3).join(", ")}"`);
    }
    if (matchedSemantic.length > 0) {
      reasons.push(`Related to ${matchedSemantic.slice(0, 3).join(", ")}`);
    }
    if (vectorScore > 0.45 && reasons.length === 0) {
      reasons.push("High semantic profile similarity");
    }

    // Small featured tie-breaker (+0.04) so Buildemics Researchers edge ahead among equal matches
    const sortScore = totalRelevance + (sanitized.isBuildemicsResearcher ? 0.04 : 0);

    results.push({
      item: {
        ...sanitized,
        matchScore: Math.round(totalRelevance * 100),
        matchReason: reasons.join(" · ") || "Profile match",
      },
      score: sortScore,
    });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.item.isBuildemicsResearcher !== b.item.isBuildemicsResearcher) {
      return a.item.isBuildemicsResearcher ? -1 : 1;
    }
    return a.item.fullName.localeCompare(b.item.fullName);
  });

  return results.map((r) => r.item);
}
