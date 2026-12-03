import { describe, it, expect } from 'vitest'
import { petChainOf } from '../shared/petChain'
import { PET_IDS, PET_SPECIES } from '../shared/pet'

describe('petChainOf 进化链展示', () => {
  it('未知 id 返回空数组', () => {
    expect(petChainOf('nope')).toEqual([])
    expect(petChainOf('constructor')).toEqual([])
    expect(petChainOf(null)).toEqual([])
  })

  it('没有进化链的灵兽只有自己一环，进化门槛为 0', () => {
    const chain = petChainOf('kun')
    expect(chain).toEqual([{ form: 'kun', name: PET_SPECIES.kun.name, evolveAt: 0 }])
  })

  it('有进化链的灵兽，第一环的门槛等于该物种的进化等级', () => {
    const chain = petChainOf('lingdie')
    expect(chain[0].form).toBe('lingdie')
    expect(chain[0].evolveAt).toBe(PET_SPECIES.lingdie.evolveAt)
    expect(chain[1].form).toBe(PET_SPECIES.lingdie.evolveTo)
  })

  it('最后一环是终点形态，门槛为 0', () => {
    for (const id of PET_IDS) {
      const chain = petChainOf(id)
      expect(chain.length).toBeGreaterThan(0)
      expect(chain[chain.length - 1].evolveAt).toBe(0)
    }
  })

  it('链上每一环的形态名与表一致，且不重复', () => {
    for (const id of PET_IDS) {
      const chain = petChainOf(id)
      const forms = chain.map((c) => c.form)
      expect(new Set(forms).size).toBe(forms.length)
      for (const step of chain) {
        expect(step.name).toBe(PET_SPECIES[step.form].name)
      }
    }
  })

  it('链长不超过 4 环（与 petEvolutionOf 的三跳上限一致）', () => {
    for (const id of PET_IDS) {
      expect(petChainOf(id).length).toBeLessThanOrEqual(4)
    }
  })
})
