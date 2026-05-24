import { prisma } from '../../../infrastructure/prisma/client.js'

export class FolderRepository {
  async findAll() {
    return prisma.folder.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    })
  }

  async findChildren(parentId: string | null) {
    return prisma.folder.findMany({
      where: {
        parentId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })
  }

  async findById(id: string) {
    return prisma.folder.findUnique({
      where: {
        id,
      },
      include: {
        children: true,
        files: true,
        parent: true,
      },
    })
  }

  async search(keyword: string) {
    return prisma.folder.findMany({
      where: {
        name: {
          contains: keyword,
          mode: 'insensitive',
        },
      },
      take: 20,
      orderBy: {
        createdAt: 'asc',
      },
    })
  }

  async findRoots() {
    return prisma.folder.findMany({
      where: {
        parentId: null,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })
  }


  async create(data: { name: string; parentId?: string | null }) {
    return prisma.folder.create({
      data: {
        name: data.name,
        parentId: data.parentId ?? null,
      },
    })
  }

  async update(id: string, data: { name: string }) {
    return prisma.folder.update({
      where: { id },
      data,
    })
  }


  async delete(id: string) {
    return prisma.folder.delete({
      where: { id },
    })
  }

  async deleteMany(ids: string[]) {
    return prisma.folder.deleteMany({
      where: {
        id: { in: ids },
      },
    })
  }
}