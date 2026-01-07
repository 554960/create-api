import { getExt } from '../utils.js'

export function generateRoutes(config) {
  const { framework, typescript } = config
  const ext = getExt(typescript)

  if (framework === 'express') {
    return generateExpressRoutes(typescript)
  } else if (framework === 'fastify') {
    return generateFastifyRoutes(typescript)
  } else if (framework === 'hono') {
    return generateHonoRoutes(typescript)
  }
}

function generateExpressRoutes(typescript) {
  return `
import { Router${typescript ? ', Request, Response' : ''} } from 'express'
import { success, error } from '../utils/response.${typescript ? 'ts' : 'js'}'

export const router = Router()

router.get('/', (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  res.json(success({ message: 'Welcome to the API' }))
})

router.get('/users', (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
  ]
  res.json(success(users))
})

router.get('/users/:id', (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  const { id } = req.params
  res.json(success({ id: Number(id), name: 'John Doe', email: 'john@example.com' }))
})

router.post('/users', (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  const { name, email } = req.body
  if (!name || !email) {
    return res.status(400).json(error('Name and email are required'))
  }
  res.status(201).json(success({ id: Date.now(), name, email }, 'User created'))
})
`.trim()
}

function generateFastifyRoutes(typescript) {
  const t = typescript ? ': FastifyInstance' : ''

  return `
import${typescript ? ' { FastifyInstance }' : ''} from 'fastify'
import { success, error } from '../utils/response.${typescript ? 'ts' : 'js'}'

export async function routes(fastify${t}) {
  fastify.get('/', async () => {
    return success({ message: 'Welcome to the API' })
  })

  fastify.get('/users', async () => {
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
    ]
    return success(users)
  })

  fastify.get('/users/:id', async (request) => {
    const { id } = request.params${typescript ? ' as { id: string }' : ''}
    return success({ id: Number(id), name: 'John Doe', email: 'john@example.com' })
  })

  fastify.post('/users', async (request, reply) => {
    const { name, email } = request.body${typescript ? ' as { name: string; email: string }' : ''}
    if (!name || !email) {
      return reply.status(400).send(error('Name and email are required'))
    }
    return reply.status(201).send(success({ id: Date.now(), name, email }, 'User created'))
  })
}
`.trim()
}

function generateHonoRoutes(typescript) {
  return `
import { Hono } from 'hono'
import { success, error } from '../utils/response.${typescript ? 'ts' : 'js'}'

export const routes = new Hono()

routes.get('/', (c) => {
  return c.json(success({ message: 'Welcome to the API' }))
})

routes.get('/users', (c) => {
  const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
  ]
  return c.json(success(users))
})

routes.get('/users/:id', (c) => {
  const id = c.req.param('id')
  return c.json(success({ id: Number(id), name: 'John Doe', email: 'john@example.com' }))
})

routes.post('/users', async (c) => {
  const { name, email } = await c.req.json()
  if (!name || !email) {
    return c.json(error('Name and email are required'), 400)
  }
  return c.json(success({ id: Date.now(), name, email }, 'User created'), 201)
})
`.trim()
}
