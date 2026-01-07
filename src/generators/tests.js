export function generateTests(config) {
  const { typescript } = config

  return `
import { describe, it, expect } from 'vitest'

describe('API', () => {
  const BASE_URL = 'http://localhost:3000'

  it('should return health status', async () => {
    const res = await fetch(\`\${BASE_URL}/health\`)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.status).toBe('ok')
    expect(data.timestamp).toBeDefined()
  })

  it('should return welcome message', async () => {
    const res = await fetch(\`\${BASE_URL}/api\`)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.message).toBe('Welcome to the API')
  })

  it('should return users list', async () => {
    const res = await fetch(\`\${BASE_URL}/api/users\`)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(Array.isArray(data.data)).toBe(true)
  })

  it('should create a user', async () => {
    const res = await fetch(\`\${BASE_URL}/api/users\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test@example.com' }),
    })
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.success).toBe(true)
    expect(data.data.name).toBe('Test User')
  })

  it('should return error for invalid user', async () => {
    const res = await fetch(\`\${BASE_URL}/api/users\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.success).toBe(false)
  })
})
`.trim()
}
