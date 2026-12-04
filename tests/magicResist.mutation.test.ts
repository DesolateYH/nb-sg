import { describe, expect, it } from 'vitest'
import { magicResistOf, applyMagicResist } from '../shared/magicResist'
import { ZERO_ATTRS } from '../shared/attrs'

describe('法术抗性变异硬化：守卫与取整边界', () => {
  it('非数字或非有限的智力按 0 计，不被当作正数', () => {
    expect(magicResistOf({ ...ZERO_ATTRS, zhili: '10' as unknown as number })).toBe(0)
    expect(magicResistOf({ ...ZERO_ATTRS, zhili: Number.POSITIVE_INFINITY })).toBe(0)
  })

  it('减伤后的伤害四舍五入（7.5 进到 8，不截断成 7）', () => {
    expect(applyMagicResist(15, 100)).toBe(8)
  })
})
