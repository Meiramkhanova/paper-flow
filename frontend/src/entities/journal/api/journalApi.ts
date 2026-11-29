import { request } from '@/shared/api/http';
import type { Journal, JournalRequirement } from '../model/types';

export const getJournals = () => request<Journal[]>('/journals');

export const getRequirements = (journalId: number) =>
  request<JournalRequirement[]>(`/journals/${journalId}/requirements`);
