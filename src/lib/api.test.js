import { describe, expect, it, vi } from 'vitest'

const getApiModule = async () => {
  vi.resetModules()
  return import('./api')
}

describe('lib/api', () => {
  it('returns first valid auth token across supported keys', async () => {
    localStorage.setItem('token', 'legacy-token')

    const { getAuthToken } = await getApiModule()

    expect(getAuthToken()).toBe('legacy-token')
  })

  it('ignores undefined/null marker values', async () => {
    localStorage.setItem('eventefy_token', 'undefined')
    localStorage.setItem('token', 'null')
    localStorage.setItem('accessToken', 'real-token')

    const { getAuthToken } = await getApiModule()

    expect(getAuthToken()).toBe('real-token')
  })

  it('stores token under canonical key', async () => {
    const { setAuthToken } = await getApiModule()

    setAuthToken('new-token')

    expect(localStorage.getItem('eventefy_token')).toBe('new-token')
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('clears all known token keys when token is empty', async () => {
    localStorage.setItem('eventefy_token', 'a')
    localStorage.setItem('token', 'b')
    localStorage.setItem('authToken', 'c')
    localStorage.setItem('accessToken', 'd')

    const { setAuthToken } = await getApiModule()
    setAuthToken('')

    expect(localStorage.getItem('eventefy_token')).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('authToken')).toBeNull()
    expect(localStorage.getItem('accessToken')).toBeNull()
  })

  it('injects bearer authorization header via axios interceptor', async () => {
    localStorage.setItem('eventefy_token', 'bearer-123')

    const { default: api } = await getApiModule()

    const fulfilled = api.interceptors.request.handlers[0].fulfilled
    const config = fulfilled({ headers: {} })

    expect(config.headers.Authorization).toBe('Bearer bearer-123')
  })
})
