import { describe, expect, it } from 'vitest'
import { CLASSES } from '../shared/classes'
import { accuracyFromStatuses } from '../shared/accuracy'
import { applyStatus, type StatusInstance } from '../shared/status'

describe('官方仙术士15级凝神静心：破邪命中+40', () => {
  it('招式存在且 level=15，官方出处标注正确', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '凝神静心')
    expect(m).toBeDefined()
    expect(m?.level).toBe(15)
    expect(m?.official.level).toBe(15)
  })

  it('原型是己方 buff，挂 poxie 命中+40', () => {
    const m = CLASSES.xianshushi.moves.find((x) => x.name === '凝神静心')!
    expect(m.spec.kind).toBe('ally_buff')
    if (m.spec.kind !== 'ally_buff') return
    const poxie = m.spec.applies.find((a) => a.id === 'poxie')
    expect(poxie?.mag).toBe(40)
  })

  it('破邪点数进入命中汇总', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'poxie', 15, 40)
    expect(accuracyFromStatuses(list)).toBe(40)
  })
})
