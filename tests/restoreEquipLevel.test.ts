import { describe, it, expect } from 'vitest'
import { newPlayer, Room } from '../server/room'
import { restoreProfile, type SavedProfile } from '../shared/domain/player/profile'
import type { Equipped } from '../shared/equip'

function saved(level: number, equipped: Partial<Equipped>): SavedProfile {
  return {
    nickname: '甲', cls: 'jianshi', level, exp: 0, hp: 100, wuzhu: 0,
    inventory: [], equipped: { weapon: null, armor: null, accessory: null, ...equipped },
    bounty: null, stats: {} as SavedProfile['stats'], visited: [],
  }
}

function restore(level: number, equipped: Partial<Equipped>) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  restoreProfile(p, saved(level, equipped))
  return p
}

describe('恢复存档时的装备等级闸', () => {
  it('等级不够的装备被脱下，不能绕过 handleEquip 的等级要求', () => {
    const p = restore(1, { weapon: 'chitiezhongjian' })
    expect(p.equipped.weapon).toBeNull()
  })

  it('等级够的装备照常穿上', () => {
    const p = restore(12, { weapon: 'chitiezhongjian' })
    expect(p.equipped.weapon).toBe('chitiezhongjian')
  })

  it('每个部位各自判等级，互不牵连', () => {
    const p = restore(1, { weapon: 'tiejian', armor: 'xuanshihuxin', accessory: 'yupei' })
    expect(p.equipped.weapon).toBe('tiejian') // 1 级武器
    expect(p.equipped.armor).toBeNull() // 12 级护甲
    expect(p.equipped.accessory).toBeNull() // 3 级饰品，1 级也穿不了
  })
})
