import { request } from '@/shared/api/http';
import type { Submission, SubmissionInput, SubmissionStatus } from '../model/types';

export const getSubmissions = () => request<Submission[]>('/submissions');

export const createSubmission = (data: SubmissionInput) =>
  request<Submission>('/submissions', { method: 'POST', body: data });

export const updateSubmissionStatus = (id: number, status: SubmissionStatus) =>
  request<Submission>(`/submissions/${id}`, { method: 'PATCH', body: { status } });

export const deleteSubmission = (id: number) =>
  request<void>(`/submissions/${id}`, { method: 'DELETE' });
