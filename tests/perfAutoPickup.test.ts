import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { runTick } from '../server/loop'

/**
 * 性能：autoPickup 对每个有主的掉落都先建候选数组再无条件 sort，即使队伍里
 * 只有一个「人」（没组队时 partyOf 返回 [自己]）或那个人根本不存在。排序在
 * 0/1 个候选时是纯无用功。用 spy 数 sort 调用次数（按比较器来源区分是哪一处
 * sort —— separateMobs 自己也会 sort 一次空表，但比较器不同）。
 */
afterEach(() => vi.restoreAllMocks())

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function pickupSorts(spy: ReturnType<typeof vi.spyOn>): unknown[] {
  return spy.mock.calls.filter((call: unknown[]) => {
    const cmp = call[0] as ((a: unknown, b: unknown) => number) | undefined
    return cmp !== undefined && cmp.toString().includes('dist')
  })
}

describe('autoPickup 跳过无谓排序', () => {
  it('掉落无人在场时不再调用候选排序比较器（仍推进 tick）', () => {
    const room = new Room()
    room.drops.set('d1', {
      id: 'd1', itemId: 'wuzhu', count: 1,
      x: 100, y: 100, ttl: 40, ownerId: 'ghost',
    })
    const spy = vi.spyOn(Array.prototype, 'sort')
    runTick(room)
    expect(pickupSorts(spy)).toHaveLength(0)
    // 掉落没被捡走（owner 不存在），仍在地上
    expect(room.drops.has('d1')).toBe(true)
    expect(room.tick).toBe(1)
  })

  it('只有一个近处候选时也不排序，且仍能被捡走', () => {
    const room = new Room()
    const p = newPlayer('solo', '独行', 'jianshi', room.map)
    p.x = 100
    p.y = 100
    room.addPlayer(p, ctx('solo'))
    room.drops.set('d2', {
      id: 'd2', itemId: 'wuzhu', count: 1,
      x: 100, y: 100, ttl: 40, ownerId: 'solo',
    })
    const spy = vi.spyOn(Array.prototype, 'sort')
    runTick(room)
    expect(pickupSorts(spy)).toHaveLength(0)
    expect(room.drops.has('d2')).toBe(false)
  })
})
