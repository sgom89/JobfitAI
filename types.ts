import { z } from 'zod';

export enum AgentName {
    Analyzer = 'analyzer',
    CoverLetter = 'coverLetter',
    CvOptimizer = 'cvOptimizer',
    Auditor = 'auditor',
}

export const JobFitAnalyzerResult = z.object({
  successPrediction: z.enum(["Likely to Succeed", "Unlikely to Succeed"]),
  confidencePercentage: z.number().min(0).max(100),
  keyMatches: z.array(z.string()),
  gaps: z.array(z.string()),
  summaryEvaluation: z.string(),
});

export type AnalyzerResult = z.infer<typeof JobFitAnalyzerResult>;

export enum AuditStatus {
    Perfect = "Perfect for Submission",
    Refinement = "Needs Refinement",
}

export const FinalAuditResult = z.object({
  status: z.nativeEnum(AuditStatus),
  summary: z.string(),
  requiredEdits: z.array(z.string()),
  proTip: z.string().optional(),
});

export type AuditResult = z.infer<typeof FinalAuditResult>;

export type ConfirmedEdit = {
  text: string;
  confirmed: boolean;
};
