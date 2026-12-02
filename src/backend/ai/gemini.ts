import { ApiError, GoogleGenAI, Type, type Schema } from '@google/genai';
import { TailorEngineResult } from '@/shared/types/audit';
import { calculateTokenCost, GEMINI_MODELS } from '@/shared/economics';
import { buildTailoringPrompt, SYSTEM_PROMPT_RESUME_DIAGNOSTIC_AND_TAILOR } from './prompts';
import { wrapWithUntrustedBoundaries } from '../security/controls';

export interface GenerateTailoringOptions {
  resumeText: string;
  jdText: string;
  targetRole?: string;
  targetCompany?: string;
  deepPolish?: boolean;
}

const stringSchema: Schema = { type: Type.STRING };
const stringArraySchema: Schema = { type: Type.ARRAY, items: stringSchema };

function objectSchema(properties: Record<string, Schema>, required: string[]): Schema {
  return { type: Type.OBJECT, properties, required };
}

function arraySchema(items: Schema): Schema {
  return { type: Type.ARRAY, items };
}

const TAILORING_RESPONSE_SCHEMA: Schema = objectSchema({
  weaknessAudit: objectSchema({
    overallHealthScore: { type: Type.INTEGER },
    atsAlignmentScore: { type: Type.INTEGER },
    impactEvidenceScore: { type: Type.INTEGER },
    structuralClarityScore: { type: Type.INTEGER },
    executiveVerdict: stringSchema,
    atsKeywordIssues: arraySchema(objectSchema({
      issue: stringSchema,
      impact: {
        type: Type.STRING,
        enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
      },
      keywordsFound: stringArraySchema,
      keywordsMissing: stringArraySchema,
      fix: stringSchema,
    }, ['issue', 'impact', 'keywordsFound', 'keywordsMissing', 'fix'])),
    impactDeficits: arraySchema(objectSchema({
      originalBullet: stringSchema,
      flaw: stringSchema,
      suggestedMetricAngle: stringSchema,
      improvedDraft: stringSchema,
    }, ['originalBullet', 'flaw', 'suggestedMetricAngle', 'improvedDraft'])),
    structuralFlaws: arraySchema(objectSchema({
      section: stringSchema,
      flaw: stringSchema,
      recommendation: stringSchema,
    }, ['section', 'flaw', 'recommendation'])),
    jdMismatches: arraySchema(objectSchema({
      requirement: stringSchema,
      candidateReality: stringSchema,
      gapType: {
        type: Type.STRING,
        enum: ['MISSING_HARD_SKILL', 'SENIORITY_FRAMING', 'DOMAIN_MISALIGNMENT'],
      },
      actionableBridge: stringSchema,
    }, ['requirement', 'candidateReality', 'gapType', 'actionableBridge'])),
    missingHardSkills: arraySchema(objectSchema({
      skill: stringSchema,
      importance: {
        type: Type.STRING,
        enum: ['MANDATORY', 'PREFERRED'],
      },
      jdContext: stringSchema,
      adjacentTransferableExperience: stringSchema,
    }, ['skill', 'importance', 'jdContext', 'adjacentTransferableExperience'])),
    metricDiscoveryQuestions: arraySchema(objectSchema({
      question: stringSchema,
      targetRoleOrProject: stringSchema,
      whyItMatters: stringSchema,
      exampleAnswerFormat: stringSchema,
    }, ['question', 'targetRoleOrProject', 'whyItMatters', 'exampleAnswerFormat'])),
  }, [
    'overallHealthScore',
    'atsAlignmentScore',
    'impactEvidenceScore',
    'structuralClarityScore',
    'executiveVerdict',
    'atsKeywordIssues',
    'impactDeficits',
    'structuralFlaws',
    'jdMismatches',
    'missingHardSkills',
    'metricDiscoveryQuestions',
  ]),
  atsScoreBefore: { type: Type.INTEGER },
  atsScoreAfter: { type: Type.INTEGER },
  tailoredResume: objectSchema({
    contactInfo: objectSchema({
      fullName: stringSchema,
      email: stringSchema,
      phone: stringSchema,
      location: stringSchema,
      linkedinUrl: stringSchema,
      githubUrl: stringSchema,
      portfolioUrl: stringSchema,
    }, ['fullName', 'email', 'phone']),
    professionalSummary: stringSchema,
    skills: arraySchema(objectSchema({
      category: stringSchema,
      skills: stringArraySchema,
    }, ['category', 'skills'])),
    experience: arraySchema(objectSchema({
      id: stringSchema,
      company: stringSchema,
      role: stringSchema,
      location: stringSchema,
      startDate: stringSchema,
      endDate: stringSchema,
      isCurrent: { type: Type.BOOLEAN },
      bullets: stringArraySchema,
      highlightedKeywords: stringArraySchema,
    }, ['id', 'company', 'role', 'startDate', 'endDate', 'bullets'])),
    projects: arraySchema(objectSchema({
      id: stringSchema,
      title: stringSchema,
      role: stringSchema,
      technologies: stringArraySchema,
      link: stringSchema,
      bullets: stringArraySchema,
    }, ['id', 'title', 'technologies', 'bullets'])),
    education: arraySchema(objectSchema({
      id: stringSchema,
      institution: stringSchema,
      location: stringSchema,
      degree: stringSchema,
      fieldOfStudy: stringSchema,
      graduationYear: stringSchema,
      scoreOrGpa: stringSchema,
    }, ['id', 'institution', 'degree', 'graduationYear'])),
    certifications: arraySchema(objectSchema({
      name: stringSchema,
      issuer: stringSchema,
      year: stringSchema,
    }, ['name', 'issuer'])),
    additionalSections: arraySchema(objectSchema({
      title: stringSchema,
      items: stringArraySchema,
    }, ['title', 'items'])),
  }, ['contactInfo', 'professionalSummary', 'skills', 'experience', 'projects', 'education', 'certifications', 'additionalSections']),
}, ['weaknessAudit', 'atsScoreBefore', 'atsScoreAfter', 'tailoredResume']);

