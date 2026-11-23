import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { CLASSES } from '../shared/classes'
import type { FieldState, PlayerState } from '../shared/types'

function setup() {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 25
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const other = newPlayer('q', '乙', 'youxia', room.map)
  other.level = 25
  other.x = 1400
  other.y = 1200
  room.players.set(other.id, other)
  return { room, p, other }
}

function cast(room: Room, p: PlayerState, kind: FieldState['kind']): void {
  const specKind = kind === 'arrow' ? 'arrow_field' : 'trap_field'
  const slot = CLASSES.youxia.moves.findIndex((m) => m.spec.kind === specKind)
  resolvePlayerAction(room, p, slot, p.x + 100, p.y)
}

function notices(room: Room): { playerId?: string; text: string }[] {
  return room.events
    .filter((e) => e.type === 'notice')
    .map((e) => ({ playerId: (e as { playerId?: string }).playerId, text: (e as { text: string }).text }))
}

describe('阵法互斥的玩家反馈', () => {
  it('第一次放阵法不提示——没有旧阵被顶掉', () => {
    const { room, p } = setup()
    cast(room, p, 'arrow')
    expect(notices(room)).toEqual([])
  })

  it.each([
    ['arrow', 'trap'],
    ['trap', 'arrow'],
    ['arrow', 'arrow'],
  ] as const)('%s 被 %s 取代时给施法者一条提示，说明旧阵消失', (before, after) => {
    const { room, p } = setup()
    cast(room, p, before)
    room.events.length = 0
    cast(room, p, after)
    const ns = notices(room)
    expect(ns).toHaveLength(1)
    expect(ns[0].playerId).toBe(p.id)
    expect(ns[0].text).toContain('阵法')
    expect(ns[0].text).toContain('消失')
  })

  it('不打扰没放阵法的其他人', () => {
    const { room, p, other } = setup()
    cast(room, p, 'arrow')
    cast(room, other, 'arrow')
    room.events.length = 0
    cast(room, p, 'trap')
    const ns = notices(room)
    expect(ns).toHaveLength(1)
    expect(ns[0].playerId).toBe(p.id)
  })

  it('只有真的顶掉旧阵才提示；阵法自然到期后重放不提示', () => {
    const { room, p } = setup()
    cast(room, p, 'arrow')
    room.fields.clear()
    room.events.length = 0
    cast(room, p, 'trap')
    expect(notices(room)).toEqual([])
  })
})
