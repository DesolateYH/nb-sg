import { describe, expect, it } from 'vitest'
import { comboHitLine } from '../shared/comboHitLine'

describe('comboHitLine 第 N 连命中说明', () => {
  it('第 3 连把基础伤害乘上连击加成，写出加成比例与结果', () => {
    expect(comboHitLine(3, 100)).toBe('第 3 连命中：基础 100 → 伤害 110（+10%）')
  })

  it('第 1 连没有加成；超过封顶的连数按 5 连算', () => {
    expect(comboHitLine(1, 100)).toBe('第 1 连命中：伤害 100（无加成）')
    expect(comboHitLine(9, 100)).toBe('第 5 连命中：基础 100 → 伤害 120（+20%）')
  })

  it('非法基础伤害返回空串', () => {
    expect(comboHitLine(3, NaN)).toBe('')
  })
})
