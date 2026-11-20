import { describe, it, expect } from 'vitest'
import { validateDungeonParty, dungeonPartyHint } from '../shared/dungeonParty'
import { DUNGEON_DEFS } from '../shared/dungeon'

describe('副本组队校验', () => {
  const mk = (levels: number[]) => levels.map((level) => ({ level }))

  it('单人满级可进；坏副本 id 直接拒绝', () => {
    expect(validateDungeonParty('zhulin_miyuan', mk([10]), 0).ok).toBe(true)
    expect(validateDungeonParty('nope' as never, mk([10]), 0).ok).toBe(false)
  })

  it('低于入口等级的成员进不去，理由点名第几个', () => {
    const r = validateDungeonParty('luanshi_shenyuan', mk([12, 9]), 0)
    expect(r.ok).toBe(false)
    expect(r.reason).toMatch(/9/)
  })

  it('人数超过 4 被拒，空队被拒', () => {
    expect(validateDungeonParty('zhulin_miyuan', mk([1, 1, 1, 1, 1]), 0).ok).toBe(false)
    expect(validateDungeonParty('zhulin_miyuan', [], 0).ok).toBe(false)
    expect(validateDungeonParty('zhulin_miyuan', null as never, 0).ok).toBe(false)
  })

  it('队长下标越界被拒', () => {
    expect(validateDungeonParty('zhulin_miyuan', mk([1, 1]), 2).ok).toBe(false)
    expect(validateDungeonParty('zhulin_miyuan', mk([1, 1]), -1).ok).toBe(false)
  })

  it('等级 NaN / 负数的成员不算达标', () => {
    expect(validateDungeonParty('xigu_xianguan', mk([NaN]), 0).ok).toBe(false)
    expect(validateDungeonParty('xigu_xianguan', mk([-1]), 0).ok).toBe(false)
  })

  it('hint 含副本名与入口等级', () => {
    const def = DUNGEON_DEFS['guji_youyuan']
    const h = dungeonPartyHint('guji_youyuan')
    expect(h).toContain(def.name)
    expect(h).toContain(String(def.entryLevel))
    expect(dungeonPartyHint('nope' as never)).toBe('')
  })
})
