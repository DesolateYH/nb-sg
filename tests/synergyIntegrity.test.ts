import { describe, expect, it } from 'vitest'
import type { MoveDef } from '../shared/classes'
import { synergyIntegrityProblems } from '../shared/synergyIntegrity'

const move = (name: string, spec: object): MoveDef => ({
  name, level: 1, cd: 1, castTime: 0, spec: spec as MoveDef['spec'], official: { level: 1, range: null },
})

describe('synergyIntegrity 招式表数据自检', () => {
  it('现有六职业的招式表没有悬空的状态引用，也没有重名招式', () => {
    expect(synergyIntegrityProblems()).toEqual([])
  })

  it('挂了未知状态 id 的招式会被点名', () => {
    const table = {
      fake: {
        moves: [move('甲', { kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys', applies: [{ id: 'nope', duration: 1 }] })],
      },
    }
    const problems = synergyIntegrityProblems(table as never)
    expect(problems).toEqual(['fake:甲 挂了未知状态 nope'])
  })

  it('同职业内重名的招式会被点名', () => {
    const table = {
      fake: {
        moves: [
          move('乙', { kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys' }),
          move('乙', { kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys' }),
        ],
      },
    }
    expect(synergyIntegrityProblems(table as never)).toEqual(['fake 招式名重复：乙'])
  })
})
