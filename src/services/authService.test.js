import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockApi = {
  post: vi.fn(),
}

const loadModule = async () => {
  vi.resetModules()
  vi.doMock('@/lib/api', () => ({ default: mockApi }))
  return import('./authService')
}

describe('services/authService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loginUser posts to /login and returns token/user payload', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: {
        token: 'token-123',
        user: { id: 1, role: 'client' },
      },
    })

    const { loginUser } = await loadModule()
    const result = await loginUser({ email: 'a@b.com', password: 'secret' })

    expect(mockApi.post).toHaveBeenCalledWith('/login', {
      email: 'a@b.com',
      password: 'secret',
    })
    expect(result).toEqual({ token: 'token-123', user: { id: 1, role: 'client' } })
  })

  it('supports alternate auth payload keys', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: {
        access_token: 'token-xyz',
        data: { id: 7, role: 'admin' },
      },
    })

    const { loginUser } = await loadModule()
    const result = await loginUser({ email: 'admin@x.com', password: 'secret' })

    expect(result).toEqual({ token: 'token-xyz', user: { id: 7, role: 'admin' } })
  })

  it('registerUser posts to /register and returns normalized payload', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: {
        token: 'new-token',
        user: { id: 5, role: 'client' },
      },
    })

    const { registerUser } = await loadModule()
    const payload = {
      name: 'Nadia',
      email: 'nadia@example.com',
      password: 'secret123',
    }

    const result = await registerUser(payload)

    expect(mockApi.post).toHaveBeenCalledWith('/register', payload)
    expect(result).toEqual({ token: 'new-token', user: { id: 5, role: 'client' } })
  })

  it('maps API error message and status to thrown Error', async () => {
    mockApi.post.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: 'Invalid credentials.' },
      },
    })

    const { loginUser } = await loadModule()

    await expect(loginUser({ email: 'a@b.com', password: 'wrong' })).rejects.toMatchObject({
      message: 'Invalid credentials.',
      status: 401,
    })
  })
})
