import { describe, it, expect } from 'vitest'
import { huntLog, huntSummary, killCountOf } from '../shared/world/eliteHuntLog'
import { ELITE_IDS } from '../shared/world/eliteLore'

describe('eliteHuntLog — 按击杀数生成的精英猎记', () => {
  it('六只精英都有猎记行，含次数与评价', () => {
    const rows = huntLog([])
    expect(rows.length).toBe(ELITE_IDS.length)
    for (const r of rows) expect(r.text.length).toBeGreaterThan(0)
  })

  it('击杀数按精英分别累计，重复 id 计入', () => {
    expect(killCountOf('e1', ['e1', 'e1', 'e2'])).toBe(2)
    expect(killCountOf('e2', ['e1', 'e1', 'e2'])).toBe(1)
    const rows = huntLog(['e1', 'e1', 'e1'])
    expect(rows.find((r) => r.eliteId === 'e1')!.count).toBe(3)
    expect(rows.find((r) => r.eliteId === 'e1')!.rank).toBeGreaterThan(0)
  })

  it('汇总给出击杀精英种数与总次数', () => {
    const s = huntSummary(['e1', 'e1', 'e2'])
    expect(s.kinds).toBe(2)
    expect(s.total).toBe(3)
    expect(s.text).toContain('/')
  })

  it('坏输入：未知 id / 原型键 / 非数组安全处理', () => {
    expect(killCountOf('toString', ['e1'])).toBe(0)
    expect(killCountOf('e1', null as never)).toBe(0)
    expect(huntLog(null as never).length).toBe(ELITE_IDS.length)
    expect(huntSummary(null as never).total).toBe(0)
    expect(huntSummary(['nope', 'toString']).kinds).toBe(0)
  })
})
