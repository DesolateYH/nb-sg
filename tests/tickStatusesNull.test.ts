import { describe, it, expect } from 'vitest'
import { tickStatuses } from '../shared/status'

describe('tickStatuses null/non-array', () => {
  it('不抛错且返回 []', () => {
    expect(tickStatuses(null as any, 0.1)).toEqual([])
    expect(tickStatuses(undefined as any, 0.1)).toEqual([])
  })
})
