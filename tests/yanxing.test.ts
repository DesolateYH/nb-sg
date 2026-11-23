import { describe, expect, it } from 'vitest'
import { CLASSES } from '../shared/classes'
import { evasionFromStatuses } from '../shared/accuracy'
import { applyStatus, type StatusInstance } from '../shared/status'

describe('官方仙术士10级燕行术补全轻灵（回避+8）', () => {
  it('燕行术同时挂疾影与轻灵，轻灵为官方回避+8', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '燕行术')!
    expect(m.spec.kind).toBe('ally_buff')
    if (m.spec.kind !== 'ally_buff') return
    const qing = m.spec.applies.find((a) => a.id === 'qingling')
    expect(qing).toBeDefined()
    expect(qing?.mag).toBe(8)
    expect(m.spec.applies.some((a) => a.id === 'jiying')).toBe(true)
  })

  it('轻灵按官方点数喂进回避汇总', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'qingling', 15, 8)
    expect(evasionFromStatuses(list)).toBe(8)
  })
})
