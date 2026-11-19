import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { bumpBounty } from '../server/combatResolve'
import type { BountyState } from '../shared/bounty'

function setup(killed: unknown) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.players.set(p.id, p)
  p.bounty = { id: 'zhuyeqing', killed } as unknown as BountyState
  return { room, p }
}

describe('悬赏进度的坏输入', () => {
  it('字符串 killed 不会拼成字符串，进度仍是数字且能正常交差', () => {
    const { room, p } = setup('4')
    bumpBounty(room, p)
    expect(typeof p.bounty?.killed).toBe('number')
    expect(p.bounty?.killed).toBe(1)
    for (let i = 0; i < 4; i++) bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(5)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('已够'))).toBe(true)
  })

  it('NaN killed 不会永久卡死', () => {
    const { room, p } = setup(Number.NaN)
    bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(1)
  })

  it('负数被归零后重新开始', () => {
    const { room, p } = setup(-3)
    bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(1)
  })

  it('正常进度逐位不变', () => {
    const { room, p } = setup(4)
    bumpBounty(room, p)
    expect(p.bounty?.killed).toBe(5)
  })
})
