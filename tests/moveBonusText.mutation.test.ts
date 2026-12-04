import { describe, expect, it } from 'vitest'
import { bonusLinesOf } from '../shared/moveBonusText'
import type { MoveDef } from '../shared/classes'

const move = (spec: Record<string, unknown>): MoveDef =>
  ({ name: 'x', level: 1, cd: 1, castTime: 0, spec, official: { level: 1, range: null } }) as unknown as MoveDef

describe('moveBonusText 变异硬化：百分比取整方向与空的必暴击条件', () => {
  it('百分比四舍五入（0.125 显示为 13%，不截成 12%）', () => {
    const lines = bonusLinesOf(move({ kind: 'targeted', lowHpBonus: { threshold: 0.125, bonus: 5 } }))
    expect(lines.join('\n')).toContain('低于 13%')
  })

  it('空的必暴击条件列表不产生说明行', () => {
    const lines = bonusLinesOf(move({ kind: 'targeted', forcedCritWhen: [] }))
    expect(lines.some((l) => l.includes('必定暴击'))).toBe(false)
  })
})
