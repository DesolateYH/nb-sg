import { describe, it, expect } from 'vitest'
import { actionBlockedOf } from '../shared/status'

describe('actionBlockedOf null/non-array', () => {
  it('不抛错且返回 false', () => {
    expect(actionBlockedOf(null as any)).toBe(false)
    expect(actionBlockedOf(undefined as any)).toBe(false)
  })
})
