import { requestClient } from '#/api/request';

import type { CreateUpdateProjectInput, ProjectItem } from './types';

export async function getProjectsApi() {
  return await requestClient.get<ProjectItem[]>('/api/projects');
}

export async function createProjectApi(data: CreateUpdateProjectInput) {
  return await requestClient.post<ProjectItem>('/api/projects', data);
}

export async function updateProjectApi(
  id: string,
  data: CreateUpdateProjectInput,
) {
  return await requestClient.put<ProjectItem>(`/api/projects/${id}`, data);
}

export async function deleteProjectApi(id: string) {
  return await requestClient.delete(`/api/projects/${id}`);
}
