import { describe, it, expect } from 'vitest'
import { echoLine, echoesFor, ECHO_ACTIONS } from '../shared/world/regionEcho'

const TERRAINS = ['bamboo', 'creek', 'ruins', 'scree']

describe('regionEcho — 四带对同一动作的不同回响', () => {
  it('四带对「脚步」各有不同文字', () => {
    const lines = TERRAINS.map((t) => echoLine(t, 'step'))
    expect(lines.every((l) => l.length > 0)).toBe(true)
    expect(new Set(lines).size).toBe(4)
  })

  it('每种动作在四带都有文案', () => {
    for (const action of ECHO_ACTIONS) {
      for (const t of TERRAINS) expect(echoLine(t, action).length).toBeGreaterThan(0)
    }
  })

  it('echoesFor 返回该带全部动作的文案表', () => {
    const table = echoesFor('creek')
    expect(Object.keys(table).length).toBe(ECHO_ACTIONS.length)
    expect(table.step.length).toBeGreaterThan(0)
  })

  it('未知带 / 未知动作 / 原型键返回空串', () => {
    expect(echoLine('nope', 'step')).toBe('')
    expect(echoLine('bamboo', 'nope')).toBe('')
    expect(echoLine('toString', 'step')).toBe('')
    expect(echoLine(null, 'step')).toBe('')
    expect(echoesFor('toString')).toEqual({})
  })
})
