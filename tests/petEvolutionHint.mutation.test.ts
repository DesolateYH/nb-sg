import { describe, expect, it } from 'vitest'
import { petEvolutionHint } from '../shared/petEvolutionHint'
import { PET_IDS, PET_SPECIES } from '../shared/pet'

describe('petEvolutionHint 变异硬化：等级小数向下取整', () => {
  it('小数等级向下取整后再算剩余等级（10.5 级与 10 级的提示一致）', () => {
    const id = PET_IDS.find((i) => {
      const sp = PET_SPECIES[i]
      return !!sp.evolveTo && sp.evolveAt > 11
    })
    if (!id) throw new Error('前提失败：没有进化门槛高于 11 级的灵兽')
    expect(petEvolutionHint(id, 10.5)).toEqual(petEvolutionHint(id, 10))
  })
})
