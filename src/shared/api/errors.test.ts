import { describe, expect, test } from 'vitest'
import { ApiError, isApiError, toApiError } from './errors'

describe('toApiError', () => {
  test('keeps a known backend code and message', () => {
    const error = toApiError(402, { code: 'key_no_credit', message: 'No credit' })
    expect(error).toMatchObject({ code: 'key_no_credit', status: 402, message: 'No credit' })
  })

  test('maps unknown bodies by status', () => {
    expect(toApiError(401, null).code).toBe('unauthenticated')
    expect(toApiError(500, '<html>').code).toBe('backend_error')
    expect(toApiError(400, { code: 'made_up' }).code).toBe('backend_error')
  })

  test('isApiError narrows by code', () => {
    const error = new ApiError('rate_limited', 429, 'slow down')
    expect(isApiError(error, 'rate_limited')).toBe(true)
    expect(isApiError(error, 'key_missing')).toBe(false)
    expect(isApiError(new Error('x'))).toBe(false)
  })
})
