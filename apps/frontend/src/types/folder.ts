export type FileItem = {
  id: string
  name: string
}

export type Folder = {
  id: string
  name: string
  parentId: string | null
  createdAt: string

  children?: Folder[]

  files?: FileItem[]

  isLoaded?: boolean
}