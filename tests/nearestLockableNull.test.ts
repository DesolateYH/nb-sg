import { describe, it, expect } from 'vitest'
import { nearestLockable } from '../shared/combat'

describe('nearestLockable null/non-array', () => {
  it('不抛错且返回 null', () => {
    expect(nearestLockable(null as any, 0, 0, 5, 10)).toBeNull()
    expect(nearestLockable(undefined as any, 0, 0, 5, 10)).toBeNull()
  })
})
