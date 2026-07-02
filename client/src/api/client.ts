import type { ApiStatus, Evaluation, GenerateResult } from '../types';

const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed (${response.status})`);
  }

  return data as T;
}

export async function getApiStatus(): Promise<ApiStatus> {
  return request<ApiStatus>('/status');
}

export async function generateResponses(
  prompt: string,
  category: string
): Promise<GenerateResult> {
  return request<GenerateResult>('/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt, category }),
  });
}

export async function saveEvaluation(
  evaluation: Omit<Evaluation, 'id' | 'createdAt'>
): Promise<Evaluation> {
  return request<Evaluation>('/evaluations', {
    method: 'POST',
    body: JSON.stringify(evaluation),
  });
}

export async function getEvaluations(): Promise<Evaluation[]> {
  return request<Evaluation[]>('/evaluations');
}

export function getExportUrl(): string {
  return `${BASE}/evaluations/export`;
}
