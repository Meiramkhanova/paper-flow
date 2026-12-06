import { api } from '@/shared/api/http';
import type { Submission, SubmissionInput, SubmissionStatus } from '../model/types';

export const getSubmissions = async () => {
  const { data } = await api.get<Submission[]>('/submissions');
  return data;
};

export const createSubmission = async (payload: SubmissionInput) => {
  const { data } = await api.post<Submission>('/submissions', payload);
  return data;
};

export const updateSubmissionStatus = async (
  id: number,
  status: SubmissionStatus,
) => {
  const { data } = await api.patch<Submission>(`/submissions/${id}`, { status });
  return data;
};

export const deleteSubmission = async (id: number) => {
  await api.delete(`/submissions/${id}`);
};
