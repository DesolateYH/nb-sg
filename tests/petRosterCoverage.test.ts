import { describe, it, expect } from 'vitest'
import { petRosterCoverage } from '../shared/petRosterCoverage'

describe('petRosterCoverage 出战阵容的五行覆盖', () => {
  it('空阵容：五行链上每个属性都是缺口，没有覆盖', () => {
    expect(petRosterCoverage([])).toEqual({
      covers: [],
      gaps: ['shui', 'mu', 'jin', 'huo', 'tu'],
    })
  })

  it('灵鲲（水）只覆盖火；灵蝶（木）再覆盖土', () => {
    expect(petRosterCoverage([{ id: 'kun' }])).toEqual({
      covers: ['huo'],
      gaps: ['shui', 'mu', 'jin', 'tu'],
    })
    expect(petRosterCoverage([{ id: 'kun' }, { id: 'lingdie' }])).toEqual({
      covers: ['huo', 'tu'],
      gaps: ['shui', 'mu', 'jin'],
    })
  })

  it('无效条目（非对象、未知 id）不计入覆盖', () => {
    expect(petRosterCoverage([null, 'kun', { id: 'nope' }])).toEqual({
      covers: [],
      gaps: ['shui', 'mu', 'jin', 'huo', 'tu'],
    })
  })

  it('非数组输入按空阵容处理', () => {
    expect(petRosterCoverage(undefined).covers).toEqual([])
  })
})
