import { api } from "@/shared/api/http";
import { toSearchParams, type ListQuery, type Paginated } from "@/shared/api/types";
import type { Manuscript, ManuscriptInput } from "../model/types";

export type ManuscriptsQuery = ListQuery & {
  language?: string;
  mine?: boolean;
};

export const getManuscripts = async (query: ManuscriptsQuery = {}) => {
  const { data } = await api.get<Paginated<Manuscript>>(
    `/manuscripts${toSearchParams(query)}`,
  );
  return data;
};

export const createManuscript = async (payload: ManuscriptInput) => {
  const { data } = await api.post<Manuscript>("/manuscripts", payload);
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