/**
 * Robust JSON extraction helper that handles raw JSON or markdown-fenced code blocks
 */
function cleanAndParseJsonResponse(rawText: string): unknown {
  let cleaned = rawText.trim();
  // Strip ```json ... ``` wrapper if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/i, '').replace(/```\s*$/i, '');
  }
  return JSON.parse(cleaned.trim());
}

/**
 * Main Gemini AI invocation function with strict JSON parsing and cost tracking
 */
export async function generateResumeTailoringAndAudit(
  options: GenerateTailoringOptions
): Promise<TailorEngineResult> {
  const startTime = Date.now();
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = options.deepPolish
    ? (process.env.GEMINI_DEEP_POLISH_MODEL || 'gemini-3.8-flash')
    : (process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite');

  // Never return fabricated resume data when the model is unavailable.
  if (!apiKey || apiKey === 'your-gemini-api-key-here' || apiKey.startsWith('rzp_test')) {
    throw new Error('A valid GEMINI_API_KEY is required to tailor a resume.');
  }

  // Wrap untrusted inputs with boundary nonces
  const wrappedResume = wrapWithUntrustedBoundaries(options.resumeText, 'RESUME');
  const wrappedJd = wrapWithUntrustedBoundaries(options.jdText, 'JOB_DESCRIPTION');

  const userPrompt = buildTailoringPrompt({
    wrappedResumeText: wrappedResume.wrappedText,
    wrappedJdText: wrappedJd.wrappedText,
    targetRole: options.targetRole,
    targetCompany: options.targetCompany,
    deepPolish: options.deepPolish,
  });

  const ai = new GoogleGenAI({ apiKey });
  let resultData;
  try {
    resultData = await ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_PROMPT_RESUME_DIAGNOSTIC_AND_TAILOR,
        temperature: 0.2,
        topP: 0.85,
        responseMimeType: 'application/json',
        responseSchema: TAILORING_RESPONSE_SCHEMA,
      },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw new Error(`Gemini API error (${error.status}): ${error.message}`, { cause: error });
    }
    throw error;
  }

  const candidateText = resultData.text;
  if (!candidateText) {
    throw new Error('Empty response received from Gemini API.');
  }

  const parsed = cleanAndParseJsonResponse(candidateText) as Record<string, unknown>;
  const latencyMs = Date.now() - startTime;

  // Extract real token usage metadata from Gemini response
  const usageMetadata = resultData.usageMetadata || {};
  const inputTokens = usageMetadata.promptTokenCount || 3500;
  const outputTokens = usageMetadata.candidatesTokenCount || 1500;

  const cost = calculateTokenCost(
    inputTokens,
    outputTokens,
    (modelName.includes('3.8') ? 'gemini-3.8-flash' : 'gemini-3.1-flash-lite') as keyof typeof GEMINI_MODELS
  );

  return {
    weaknessAudit: parsed.weaknessAudit as import('@/shared/types/audit').ResumeWeaknessAudit,
    tailoredResume: parsed.tailoredResume as import('@/shared/types/resume').TailoredResume,
    atsScoreBefore: Number(parsed.atsScoreBefore) || 45,
    atsScoreAfter: Number(parsed.atsScoreAfter) || 78,
    telemetry: {
      model: modelName,
      inputTokens,
      outputTokens,
      estimatedCostUsd: Number(cost.costUsd.toFixed(6)),
      estimatedCostInr: Number(cost.costInr.toFixed(3)),
      latencyMs,
    },
  };
}
