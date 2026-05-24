import api from '../lib/api'
import type { Folder } from '../types/folder'

export async function getFolderTree(): Promise<Folder[]> {
  const response = await api.get('/folders/tree')
  return response.data
}

export async function getFolderContent(id: string): Promise<Folder> {
  const response = await api.get(`/folders/${id}`)
  return response.data
}

export async function searchFolders(keyword: string): Promise<Folder[]> {
  const response = await api.get('/folders/search', {
    params: { keyword },
  })
  return response.data
}

export async function getRootFolders(): Promise<Folder[]> {
  const response = await api.get('/folders/root')
  return response.data
}

export async function getFolderChildren(id: string): Promise<Folder[]> {
  const response = await api.get(`/folders/${id}/children`)
  return response.data
}

export async function getBreadcrumb(id: string) {
  const response = await api.get(`/folders/${id}/breadcrumb`)
  return response.data
}

export async function createFolder(payload: {
  name: string
  parentId?: string | null
}): Promise<Folder> {
  const response = await api.post('/folders', payload)
  return response.data
}

export async function updateFolder(
  id: string,
  payload: { name: string }
): Promise<Folder> {
  const response = await api.put(`/folders/${id}`, payload)
  return response.data
}

export async function deleteFolder(id: string): Promise<{ message: string }> {
  const response = await api.delete(`/folders/${id}`)
  return response.data
}

export async function createChildFolder(parentId: string, name: string) {
  return createFolder({ name, parentId })
}

export async function renameFolder(id: string, name: string) {
  return updateFolder(id, { name })
}

export async function removeFolder(id: string) {
  return deleteFolder(id)
}