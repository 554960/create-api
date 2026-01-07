import { getExt } from '../utils.js'

export function generateAuth(config) {
  const { framework, typescript } = config
  const ext = getExt(typescript)

  if (framework === 'express') {
    return generateExpressAuth(typescript, ext)
  } else if (framework === 'fastify') {
    return generateFastifyAuth(typescript, ext)
  } else if (framework === 'hono') {
    return generateHonoAuth(typescript, ext)
  }
}

function generateExpressAuth(typescript, ext) {
  return `
import { Router${typescript ? ', Request, Response' : ''} } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { success, error } from '../utils/response.${ext}'

export const authRouter = Router()

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Mock user store (replace with database)
const users${typescript ? ': Map<string, { id: number; email: string; password: string }>' : ''} = new Map()

authRouter.post('/register', async (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json(error('Email and password are required'))
  }

  if (users.has(email)) {
    return res.status(400).json(error('User already exists'))
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = { id: Date.now(), email, password: hashedPassword }
  users.set(email, user)

  const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

  res.status(201).json(success({ token }, 'User registered'))
})

authRouter.post('/login', async (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json(error('Email and password are required'))
  }

  const user = users.get(email)
  if (!user) {
    return res.status(401).json(error('Invalid credentials'))
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json(error('Invalid credentials'))
  }

  const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

  res.json(success({ token }, 'Login successful'))
})
`.trim()
}

function generateFastifyAuth(typescript, ext) {
  const t = typescript ? ': FastifyInstance' : ''

  return `
import${typescript ? ' { FastifyInstance }' : ''} from 'fastify'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { success, error } from '../utils/response.${ext}'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const users${typescript ? ': Map<string, { id: number; email: string; password: string }>' : ''} = new Map()

export async function authRoutes(fastify${t}) {
  fastify.post('/register', async (request, reply) => {
    const { email, password } = request.body${typescript ? ' as { email: string; password: string }' : ''}

    if (!email || !password) {
      return reply.status(400).send(error('Email and password are required'))
    }

    if (users.has(email)) {
      return reply.status(400).send(error('User already exists'))
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = { id: Date.now(), email, password: hashedPassword }
    users.set(email, user)

    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

    return reply.status(201).send(success({ token }, 'User registered'))
  })

  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body${typescript ? ' as { email: string; password: string }' : ''}

    if (!email || !password) {
      return reply.status(400).send(error('Email and password are required'))
    }

    const user = users.get(email)
    if (!user) {
      return reply.status(401).send(error('Invalid credentials'))
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return reply.status(401).send(error('Invalid credentials'))
    }

    const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

    return reply.send(success({ token }, 'Login successful'))
  })
}
`.trim()
}

function generateHonoAuth(typescript, ext) {
  return `
import { Hono } from 'hono'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { success, error } from '../utils/response.${ext}'

export const authRoutes = new Hono()

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const users${typescript ? ': Map<string, { id: number; email: string; password: string }>' : ''} = new Map()

authRoutes.post('/register', async (c) => {
  const { email, password } = await c.req.json()

  if (!email || !password) {
    return c.json(error('Email and password are required'), 400)
  }

  if (users.has(email)) {
    return c.json(error('User already exists'), 400)
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = { id: Date.now(), email, password: hashedPassword }
  users.set(email, user)

  const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

  return c.json(success({ token }, 'User registered'), 201)
})

authRoutes.post('/login', async (c) => {
  const { email, password } = await c.req.json()

  if (!email || !password) {
    return c.json(error('Email and password are required'), 400)
  }

  const user = users.get(email)
  if (!user) {
    return c.json(error('Invalid credentials'), 401)
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return c.json(error('Invalid credentials'), 401)
  }

  const token = jwt.sign({ id: user.id, email }, JWT_SECRET, { expiresIn: '7d' })

  return c.json(success({ token }, 'Login successful'))
})
`.trim()
}
