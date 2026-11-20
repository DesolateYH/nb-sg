import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import {
  DUNGEON_DEFS, dungeonIds, dungeonLayerCount, dungeonOf, isDungeonId,
} from '../shared/dungeon'
import type { DungeonId } from '../shared/dungeon'

describe('副本定义表', () => {
  const list = Object.values(DUNGEON_DEFS)

  it('至少四张，对应四带，每张字段都填全', () => {
    expect(list.length).toBeGreaterThanOrEqual(4)
    for (const d of list) {
      expect(typeof d.id, d.id).toBe('string')
      expect(d.name.length, d.id).toBeGreaterThan(0)
      expect(d.desc.length, d.id).toBeGreaterThan(0)
      expect(Number.isInteger(d.entryLevel) && d.entryLevel > 0, d.id).toBe(true)
      expect(Number.isInteger(d.layers) && d.layers >= 1, d.id).toBe(true)
      expect(Number.isInteger(d.wavesPerLayer) && d.wavesPerLayer >= 1, d.id).toBe(true)
      expect(typeof d.bossName, d.id).toBe('string')
      expect(d.bossName.length, d.id).toBeGreaterThan(0)
    }
  })

  it('每张的 boss 都是真怪种', () => {
    for (const d of list) {
      expect(Object.prototype.hasOwnProperty.call(MOBS, d.bossMob), d.id).toBe(true)
    }
  })

  it('入口等级按带递增 —— 玩家不会在竹林就撞上乱石岗的门槛', () => {
    const byLayer = list.slice().sort((a, b) => a.layers - b.layers)
    for (let i = 1; i < byLayer.length; i++) {
      expect(byLayer[i].entryLevel, byLayer[i].id).toBeGreaterThan(byLayer[i - 1].entryLevel)
    }
  })

  it('dungeonOf 只认自有属性 —— 原型键 / 数组 / 数字查不出副本', () => {
    expect(dungeonOf('toString' as DungeonId)).toBeNull()
    expect(dungeonOf('__proto__' as DungeonId)).toBeNull()
    expect(dungeonOf('constructor' as DungeonId)).toBeNull()
    expect(dungeonOf(['zhulin_miyuan'] as unknown as DungeonId)).toBeNull()
    expect(dungeonOf(1 as unknown as DungeonId)).toBeNull()
    expect(dungeonOf(null as unknown as DungeonId)).toBeNull()
  })

  it('dungeonOf 认得每一张表里的副本', () => {
    for (const id of dungeonIds()) {
      expect(dungeonOf(id)?.id).toBe(id)
    }
  })

  it('isDungeonId 与 dungeonOf 同口径', () => {
    for (const id of dungeonIds()) expect(isDungeonId(id)).toBe(true)
    for (const bad of ['toString', 'nope', '', 42, null, ['zhulin_miyuan']]) {
      expect(isDungeonId(bad)).toBe(false)
    }
  })

  it('dungeonLayerCount 报一张副本的层数；坏 def 报 0', () => {
    const first = dungeonOf(dungeonIds()[0])!
    expect(dungeonLayerCount(first)).toBe(first.layers)
    expect(dungeonLayerCount(null as unknown as typeof first)).toBe(0)
  })
})
