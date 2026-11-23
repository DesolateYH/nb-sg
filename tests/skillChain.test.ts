import { describe, expect, it } from 'vitest'
import { CHAIN_DEFS, chainBonus, chainDamage, chainLabel } from '../shared/skillChain'

describe('招式链：按固定顺序前后接招触发组合加成', () => {
  it('旋风箭 → 追风逐电 触发加成（官方游侠叠层追击路数）', () => {
    expect(chainBonus('旋风箭', '追风逐电')).toBeGreaterThan(1)
    expect(chainDamage(100, '旋风箭', '追风逐电')).toBe(115)
    expect(chainLabel('旋风箭', '追风逐电')).toContain('追风逐电')
  })

  it('反向接招不给加成', () => {
    expect(chainBonus('追风逐电', '旋风箭')).toBe(1)
  })

  it('饮血剑舞 → 分光斩影 是另一组链', () => {
    expect(chainBonus('饮血剑舞', '分光斩影')).toBeGreaterThan(1)
    expect(chainLabel('饮血剑舞', '分光斩影')).toContain('剑')
  })

  it('陌生招式与脏输入不触发、不抛错', () => {
    expect(chainBonus('回风拂柳', '横剑击')).toBe(1)
    expect(chainBonus(undefined as unknown as string, '追风逐电')).toBe(1)
    expect(chainBonus('旋风箭', null as unknown as string)).toBe(1)
    expect(chainDamage(Number.NaN, '旋风箭', '追风逐电')).toBe(0)
    expect(chainLabel('无', '无')).toBe('')
  })

  it('链条定义非空且每条都有名字与正加成', () => {
    expect(CHAIN_DEFS.length).toBeGreaterThanOrEqual(2)
    for (const c of CHAIN_DEFS) {
      expect(c.name.length).toBeGreaterThan(0)
      expect(c.bonus).toBeGreaterThan(0)
    }
  })
})
