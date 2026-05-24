import { FolderRepository } from '../repository/folder.repository.js'

type FolderNode = {
  id: string
  name: string
  parentId: string | null
  createdAt: Date
  children: FolderNode[]
}

export class FolderService {
  constructor(
    private readonly folderRepository = new FolderRepository()
  ) {}

  async getTree() {
    const folders = await this.folderRepository.findAll()

    const map = new Map<string, FolderNode>()

    const roots: FolderNode[] = []

    for (const folder of folders) {
      map.set(folder.id, {
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId,
        createdAt: folder.createdAt,
        children: [],
      })
    }

    for (const folder of folders) {
      const node = map.get(folder.id)!

      if (!folder.parentId) {
        roots.push(node)
        continue
      }

      const parent = map.get(folder.parentId)

      if (parent) {
        parent.children.push(node)
      }
    }

    return roots
  }

  async getChildren(parentId: string | null) {
    return this.folderRepository.findChildren(parentId)
  }

  async getFolderContent(id: string) {
    return this.folderRepository.findById(id)
  }

  async search(keyword: string) {
    if (!keyword.trim()) {
      return []
    }

    return this.folderRepository.search(keyword)
  }

  async getRoots() {
    return this.folderRepository.findRoots()
  }

  async getBreadcrumb(id: string) {
    const folders = await this.folderRepository.findAll()
  
    const map = new Map<string, any>()
    for (const f of folders) {
      map.set(f.id, f)
    }
  
    const breadcrumbs = []
    let current = map.get(id)
  
    while (current) {
      breadcrumbs.unshift({
        id: current.id,
        name: current.name,
      })
  
      if (!current.parentId) break
  
      current = map.get(current.parentId)
    }
  
    return breadcrumbs
  }

  async createFolder(input: {
    name: string
    parentId?: string | null
  }) {
    const name = input.name?.trim()
  
    if (!name) {
      throw new Error('Folder name is required')
    }
  
    // validate parent (kalau ada)
    if (input.parentId) {
      const parent = await this.folderRepository.findById(input.parentId)
  
      if (!parent) {
        throw new Error('Parent folder not found')
      }
    }
  
    // prevent duplicate name in same level (bonus bagus buat test)
    const existing = await this.folderRepository.search(name)
  
    const duplicate = existing.find(
      (f) => f.parentId === (input.parentId ?? null)
    )
  
    if (duplicate) {
      throw new Error('Folder already exists in this location')
    }
  
    return this.folderRepository.create({
      name,
      parentId: input.parentId ?? null,
    })
  }


  async updateFolder(id: string, input: { name: string }) {
    const name = input.name?.trim()
  
    if (!name) throw new Error('Folder name is required')
  
    const folder = await this.folderRepository.findById(id)
  
    if (!folder) throw new Error('Folder not found')
  
    return this.folderRepository.update(id, {
      name,
    })
  }

  async deleteFolder(id: string) {
    const folder = await this.folderRepository.findById(id)
  
    if (!folder) throw new Error('Folder not found')
  
    return this.folderRepository.delete(id)
  }

  async deleteFolders(id: string) {
    const folders = await this.folderRepository.findAll()
  
    const toDelete = new Set<string>()
  
    const map = new Map<string, any>()
    folders.forEach(f => map.set(f.id, f))
  
    function collect(targetId: string) {
      toDelete.add(targetId)
  
      for (const f of folders) {
        if (f.parentId === targetId) {
          collect(f.id)
        }
      }
    }
  
    collect(id)
  
    return this.folderRepository.deleteMany([...toDelete])
  }
  
}
