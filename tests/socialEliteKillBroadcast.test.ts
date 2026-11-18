import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { killMob } from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import { MOBS } from '../shared/mobs'
import type { GameEvent } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) room.addPlayer(newPlayer(id, `${id}甲`, 'jianshi', room.map), ctx(id))
  spawnAllMobs(room)
  return room
}

function idsOfEliteNotice(room: Room): string[] {
  return [...new Set(room.events
    .filter((e): e is Extract<GameEvent, { type: 'notice' }> => (
      e.type === 'notice' && e.text.includes('击败了守关精英')
    ))
    .map((e) => e.playerId))].sort()
}

describe('守关精英击杀的全场播报', () => {
  it('有人击败精英时全场都知道是谁打哪只', () => {
    const room = roomWith(['a', 'b', 'c'])
    const elite = [...room.mobs.values()].find((m) => m.elite)!
    room.events = []

    killMob(room, elite, 'a', () => 0.99)

    expect(idsOfEliteNotice(room)).toEqual(['a', 'b', 'c'])
    const text = room.events.find((e) => e.type === 'notice'
      && e.text.includes('击败了守关精英')) as Extract<GameEvent, { type: 'notice' }>
    expect(text.text).toContain('a甲')
    expect(text.text).toContain(MOBS[elite.type].name)
  })

  it('普通怪不播报，避免刷屏', () => {
    const room = roomWith(['a', 'b'])
    const mob = [...room.mobs.values()].find((m) => !m.elite)!
    room.events = []

    killMob(room, mob, 'a', () => 0.99)

    expect(idsOfEliteNotice(room)).toEqual([])
  })

  it('无主击杀不播报（没有可归属的击杀者）', () => {
    const room = roomWith(['a', 'b'])
    const elite = [...room.mobs.values()].find((m) => m.elite)!
    room.events = []

    killMob(room, elite, null, () => 0.99)

    expect(idsOfEliteNotice(room)).toEqual([])
  })

  it('播报不改变精英的战绩与经验归属', () => {
    const room = roomWith(['a', 'b'])
    const elite = [...room.mobs.values()].find((m) => m.elite)!
    room.events = []
    const before = room.players.get('a')!.stats.elites

    killMob(room, elite, 'a', () => 0.99)

    expect(room.players.get('a')!.stats.elites).toBe(before + 1)
    expect(room.players.get('b')!.stats.elites).toBe(0)
  })
})
