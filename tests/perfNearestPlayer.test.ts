import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room } from '../server/room'
import { nearestPlayer } from '../server/loop'

interface M { x: number; y: number }

/**
 * 性能：nearestPlayer 每只怪每子步都对所有活玩家开方。当前最优距离 bestD
 * 一旦确定，任一轴的绝对差 >= bestD 的玩家欧氏距离必然 >= bestD，直接跳过。
 * 用 spy 数 Math.hypot 调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

function addPlayers(room: Room, coords: [number, number][]): void {
  coords.forEach(([x, y], i) => {
    room.players.set(`p${i}`, { id: `p${i}`, x, y, dead: false } as never)
  })
}

describe('nearestPlayer 当前最优轴早退', () => {
  it('玩家沿 x 拉得很开时，只有第一个需要开方', () => {
    const room = new Room()
    addPlayers(room, [[100, 0], [1000, 0], [2000, 0], [3000, 0]])
    const spy = vi.spyOn(Math, 'hypot')
    const got = nearestPlayer(room, { x: 0, y: 0 } as never)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(got).toEqual({ x: 100, y: 0 })
  })

  it('近处玩家仍会被选中，且开方次数不超过玩家数', () => {
    const room = new Room()
    addPlayers(room, [[1000, 0], [5, 0], [2000, 0]])
    const spy = vi.spyOn(Math, 'hypot')
    const got = nearestPlayer(room, { x: 0, y: 0 } as never)
    expect(got).toEqual({ x: 5, y: 0 })
    expect(spy.mock.calls.length).toBeLessThanOrEqual(3)
  })

  it('并列取先出现的那个（严格 >= 的边界不变）', () => {
    const room = new Room()
    addPlayers(room, [[100, 0], [100, 0]])
    expect(nearestPlayer(room, { x: 0, y: 0 } as never)).toEqual({ x: 100, y: 0 })
  })

  it('没有活玩家时返回 null', () => {
    const room = new Room()
    addPlayers(room, [[1, 1]])
    room.players.get('p0')!.dead = true
    expect(nearestPlayer(room, { x: 0, y: 0 } as never)).toBeNull()
  })
})
