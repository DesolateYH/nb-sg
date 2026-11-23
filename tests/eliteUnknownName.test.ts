import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { newMob } from '../server/spawner'
import { killMob } from '../server/combatResolve'

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.players.set(p.id, p)
  return { room, p }
}

describe('未知 type 的精英击杀广播', () => {
  it('不抛错中断 tick，用兜底名字报出精英被击败', () => {
    const { room, p } = setup()
    const m = newMob({ id: 'm1', type: 'zhuyeqing', elite: true, x: p.x + 30, y: p.y })
    m.type = 'chexiaole' as never // 未知 type：经验那一步已守卫，广播这步曾是裸读
    expect(() => killMob(room, m, p.id)).not.toThrow()
    const notice = room.events.find((e) => e.type === 'notice')
    expect(notice?.text).toContain('守关精英')
    expect(notice?.text).toContain('未知')
  })

  it('正常精英仍报出配置里的名字，兜底没有盖掉既有行为', () => {
    const { room, p } = setup()
    const m = newMob({ id: 'm1', type: 'zhuyeqing', elite: true, x: p.x + 30, y: p.y })
    killMob(room, m, p.id)
    const notice = room.events.find((e) => e.type === 'notice')
    expect(notice?.text).not.toContain('未知')
    expect(notice?.text).toContain('守关精英')
  })
})
