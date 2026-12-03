import { describe, it, expect } from 'vitest'
import { petMilestonesOf, nextPetMilestone, PET_MILESTONES } from '../shared/petMilestone'
import { PET_MAX_LEVEL, PET_SPECIES } from '../shared/pet'
import { PET_AFFECTION_MAX, PET_AFFECTION_TIERS } from '../shared/petAffection'

describe('PET_MILESTONES 里程碑表', () => {
  it('固定七条，key 不重复', () => {
    expect(PET_MILESTONES.length).toBe(7)
    const keys = PET_MILESTONES.map((m) => m.key)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('petMilestonesOf 宠物里程碑', () => {
  it('未知 id 返回空列表', () => {
    expect(petMilestonesOf('nope', 30, 1000)).toEqual([])
    expect(petMilestonesOf('toString', 30, 1000)).toEqual([])
    expect(petMilestonesOf(undefined, 30, 1000)).toEqual([])
  })

  it('没有进化链的灵兽不列出进化里程碑', () => {
    const kun = PET_SPECIES.kun
    expect(kun.evolveTo).toBeNull()
    const keys = petMilestonesOf('kun', 1, 0).map((r) => r.key)
    expect(keys).not.toContain('evolve')
    expect(keys.length).toBe(PET_MILESTONES.length - 1)
  })

  it('有进化链的灵兽列出进化里程碑', () => {
    const lingdie = PET_SPECIES.lingdie
    expect(lingdie.evolveTo).not.toBeNull()
    const keys = petMilestonesOf('lingdie', 1, 0).map((r) => r.key)
    expect(keys).toContain('evolve')
  })

  it('1 级、亲密度 0 时一条都没达成', () => {
    const rows = petMilestonesOf('lingdie', 1, 0)
    expect(rows.every((r) => r.reached === false)).toBe(true)
  })

  it('达到 5 级只点亮 level5，不点亮更高的等级项', () => {
    const rows = petMilestonesOf('kun', 5, 0)
    const lit = rows.filter((r) => r.reached).map((r) => r.key)
    expect(lit).toEqual(['level5'])
  })

  it('满级且亲密度满时所有适用项全部达成', () => {
    const rows = petMilestonesOf('lingdie', PET_MAX_LEVEL, PET_AFFECTION_MAX)
    expect(rows.every((r) => r.reached)).toBe(true)
  })

  it('进化里程碑只在达到进化等级后点亮', () => {
    const at = PET_SPECIES.lingdie.evolveAt
    const before = petMilestonesOf('lingdie', at - 1, 0).find((r) => r.key === 'evolve')
    const after = petMilestonesOf('lingdie', at, 0).find((r) => r.key === 'evolve')
    expect(before?.reached).toBe(false)
    expect(after?.reached).toBe(true)
  })

  it('亲近档位的亲密度点亮心意相通', () => {
    const bond = PET_AFFECTION_TIERS[2].min
    const below = petMilestonesOf('kun', 1, bond - 1).find((r) => r.key === 'bond')
    const at = petMilestonesOf('kun', 1, bond).find((r) => r.key === 'bond')
    expect(below?.reached).toBe(false)
    expect(at?.reached).toBe(true)
  })

  it('非有限等级与亲密度按 0 处理，不抛错也不点亮', () => {
    const rows = petMilestonesOf('kun', Number.NaN, Number.POSITIVE_INFINITY)
    expect(rows.some((r) => r.reached)).toBe(false)
  })
})

describe('nextPetMilestone 下一个未达成的里程碑', () => {
  it('按表顺序返回第一个未达成项', () => {
    expect(nextPetMilestone('kun', 1, 0)?.key).toBe('level5')
  })

  it('全部适用项达成后返回 null', () => {
    expect(nextPetMilestone('kun', PET_MAX_LEVEL, PET_AFFECTION_MAX)).toBeNull()
  })

  it('未知 id 返回 null', () => {
    expect(nextPetMilestone('nope', 1, 0)).toBeNull()
  })

  it('返回的行带有可读的名称与所需条件', () => {
    const next = nextPetMilestone('kun', 1, 0)
    expect(next?.name.length).toBeGreaterThan(0)
    expect(next?.need.length).toBeGreaterThan(0)
  })
})
