import { Elysia } from 'elysia'

import { FolderService } from './service/folder.service.js'

const folderService = new FolderService()

export const folderRoute = new Elysia({
  prefix: '/api/v1/folders',
})

  // ROOT
  .get('/root', async () => {
    return folderService.getRoots()
  })

  // TREE
  .get('/tree', async () => {
    return folderService.getTree()
  })

  // SEARCH
  .get('/search', async ({ query }) => {
    const keyword = String(query.keyword ?? '')

    return folderService.search(keyword)
  })

  // CHILDREN
  .get('/:id/children', async ({ params }) => {
    return folderService.getChildren(params.id)
  })

  .get('/:id/breadcrumb', async ({ params }) => {
    return folderService.getBreadcrumb(params.id)
  })

  // DETAIL
  .get('/:id', async ({ params }) => {
    return folderService.getFolderContent(params.id)
  })

  .post('/', async ({ body }) => {
    return folderService.createFolder(body)
  })
  .put('/:id', async ({ params, body }) => {
    return folderService.updateFolder(params.id, {
      name: body.name,
    })
  })
  .delete('/:id', async ({ params }) => {
    return folderService.deleteFolder(params.id)
  })