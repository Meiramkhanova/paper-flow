import { request } from '@/shared/api/http';
import type { Manuscript, ManuscriptInput } from '../model/types';

export const getManuscripts = () => request<Manuscript[]>('/manuscripts');

export const createManuscript = (data: ManuscriptInput) =>
  request<Manuscript>('/manuscripts', { method: 'POST', body: data });

export const updateManuscript = (id: number, data: Partial<ManuscriptInput>) =>
  request<Manuscript>(`/manuscripts/${id}`, { method: 'PATCH', body: data });

export const deleteManuscript = (id: number) =>
  request<void>(`/manuscripts/${id}`, { method: 'DELETE' });
