export const SUBMISSION_STATUSES = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'REVISION_REQUIRED',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
] as const;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export interface Submission {
  id: number;
  manuscriptId: number;
  journalId: number;
  status: SubmissionStatus;
  submittedAt: string;
  editorComment: string | null;
  manuscript?: { title: string; researcherId?: number };
  journal?: { name: string };
}

export interface SubmissionInput {
  manuscriptId: number;
  journalId: number;
  status: SubmissionStatus;
  editorComment: string | null;
}
