import { describe, it, expect, vi, afterEach } from 'vitest'
import { grabDrop } from '../server/net'
import { Room } from '../server/room'
import { PICKUP_RANGE } from '../shared/constants'
import type { DropState } from '../shared/types'
import type { PlayerState } from '../shared/types'

afterEach(() => vi.restoreAllMocks())

function player(): PlayerState {
  return { id: 'u', x: 100, y: 100, dead: false, inventory: [] } as unknown as PlayerState
}
function drop(over: Partial<DropState> = {}): DropState {
  return {
    id: 'd', itemId: 'zhusun', count: 1, x: 100, y: 100, ownerId: null, ttl: 40,
    ...over,
  } as DropState
}

describe('grabDrop 拾取距离的轴早退', () => {
  it('任一轴超过 PICKUP_RANGE 时直接判远，一次开方都不做', () => {
    const room = new Room()
    const spy = vi.spyOn(Math, 'hypot')
    expect(grabDrop(room, player(), drop({ x: 100 + PICKUP_RANGE + 1 }))).toBe('far')
    expect(spy).not.toHaveBeenCalled()
  })

  it('近处仍照常拾取，开方保留', () => {
    const room = new Room()
    const spy = vi.spyOn(Math, 'hypot')
    expect(grabDrop(room, player(), drop({ x: 105 }))).toBe('ok')
    expect(spy).toHaveBeenCalledTimes(1)
    expect(room.drops.size).toBe(0)
  })

  it('NaN 坐标仍判远（早退不能把非有限坐标放进来）', () => {
    const room = new Room()
    expect(grabDrop(room, player(), drop({ x: NaN }))).toBe('far')
  })
})
