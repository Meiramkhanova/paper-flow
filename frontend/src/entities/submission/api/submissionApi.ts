import { api } from "@/shared/api/http";
import { toSearchParams, type ListQuery, type Paginated } from "@/shared/api/types";
import type {
  Submission,
  SubmissionInput,
  SubmissionStatus,
} from "../model/types";

export type SubmissionsQuery = ListQuery & {
  status?: string;
  journalId?: number;
  manuscriptId?: number;
  mine?: boolean;
};

export const getSubmissions = async (query: SubmissionsQuery = {}) => {
  const { data } = await api.get<Paginated<Submission>>(
    `/submissions${toSearchParams(query)}`,
  );
  return data;
};

export const createSubmission = async (payload: SubmissionInput) => {
  const { data } = await api.post<Submission>("/submissions", payload);
  return data;
};

export const updateSubmissionStatus = async (
  id: number,
  status: SubmissionStatus,
) => {
  const { data } = await api.patch<Submission>(`/submissions/${id}`, {
    status,
  });
  return data;
};

export const deleteSubmission = async (id: number) => {
  await api.delete(`/submissions/${id}`);
};
