import { api } from '@/shared/api/http';
import type { Journal, JournalRequirement } from '../model/types';

export const getJournals = async () => {
  const { data } = await api.get<Journal[]>('/journals');
  return data;
};

export const getRequirements = async (journalId: number) => {
  const { data } = await api.get<JournalRequirement[]>(
    `/journals/${journalId}/requirements`,
  );
  return data;
};
