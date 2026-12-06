import { api } from "@/shared/api/http";
import { toSearchParams, type ListQuery, type Paginated } from "@/shared/api/types";
import type { Journal, JournalRequirement } from "../model/types";

export type JournalsQuery = ListQuery & {
  subjectArea?: string;
};

export const getJournals = async (query: JournalsQuery = {}) => {
  const { data } = await api.get<Paginated<Journal>>(
    `/journals${toSearchParams(query)}`,
  );
  return data;
};

export const getRequirements = async (journalId: number) => {
  const { data } = await api.get<JournalRequirement[]>(
    `/journals/${journalId}/requirements`,
  );
  return data;
};
