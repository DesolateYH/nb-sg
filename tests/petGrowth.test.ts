import { describe, it, expect } from 'vitest'
import { PET_MAX_LEVEL, petAttrsAtLevel, petEvolutionOf } from '../shared/pet'
import { PET_SPECIES } from '../shared/pet'

/** 成长曲线与进化完全 demo 自创：官方只核实了召唤物存在，等级上限也查不到 */
describe('灵兽成长与进化', () => {
  it('1 级属性等于图鉴 base，每级按 growth 线性增长', () => {
    for (const id of ['kun', 'lingdie', 'xuangui'] as const) {
      const s = PET_SPECIES[id]
      expect(petAttrsAtLevel(id, 1)).toEqual(s.base)
      for (const k of ['wuli', 'zhili', 'tizhi', 'minjie'] as const) {
        expect(petAttrsAtLevel(id, 7)[k]).toBe(s.base[k] + s.growth[k] * 6)
      }
    }
  })

  it('等级夹在 [1, PET_MAX_LEVEL]，非有限等级退回 1 级', () => {
    const s = PET_SPECIES.kun
    expect(petAttrsAtLevel('kun', 0)).toEqual(petAttrsAtLevel('kun', 1))
    expect(petAttrsAtLevel('kun', -5)).toEqual(petAttrsAtLevel('kun', 1))
    expect(petAttrsAtLevel('kun', Number.NaN)).toEqual(petAttrsAtLevel('kun', 1))
    expect(petAttrsAtLevel('kun', 999)).toEqual(petAttrsAtLevel('kun', PET_MAX_LEVEL))
    expect(petAttrsAtLevel('kun', PET_MAX_LEVEL).tizhi).toBe(s.base.tizhi + s.growth.tizhi * (PET_MAX_LEVEL - 1))
  })

  it('未知 id 返回全零属性，不借用任何现有宠物的数值', () => {
    expect(petAttrsAtLevel('no-such-pet', 10)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('进化按链逐级推进，到达终点后不再变', () => {
    expect(petEvolutionOf('lingdie', 1)).toEqual({ form: 'lingdie', stage: 1 })
    expect(petEvolutionOf('lingdie', 11)).toEqual({ form: 'lingdie', stage: 1 })
    expect(petEvolutionOf('lingdie', 12)).toEqual({ form: 'xueling', stage: 2 })
    expect(petEvolutionOf('lingdie', 19)).toEqual({ form: 'xueling', stage: 2 })
    expect(petEvolutionOf('lingdie', 20)).toEqual({ form: 'kun', stage: 3 })
    expect(petEvolutionOf('lingdie', PET_MAX_LEVEL)).toEqual({ form: 'kun', stage: 3 })
    expect(petEvolutionOf('kun', PET_MAX_LEVEL)).toEqual({ form: 'kun', stage: 1 })
  })

  it('进化后按新形态的 base/growth 派生属性', () => {
    const before = petAttrsAtLevel('lingdie', 12)
    const evolved = petEvolutionOf('lingdie', 12)
    expect(evolved.form).toBe('xueling')
    expect(petAttrsAtLevel('lingdie', 12)).toEqual(petAttrsAtLevel('xueling', 12))
    expect(before.tizhi).not.toBe(petAttrsAtLevel('lingdie', 11).tizhi)
  })

  it('未知 id 的进化结果是哨兵 stage 0，不进入任何链', () => {
    expect(petEvolutionOf('bogus', 30)).toEqual({ form: 'unknown', stage: 0 })
  })
})
