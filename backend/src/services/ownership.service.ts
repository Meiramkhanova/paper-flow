import { prisma } from "../prisma/client";
import { ForbiddenError, NotFoundError } from "../errors/AppError";

export async function getResearcherIdForUser(userId: number): Promise<number> {
  const researcher = await prisma.researcher.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!researcher) {
    throw new ForbiddenError("Researcher profile is required for this action");
  }
  return researcher.id;
}

export async function assertManuscriptOwner(
  manuscriptId: number,
  userId: number,
) {
  const manuscript = await prisma.manuscript.findUnique({
    where: { id: manuscriptId },
    select: { id: true, researcher: { select: { userId: true } } },
  });
  if (!manuscript) throw new NotFoundError("Manuscript", manuscriptId);
  if (manuscript.researcher.userId !== userId) {
    throw new ForbiddenError("You can only modify your own manuscripts");
  }
}

export async function assertSubmissionOwner(
  submissionId: number,
  userId: number,
) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      manuscript: { select: { researcher: { select: { userId: true } } } },
    },
  });
  if (!submission) throw new NotFoundError("Submission", submissionId);
  if (submission.manuscript.researcher.userId !== userId) {
    throw new ForbiddenError("You can only modify your own submissions");
  }
}
