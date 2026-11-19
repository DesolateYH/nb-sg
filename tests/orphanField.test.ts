import { describe, it, expect } from 'vitest'
import { resolvePlayerAction, stepFields } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'

function setup(kind: 'burn' | 'guard') {
  const room = new Room()
  const p = newPlayer('p', '甲', 'youxia', room.map)
  p.level = 50
  p.x = 1200
  p.y = 1200
  room.players.set(p.id, p)
  const name = kind === 'burn' ? '炙火长箭' : '御箭阵'
  const slot = CLASSES.youxia.moves.findIndex((m) => m.name === name)
  resolvePlayerAction(room, p, slot, p.x + 100, p.y)
  const field = [...room.fields.values()][0]
  if (!field) throw new Error('应有阵法')
  return { room, p, field }
}

function mobNear(room: Room, x: number, y: number, id: string) {
  const m = newMob({ id, type: 'zhuyeqing', x, y })
  m.x = x
  m.y = y
  room.mobs.set(m.id, m)
  return m
}

describe('施法者离线后的残留阵法', () => {
  it('燃烧阵在施法者离场后不再给怪续状态（怪侧不再受害）', () => {
    const { room, p, field } = setup('burn')
    const m = mobNear(room, field.x + 20, field.y, 'm-inside')
    for (let i = 0; i < 3; i++) stepFields(room)
    expect(m.statuses.some((s) => s.id === 'zhongdu')).toBe(true)
    m.statuses.length = 0
    room.players.delete(p.id)
    for (let i = 0; i < 3; i++) stepFields(room)
    expect(m.statuses).toEqual([])
  })

  it('护阵在施法者离场后也不再给其他玩家续盾', () => {
    const { room, p, field } = setup('guard')
    const ally = newPlayer('a', '队友', 'jianshi', room.map)
    ally.x = field.x + 20
    ally.y = field.y
    room.players.set(ally.id, ally)
    for (let i = 0; i < 3; i++) stepFields(room)
    expect(ally.statuses.some((s) => s.id === 'xiandun')).toBe(true)
    ally.statuses.length = 0
    room.players.delete(p.id)
    for (let i = 0; i < 3; i++) stepFields(room)
    expect(ally.statuses).toEqual([])
  })

  it('施法者仍在场时行为逐位不变', () => {
    const { room, field } = setup('burn')
    const m = mobNear(room, field.x + 20, field.y, 'm-ok')
    for (let i = 0; i < 3; i++) stepFields(room)
    expect(m.statuses.some((s) => s.id === 'zhongdu')).toBe(true)
    expect(room.fields.has(field.id)).toBe(true)
  })
})
