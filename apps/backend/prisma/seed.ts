import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const documents = await prisma.folder.create({
    data: {
      name: 'Documents',
    },
  })

  const pictures = await prisma.folder.create({
    data: {
      name: 'Pictures',
    },
  })

  const music = await prisma.folder.create({
    data: {
      name: 'Music',
    },
  })

  await prisma.folder.createMany({
    data: [
      {
        name: 'Projects',
        parentId: documents.id,
      },
      {
        name: 'Invoices',
        parentId: documents.id,
      },
      {
        name: 'Vacations',
        parentId: pictures.id,
      },
      {
        name: 'Rock',
        parentId: music.id,
      },
    ],
  }),

  await prisma.file.createMany({
    data: [
      {
        name: 'resume.pdf',
        size: 240000,
        folderId: documents.id,
      },
      {
        name: 'invoice-2026.xlsx',
        size: 120000,
        folderId: documents.id,
      },
      {
        name: 'vacation.jpg',
        size: 500000,
        folderId: pictures.id,
      },
    ],
  }),

  console.log('🌱 Seed completed')
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
  })