import { describe, expect, it } from 'vitest'
import { critExpectLine } from '../shared/critExpect'

describe('暴击期望说明变异硬化：无限倍率回落', () => {
  it('暴击倍率为 Infinity 时按 1 计，不写出无限期望', () => {
    expect(critExpectLine(0.5, Number.POSITIVE_INFINITY)).toBe('期望伤害 ×1（暴击率 50%，暴击倍率 1）')
  })
})
