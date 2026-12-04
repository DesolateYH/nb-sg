import { describe, expect, it } from 'vitest'
import { castChargeTable } from '../shared/castChargeTable'

describe('蓄气档位变异硬化：无限蓄气时间不展开多档', () => {
  it('蓄气时间为 Infinity 视为无蓄气，只返回一档', () => {
    expect(castChargeTable(Number.POSITIVE_INFINITY, 1)).toHaveLength(1)
  })
})
