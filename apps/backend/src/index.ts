import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { folderRoute } from './modules/folder/folder.route.js'

const app = new Elysia()
  .use(cors())
  .use(folderRoute)
  .get('/', () => ({
    message: 'Windows Explorer API running',
  }))
  .listen(3000)

console.log('🦊 Server running at http://localhost:3000')