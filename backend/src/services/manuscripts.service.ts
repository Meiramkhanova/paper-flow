import { Prisma } from "@prisma/client";
import { prisma } from "../prisma/client";
import { ForbiddenError, NotFoundError } from "../errors/AppError";
import { paginate, skipTake } from "../utils/pagination";
import type { ManuscriptsListQuery } from "../validators/listQuery";
import {
  assertManuscriptOwner,
  getResearcherIdForUser,
} from "./ownership.service";
import { getResearcherById } from "./researchers.service";

type ManuscriptInput = {
  title: string;
  abstract: string;
  keywords: string[];
  language: string;
  researcherId?: number;
};

type ManuscriptPatch = Partial<ManuscriptInput>;

export async function listManuscripts(
  query: ManuscriptsListQuery,
  userId?: number,
) {
  const { q, language, mine, sort, order, page, limit } = query;

  let researcherId: number | undefined;
  if (mine) {
    if (!userId) throw new ForbiddenError("Authentication required for mine=true");
    researcherId = await getResearcherIdForUser(userId);
  }

  const where: Prisma.ManuscriptWhereInput = {
    ...(language
      ? { language: { equals: language, mode: "insensitive" } }
      : {}),
    ...(researcherId ? { researcherId } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { abstract: { contains: q, mode: "insensitive" } },
            { keywords: { has: q } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.manuscript.count({ where }),
    prisma.manuscript.findMany({
      where,
      orderBy: { [sort]: order },
      ...skipTake(page, limit),
      include: { researcher: true },
    }),
  ]);

  return paginate(items, total, page, limit);
}

export async function getManuscriptById(id: number) {
  const manuscript = await prisma.manuscript.findUnique({
    where: { id },
    include: { researcher: true },
  });
  if (!manuscript) throw new NotFoundError("Manuscript", id);
  return manuscript;
}

export async function createManuscript(
  data: ManuscriptInput,
  userId: number,
) {
  const researcherId = await getResearcherIdForUser(userId);
  if (data.researcherId !== undefined && data.researcherId !== researcherId) {
    throw new ForbiddenError("You can only create manuscripts for yourself");
  }
  await getResearcherById(researcherId);

  return prisma.manuscript.create({
    data: {
      title: data.title,
      abstract: data.abstract,
      keywords: data.keywords,
      language: data.language,
      researcherId,
    },
    include: { researcher: true },
  });
}

export async function updateManuscript(
  id: number,
  data: ManuscriptInput,
  userId: number,
) {
  await assertManuscriptOwner(id, userId);
  const researcherId = await getResearcherIdForUser(userId);
  return prisma.manuscript.update({
    where: { id },
    data: {
      title: data.title,
      abstract: data.abstract,
      keywords: data.keywords,
      language: data.language,
      researcherId,
    },
    include: { researcher: true },
  });
}

export async function patchManuscript(
  id: number,
  data: ManuscriptPatch,
  userId: number,
) {
  await assertManuscriptOwner(id, userId);
  const { researcherId: _ignored, ...rest } = data;
  return prisma.manuscript.update({
    where: { id },
    data: rest,
    include: { researcher: true },
  });
}

export async function deleteManuscript(id: number, userId: number) {
  await assertManuscriptOwner(id, userId);
  await prisma.manuscript.delete({ where: { id } });
}

export async function getSubmissionsByManuscript(manuscriptId: number) {
  await getManuscriptById(manuscriptId);
  return prisma.submission.findMany({
    where: { manuscriptId },
    orderBy: { submittedAt: "desc" },
    include: { journal: true },
  });
}
