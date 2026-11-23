import { describe, it, expect } from 'vitest'
import { npcWhereabouts, SCHEDULE_NPCS, SCHEDULE_PERIOD } from '../shared/world/npcSchedule'

describe('npcSchedule — 按 tick 的 NPC 所在地叙事', () => {
  it('三名 NPC 都有日程，每档有地点与说明', () => {
    for (const id of SCHEDULE_NPCS) {
      for (const t of [0, SCHEDULE_PERIOD, SCHEDULE_PERIOD * 2]) {
        const w = npcWhereabouts(id, t)
        expect(w).not.toBeNull()
        expect(w!.place.length).toBeGreaterThan(0)
        expect(w!.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('同一 NPC 不同时段所在地不同', () => {
    const a = npcWhereabouts('huolang', 0)
    const b = npcWhereabouts('huolang', SCHEDULE_PERIOD)
    expect(a!.place).not.toBe(b!.place)
  })

  it('周期回绕，同 tick 同结果', () => {
    expect(npcWhereabouts('tiejiang', 0)).toEqual(npcWhereabouts('tiejiang', SCHEDULE_PERIOD * 3))
    expect(npcWhereabouts('tiejiang', 7)).toEqual(npcWhereabouts('tiejiang', 7))
  })

  it('坏输入返回 null', () => {
    expect(npcWhereabouts('nope', 0)).toBeNull()
    expect(npcWhereabouts('toString', 0)).toBeNull()
    expect(npcWhereabouts('huolang', NaN)).toBeNull()
    expect(npcWhereabouts('huolang', -1)).toBeNull()
  })
})
