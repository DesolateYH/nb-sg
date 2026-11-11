import { describe, it, expect } from 'vitest'
import { cullAoi } from '../shared/aoi'

describe('cullAoi null/non-array', () => {
  it('不抛错且返回 []', () => {
    expect(cullAoi(null as any, 0, 0)).toEqual([])
    expect(cullAoi(undefined as any, 0, 0)).toEqual([])
  })
})
