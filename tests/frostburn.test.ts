import { describe, expect, it } from 'vitest'
import { shatterDamage, shatterMultiplier, freezeAtStacks } from '../shared/frostburn'
import type { StatusInstance } from '../shared/status'

const st = (id: StatusInstance['id'], remain = 5, stacks = 1): StatusInstance =>
  ({ id, remain, mag: 1, acc: 0, stacks })

describe('碎裂：攻击被控目标触发额外伤害（demo 自创）', () => {
  it('目标带眩晕/昏迷时伤害加成 30%，否则逐位不变', () => {
    expect(shatterMultiplier([st('xuanyun')])).toBeCloseTo(1.3, 10)
    expect(shatterMultiplier([st('hunmi')])).toBeCloseTo(1.3, 10)
    expect(shatterMultiplier([st('zhongdu')])).toBe(1)
    expect(shatterDamage(100, [st('xuanyun')])).toBe(130)
    expect(shatterDamage(100, [])).toBe(100)
  })

  it('到期的控制不算数', () => {
    expect(shatterMultiplier([st('xuanyun', 0)])).toBe(1)
  })

  it('幻梦叠满 3 层自动眩晕（官方明文），可作为碎裂前置', () => {
    expect(freezeAtStacks('huanmeng', 3)).toBe(true)
    expect(freezeAtStacks('huanmeng', 2)).toBe(false)
    expect(freezeAtStacks('zhongdu', 10)).toBe(false)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(shatterMultiplier(undefined as unknown as StatusInstance[])).toBe(1)
    expect(shatterDamage(Number.NaN, [st('xuanyun')])).toBe(0)
    expect(freezeAtStacks('xuanyun', Number.NaN)).toBe(false)
  })
})
