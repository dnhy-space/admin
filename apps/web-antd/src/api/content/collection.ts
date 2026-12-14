import { requestClient } from '#/api/request';

import type {
  CreateUpdatePostCollectionInput,
  PostCollection,
  PostCollectionKind,
} from './types';

export interface GetCollectionsParams {
  Kind?: PostCollectionKind;
}

export async function getCollectionsApi(params?: GetCollectionsParams) {
  return await requestClient.get<PostCollection[]>('/api/post-collections', {
    params,
  });
}

export async function createCollectionApi(data: CreateUpdatePostCollectionInput) {
  return await requestClient.post<PostCollection>('/api/post-collections', data);
}

export async function updateCollectionApi(
  id: string,
  data: CreateUpdatePostCollectionInput,
) {
  return await requestClient.put<PostCollection>(
    `/api/post-collections/${id}`,
    data,
  );
}

export async function deleteCollectionApi(id: string) {
  return await requestClient.delete<void>(`/api/post-collections/${id}`);
}
