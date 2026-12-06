import { api } from '@/shared/api/http';
import type { Manuscript, ManuscriptInput } from '../model/types';

export const getManuscripts = async () => {
  const { data } = await api.get<Manuscript[]>('/manuscripts');
  return data;
};

export const createManuscript = async (payload: ManuscriptInput) => {
  const { data } = await api.post<Manuscript>('/manuscripts', payload);
  return data;
};

export const updateManuscript = async (
  id: number,
  payload: Partial<ManuscriptInput>,
) => {
  const { data } = await api.patch<Manuscript>(`/manuscripts/${id}`, payload);
  return data;
};

export const deleteManuscript = async (id: number) => {
  await api.delete(`/manuscripts/${id}`);
};
