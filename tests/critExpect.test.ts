import { describe, expect, it } from 'vitest'
import { critExpectLine } from '../shared/critExpect'

describe('critExpect 暴击期望说明', () => {
  it('期望倍率 = 1 + 暴击率 × (暴击倍率 − 1)，写出两个输入', () => {
    expect(critExpectLine(0.2, 1.5)).toBe('期望伤害 ×1.1（暴击率 20%，暴击倍率 1.5）')
  })

  it('暴击率夹在 0 到 100% 之间，非法暴击率按 0 算', () => {
    expect(critExpectLine(2, 1.5)).toBe('期望伤害 ×1.5（暴击率 100%，暴击倍率 1.5）')
    expect(critExpectLine(NaN, 1.5)).toBe('期望伤害 ×1（暴击率 0%，暴击倍率 1.5）')
  })
})
