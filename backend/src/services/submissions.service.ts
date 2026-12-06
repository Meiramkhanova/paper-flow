import { Prisma, SubmissionStatus } from "@prisma/client";
import { prisma } from "../prisma/client";
import { ForbiddenError, NotFoundError } from "../errors/AppError";
import { paginate, skipTake } from "../utils/pagination";
import type { SubmissionsListQuery } from "../validators/listQuery";
import { getJournalById } from "./journals.service";
import { getManuscriptById } from "./manuscripts.service";
import {
  assertManuscriptOwner,
  assertSubmissionOwner,
  getResearcherIdForUser,
} from "./ownership.service";

type SubmissionInput = {
  manuscriptId: number;
  journalId: number;
  status: SubmissionStatus;
  submittedAt?: Date;
  editorComment?: string | null;
};

type SubmissionPatch = Partial<SubmissionInput>;

async function assertRelations(manuscriptId: number, journalId: number) {
  await getManuscriptById(manuscriptId);
  await getJournalById(journalId);
}

export async function listSubmissions(
  query: SubmissionsListQuery,
  userId?: number,
) {
  const {
    q,
    status,
    journalId,
    manuscriptId,
    mine,
    sort,
    order,
    page,
    limit,
  } = query;

  let researcherId: number | undefined;
  if (mine) {
    if (!userId) throw new ForbiddenError("Authentication required for mine=true");
    researcherId = await getResearcherIdForUser(userId);
  }

  const where: Prisma.SubmissionWhereInput = {
    ...(status ? { status } : {}),
    ...(journalId ? { journalId } : {}),
    ...(manuscriptId ? { manuscriptId } : {}),
    ...(researcherId ? { manuscript: { researcherId } } : {}),
    ...(q
      ? {
          OR: [
            { editorComment: { contains: q, mode: "insensitive" } },
            { manuscript: { title: { contains: q, mode: "insensitive" } } },
            { journal: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      orderBy: { [sort]: order },
      ...skipTake(page, limit),
      include: { manuscript: true, journal: true },
    }),
  ]);

  return paginate(items, total, page, limit);
}

export async function getSubmissionById(id: number) {
  const submission = await prisma.submission.findUnique({
    where: { id },
    include: { manuscript: true, journal: true },
  });
  if (!submission) throw new NotFoundError("Submission", id);
  return submission;
}

export async function createSubmission(data: SubmissionInput, userId: number) {
  await assertManuscriptOwner(data.manuscriptId, userId);
  await assertRelations(data.manuscriptId, data.journalId);
  return prisma.submission.create({
    data: {
      manuscriptId: data.manuscriptId,
      journalId: data.journalId,
      status: data.status,
      submittedAt: data.submittedAt,
      editorComment: data.editorComment ?? null,
    },
    include: { manuscript: true, journal: true },
  });
}

export async function updateSubmission(
  id: number,
  data: SubmissionInput,
  userId: number,
) {
  await assertSubmissionOwner(id, userId);
  await assertManuscriptOwner(data.manuscriptId, userId);
  await assertRelations(data.manuscriptId, data.journalId);
  return prisma.submission.update({
    where: { id },
    data: {
      manuscriptId: data.manuscriptId,
      journalId: data.journalId,
      status: data.status,
      submittedAt: data.submittedAt,
      editorComment: data.editorComment ?? null,
    },
    include: { manuscript: true, journal: true },
  });
}

export async function patchSubmission(
  id: number,
  data: SubmissionPatch,
  userId: number,
) {
  await assertSubmissionOwner(id, userId);

  if (data.manuscriptId !== undefined || data.journalId !== undefined) {
    const current = await getSubmissionById(id);
    const manuscriptId = data.manuscriptId ?? current.manuscriptId;
    const journalId = data.journalId ?? current.journalId;
    await assertManuscriptOwner(manuscriptId, userId);
    await assertRelations(manuscriptId, journalId);
  }

  return prisma.submission.update({
    where: { id },
    data,
    include: { manuscript: true, journal: true },
  });
}

export async function deleteSubmission(id: number, userId: number) {
  await assertSubmissionOwner(id, userId);
  await prisma.submission.delete({ where: { id } });
}
