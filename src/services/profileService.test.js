import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockApi = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}

const loadModule = async () => {
  vi.resetModules()
  vi.doMock('@/lib/api', () => ({ default: mockApi }))
  return import('./profileService')
}

describe('services/profileService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('extracts profile from user key in response', async () => {
    mockApi.get.mockResolvedValueOnce({
      data: {
        user: { id: 1, name: 'Samira' },
      },
    })

    const { getMyProfile } = await loadModule()
    const profile = await getMyProfile()

    expect(mockApi.get).toHaveBeenCalledWith('/profile')
    expect(profile).toEqual({ id: 1, name: 'Samira' })
  })

  it('extracts profile from data key in response', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: {
        data: { id: 9, name: 'Nora' },
      },
    })

    const { updateMyProfile } = await loadModule()
    const result = await updateMyProfile({ name: 'Nora' })

    expect(mockApi.post).toHaveBeenCalledWith('/profile', { name: 'Nora' })
    expect(result).toEqual({ id: 9, name: 'Nora' })
  })

  it('builds password payload with backend field names', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { message: 'ok' },
    })

    const { changeMyPassword } = await loadModule()

    await changeMyPassword({
      currentPassword: 'old',
      newPassword: 'new-secret',
      confirmPassword: 'new-secret',
    })

    expect(mockApi.post).toHaveBeenCalledWith('/change-password', {
      current_password: 'old',
      new_password: 'new-secret',
      new_password_confirmation: 'new-secret',
    })
  })

  it('uploads photo and appends extra payload fields', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { user: { id: 4 } },
    })

    const { uploadMyProfilePhoto } = await loadModule()
    const file = new File(['avatar'], 'avatar.png', { type: 'image/png' })

    await uploadMyProfilePhoto(file, {
      name: 'Lina',
      phone: '',
      email: 'lina@example.com',
    })

    expect(mockApi.post).toHaveBeenCalledTimes(1)
    const [url, formData, options] = mockApi.post.mock.calls[0]

    expect(url).toBe('/profile')
    expect(formData).toBeInstanceOf(FormData)
    expect(formData.get('avatar')).toBe(file)
    expect(formData.get('name')).toBe('Lina')
    expect(formData.get('email')).toBe('lina@example.com')
    expect(formData.get('phone')).toBeNull()
    expect(options).toEqual({ headers: { 'Content-Type': 'multipart/form-data' } })
  })

  it('chooses first available profile image key', async () => {
    const { getProfileImage } = await loadModule()

    expect(getProfileImage({ avatar_url: 'a' })).toBe('a')
    expect(getProfileImage({ avatar: 'b' })).toBe('b')
    expect(getProfileImage({ photoUrl: 'c' })).toBe('c')
    expect(getProfileImage({ photo: 'd' })).toBe('d')
    expect(getProfileImage(null)).toBe('')
  })

  it('maps backend errors to standard Error object', async () => {
    mockApi.get.mockRejectedValueOnce({
      response: {
        status: 403,
        data: { error: 'Forbidden' },
      },
    })

    const { getMyProfile } = await loadModule()

    await expect(getMyProfile()).rejects.toMatchObject({
      message: 'Forbidden',
      status: 403,
    })
  })

  it('sends notification updates to backend route', async () => {
    mockApi.put.mockResolvedValueOnce({
      data: {
        notifications: {
          reminders: true,
          promotions: false,
        },
      },
    })

    const { updateMyNotifications } = await loadModule()

    const payload = {
      reminders: true,
      promotions: false,
    }

    const result = await updateMyNotifications(payload)

    expect(result).toEqual({ reminders: true, promotions: false })
    expect(mockApi.put).toHaveBeenCalledWith('/profile/notifications', payload)
  })

  it('deletes account using backend route', async () => {
    mockApi.delete.mockResolvedValueOnce({
      data: { message: 'Compte supprimé avec succès.' },
    })

    const { deleteMyAccount } = await loadModule()

    const response = await deleteMyAccount()

    expect(response).toEqual({ message: 'Compte supprimé avec succès.' })
    expect(mockApi.delete).toHaveBeenCalledWith('/user')
  })

  it('maps account deletion API errors', async () => {
    mockApi.delete.mockRejectedValueOnce({
      response: {
        status: 500,
        data: { message: 'Server error' },
      },
    })

    const { deleteMyAccount } = await loadModule()

    await expect(deleteMyAccount()).rejects.toMatchObject({
      message: 'Server error',
      status: 500,
    })
  })
})
