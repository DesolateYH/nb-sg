import { describe, it, expect } from 'vitest'
import { cloneStatuses } from '../shared/status'

describe('cloneStatuses null/non-array', () => {
  it('不抛错且返回 []', () => {
    expect(cloneStatuses(null as any)).toEqual([])
    expect(cloneStatuses(undefined as any)).toEqual([])
  })
})
