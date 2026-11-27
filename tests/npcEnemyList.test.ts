import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  ENEMIES, enemiesOf, enemyCount, enemyLine, isEnemy, enemyTargets,
} from '../shared/npc/npcEnemyList'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 敌人列表', () => {
  it('敌人都是有效 NPC，无自我为敌', () => {
    for (const id of ids) {
      for (const e of ENEMIES[id]) {
        expect(ids).toContain(e)
        expect(e).not.toBe(id)
      }
    }
  })

  it('enemiesOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(enemiesOf(bad)).toEqual([])
      expect(enemyCount(bad)).toBe(0)
      expect(enemyLine(bad)).toBe('')
      expect(isEnemy(bad, ids[0])).toBe(false)
      expect(enemyTargets(bad)).toEqual([])
    }
    const list = enemiesOf('huolang')
    expect(Array.isArray(list)).toBe(true)
    list.push('污染')
    expect(enemiesOf('huolang')).not.toContain('污染')
  })

  it('enemyCount 与名录一致，enemyTargets 列敌人', () => {
    for (const id of ids) {
      expect(enemyCount(id)).toBe(ENEMIES[id].length)
      for (const e of ENEMIES[id]) expect(enemyTargets(id)).toContain(e)
    }
  })

  it('isEnemy 双向检查', () => {
    for (const id of ids) {
      for (const e of ENEMIES[id]) expect(isEnemy(id, e)).toBe(true)
    }
    expect(isEnemy('huolang', 'huolang')).toBe(false)
    expect(isEnemy('huolang', 'nope')).toBe(false)
  })

  it('enemyLine 含敌人 id', () => {
    for (const id of ids) {
      if (ENEMIES[id].length) expect(enemyLine(id)).toContain(ENEMIES[id][0])
    }
    expect(enemyLine('nope')).toBe('')
  })
})
