import { describe, it, expect } from 'vitest'
import { moveMulOf } from '../shared/status'

describe('moveMulOf null/non-array', () => {
  it('不抛错且返回 1', () => {
    expect(moveMulOf(null as any)).toBe(1)
    expect(moveMulOf(undefined as any)).toBe(1)
    expect(moveMulOf('x' as any)).toBe(1)
  })
})
