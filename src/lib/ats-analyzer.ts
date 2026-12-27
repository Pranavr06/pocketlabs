export interface AtsCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface AtsAnalysisResult {
  score: number;
  wordCount: number;
  email: string | null;
  phone: string | null;
  linksFound: string[];
  sections: AtsCheckItem[];
  warnings: string[];
  bulletCount: number;
  quantifiedBulletCount: number;
  quantifiedRatio: number;
  actionVerbsFound: string[];
  keywordMatch: {
    matched: string[];
    missing: string[];
    percent: number;
  } | null;
}

const ACTION_VERBS = [
  "built", "engineered", "designed", "implemented", "architected", "optimized",
  "reduced", "increased", "automated", "launched", "developed", "led", "scaled",
  "migrated", "refactored", "deployed", "integrated", "tested", "debugged", "created",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "will", "have",
  "are", "you", "our", "not", "but", "all", "can", "was", "were", "has", "had",
  "into", "more", "about", "what", "when", "where", "which", "while", "who",
  "their", "they", "them", "been", "being", "than", "then", "also", "such",
  "work", "role", "team", "experience", "years", "year", "using", "strong",
  "skills", "ability", "required", "preferred", "plus", "including", "across",
  "working", "build", "building", "help", "make", "good", "great", "other",
  "well", "must", "should", "able", "like", "need", "needs", "company",
  "position", "candidate", "responsibilities", "qualifications", "job",
]);

function extractKeywords(text: string): string[] {
  const counts = new Map<string, number>();
  const matches = text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) ?? [];
  for (const raw of matches) {
    const token = raw.replace(/[.,]+$/, "");
    if (token.length < 3 || STOP_WORDS.has(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 28)
    .map(([word]) => word);
}

export function analyzeResumeText(
  resumeText: string,
  jobDescription = "",
  multiColumnSuspected = false
): AtsAnalysisResult {
  const cleaned = resumeText.replace(/\s+/g, " ").trim();
  const lower = cleaned.toLowerCase();
  const words = cleaned ? cleaned.split(/\s+/) : [];
  const wordCount = words.length;

  const emailMatch = cleaned.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = cleaned.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/
  );

  const linkMatches =
    cleaned.match(
      /(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com|gitlab\.com|portfolio)[^\s,)]*/gi
    ) ?? [];
  const linksFound = Array.from(new Set(linkMatches));

  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const bulletLines = lines.filter((l) => /^[-•*▪◦]/.test(l));
  const quantifiedBulletCount = bulletLines.filter((l) =>
    /\d+%|\$\d+|\d+x|\d+\+|\b\d{2,}\b/i.test(l)
  ).length;
  const bulletCount = bulletLines.length;
  const quantifiedRatio =
    bulletCount > 0 ? Math.round((quantifiedBulletCount / bulletCount) * 100) : 0;

  const actionVerbsFound = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, "i").test(lower)
  );

  const sectionPatterns: { label: string; regex: RegExp; detail: string }[] = [
    {
      label: "Summary / Objective",
      regex: /\b(summary|objective|profile|about)\b/i,
      detail: "Helps recruiters and parsers identify your target role quickly.",
    },
    {
      label: "Experience / Internships",
      regex: /\b(experience|employment|work history|internships?)\b/i,
      detail: "Core section used for timeline and seniority extraction.",
    },
    {
      label: "Projects",
      regex: /\b(projects?|personal projects?|academic projects?)\b/i,
      detail: "Crucial for engineering students and early-career candidates.",
    },
    {
      label: "Skills",
      regex: /\b(skills?|technical skills?|technologies|tech stack)\b/i,
      detail: "Primary source for ATS keyword indexing.",
    },
    {
      label: "Education",
      regex: /\b(education|university|college|b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|degree)\b/i,
      detail: "Checked for degree, major, and graduation year.",
    },
  ];

  const sections: AtsCheckItem[] = sectionPatterns.map((item) => ({
    label: item.label,
    passed: item.regex.test(lower),
    detail: item.detail,
  }));

  const warnings: string[] = [];
  if (multiColumnSuspected) {
    warnings.push(
      "2-column layout detected in PDF coordinates — legacy ATS parsers may interleave left and right columns out of order."
    );
  }
  if (wordCount < 150) {
    warnings.push(
      "Very little extractable text detected (<150 words). Your PDF may be scanned or image-based."
    );
  }
  if (wordCount > 1100) {
    warnings.push(
      "Resume exceeds ~1,100 words. Consider trimming older details to keep it scannable."
    );
  }
  if (!emailMatch) warnings.push("No email address detected in extracted text.");
  if (!phoneMatch) warnings.push("No phone number detected in extracted text.");
  if (bulletCount > 0 && quantifiedRatio < 35) {
    warnings.push(
      `Only ${quantifiedRatio}% of bullet points contain numbers/metrics. Aim for 40%+ quantified impact.`
    );
  }

  let keywordMatch: AtsAnalysisResult["keywordMatch"] = null;
  if (jobDescription.trim().length > 20) {
    const jdKeywords = extractKeywords(jobDescription);
    const matched = jdKeywords.filter((kw) => lower.includes(kw));
    const missing = jdKeywords.filter((kw) => !lower.includes(kw));
    const percent =
      jdKeywords.length > 0 ? Math.round((matched.length / jdKeywords.length) * 100) : 0;
    keywordMatch = { matched, missing, percent };
  }

  let score = 0;
  const passedSections = sections.filter((s) => s.passed).length;
  score += Math.round((passedSections / sections.length) * 35);
  if (emailMatch) score += 10;
  if (phoneMatch) score += 10;
  if (linksFound.length > 0) score += 10;
  if (wordCount >= 220 && wordCount <= 950) score += 15;
  else if (wordCount >= 150) score += 8;
  if (actionVerbsFound.length >= 4) score += 10;
  if (!multiColumnSuspected) score += 10;

  if (keywordMatch) {
    score = Math.round(score * 0.8 + keywordMatch.percent * 0.2);
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    wordCount,
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0] : null,
    linksFound,
    sections,
    warnings,
    bulletCount,
    quantifiedBulletCount,
    quantifiedRatio,
    actionVerbsFound,
    keywordMatch,
  };
}
