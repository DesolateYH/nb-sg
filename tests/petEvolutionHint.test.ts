import { describe, it, expect } from 'vitest'
import { petEvolutionHint } from '../shared/petEvolutionHint'
import { PET_IDS, PET_MAX_LEVEL, PET_SPECIES, petEvolutionOf } from '../shared/pet'

describe('petEvolutionHint 距离下一次进化还差多少级', () => {
  it('未知 id 返回 unknown 且文案为空', () => {
    const h = petEvolutionHint('nope', 5)
    expect(h.state).toBe('unknown')
    expect(h.text).toBe('')
  })

  it('没有进化链的灵兽判为终点形态', () => {
    const h = petEvolutionHint('kun', 1)
    expect(PET_SPECIES.kun.evolveTo).toBeNull()
    expect(h.state).toBe('final')
    expect(h.nextForm).toBeNull()
    expect(h.levelsLeft).toBe(0)
  })

  it('未到进化等级时给出还差的级数与下一形态名', () => {
    const lingdie = PET_SPECIES.lingdie
    const h = petEvolutionHint('lingdie', 1)
    expect(h.state).toBe('pending')
    expect(h.nextForm).toBe(lingdie.evolveTo)
    expect(h.levelsLeft).toBe(lingdie.evolveAt - 1)
    expect(h.text).toContain(PET_SPECIES[lingdie.evolveTo!].name)
    expect(h.text).toContain(String(lingdie.evolveAt - 1))
  })

  it('到达进化等级后，还差的级数按新形态重新计算', () => {
    const lingdie = PET_SPECIES.lingdie
    const evolved = petEvolutionOf('lingdie', lingdie.evolveAt).form
    const h = petEvolutionHint('lingdie', lingdie.evolveAt)
    expect(evolved).not.toBe('lingdie')
    if (PET_SPECIES[evolved as keyof typeof PET_SPECIES].evolveTo === null) {
      expect(h.state).toBe('final')
    } else {
      expect(h.state).toBe('pending')
      expect(h.nextForm).toBe(PET_SPECIES[evolved as keyof typeof PET_SPECIES].evolveTo)
    }
  })

  it('非有限等级按 1 级处理，不抛错', () => {
    expect(petEvolutionHint('lingdie', Number.NaN)).toEqual(petEvolutionHint('lingdie', 1))
    expect(petEvolutionHint('lingdie', Number.POSITIVE_INFINITY).state).not.toBe('unknown')
  })

  it('等级超过上限时按上限计算', () => {
    expect(petEvolutionHint('lingdie', 999)).toEqual(petEvolutionHint('lingdie', PET_MAX_LEVEL))
  })

  it('任何灵兽在任何等级下 levelsLeft 都是非负整数', () => {
    for (const id of PET_IDS) {
      for (let lv = 1; lv <= PET_MAX_LEVEL; lv++) {
        const h = petEvolutionHint(id, lv)
        expect(Number.isInteger(h.levelsLeft)).toBe(true)
        expect(h.levelsLeft).toBeGreaterThanOrEqual(0)
      }
    }
  })
})
