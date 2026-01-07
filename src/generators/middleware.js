export function generateMiddleware(config) {
  const { framework, typescript } = config

  if (framework === 'express') {
    return generateExpressMiddleware(typescript)
  } else if (framework === 'fastify') {
    return generateFastifyMiddleware(typescript)
  } else if (framework === 'hono') {
    return generateHonoMiddleware(typescript)
  }
}

function generateExpressMiddleware(typescript) {
  return `
import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

${typescript ? `
export interface AuthRequest extends Request {
  user?: { id: number; email: string }
}
` : ''}

export function authMiddleware(req${typescript ? ': AuthRequest' : ''}, res${typescript ? ': Response' : ''}, next${typescript ? ': NextFunction' : ''}) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided' })
  }

  const token = authHeader.slice(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)${typescript ? ' as { id: number; email: string }' : ''}
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid token' })
  }
}
`.trim()
}

function generateFastifyMiddleware(typescript) {
  return `
import { FastifyRequest, FastifyReply } from 'fastify'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function authMiddleware(request${typescript ? ': FastifyRequest' : ''}, reply${typescript ? ': FastifyReply' : ''}) {
  const authHeader = request.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.status(401).send({ success: false, error: 'No token provided' })
  }

  const token = authHeader.slice(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)${typescript ? ' as { id: number; email: string }' : ''}
    request.user = decoded
  } catch {
    return reply.status(401).send({ success: false, error: 'Invalid token' })
  }
}
`.trim()
}

function generateHonoMiddleware(typescript) {
  return `
import { Context, Next } from 'hono'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function authMiddleware(c${typescript ? ': Context' : ''}, next${typescript ? ': Next' : ''}) {
  const authHeader = c.req.header('Authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ success: false, error: 'No token provided' }, 401)
  }

  const token = authHeader.slice(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)${typescript ? ' as { id: number; email: string }' : ''}
    c.set('user', decoded)
    await next()
  } catch {
    return c.json({ success: false, error: 'Invalid token' }, 401)
  }
}
`.trim()
}
