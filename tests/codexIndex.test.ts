import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import { EQUIPS } from '../shared/equip'
import { ITEMS } from '../shared/items'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'
import {
  CODEX_ENTRIES, CODEX_TOTAL, codexEntries, codexEntryOf, codexCountByCategory,
  CODEX_RARITIES, type CodexCategory, type CodexRarity,
} from '../shared/codexIndex'

describe('图鉴索引', () => {
  it('四类条目从既有数据现取：怪物多一条守关精英，装备/采集/地标与源表等量', () => {
    expect(codexEntries('mob').length).toBe(Object.keys(MOBS).length + 1)
    expect(codexEntries('equip').length).toBe(Object.keys(EQUIPS).length)
    expect(codexEntries('gather').length).toBe(new Set(GATHER_NODES.map((n) => n.item)).size)
    expect(codexEntries('landmark').length).toBe(WAYSTATIONS.length)
    expect(CODEX_TOTAL).toBe(CODEX_ENTRIES.length)
  })

  it('条目名字来自既有表，不另抄一份', () => {
    for (const e of codexEntries('mob')) {
      if (e.sourceId === 'elite') { expect(e.name).toBe('守关精英'); continue }
      expect(e.name).toBe(MOBS[e.sourceId as keyof typeof MOBS].name)
    }
    for (const e of codexEntries('equip')) expect(e.name).toBe(ITEMS[e.sourceId as keyof typeof ITEMS].name)
    for (const e of codexEntries('gather')) expect(e.name).toBe(ITEMS[e.sourceId as keyof typeof ITEMS].name)
    for (const e of codexEntries('landmark')) {
      expect(e.name).toBe(WAYSTATIONS.find((w) => w.id === e.sourceId)!.name)
    }
  })

  it('每条 id 唯一，稀有度落在允许集合内，四类稀有度都出现', () => {
    const ids = CODEX_ENTRIES.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of CODEX_ENTRIES) {
      expect(CODEX_RARITIES).toContain(e.rarity)
      expect(e.need).toBeGreaterThan(0)
    }
    const seen = new Set<CodexRarity>(CODEX_ENTRIES.map((e) => e.rarity))
    expect([...seen].sort()).toEqual([...CODEX_RARITIES].sort())
  })

  it('分类统计等于逐类查询长度，非法分类给空数组', () => {
    const all = codexCountByCategory()
    for (const c of ['mob', 'equip', 'gather', 'landmark'] as CodexCategory[]) {
      expect(all[c]).toBe(codexEntries(c).length)
    }
    expect(codexEntries('bogus' as CodexCategory)).toEqual([])
  })

  it('按 id 查条目：未知 id、原型链键、非字符串一律给 null', () => {
    expect(codexEntryOf('mob:zhuyeqing')?.name).toBe('竹叶青')
    expect(codexEntryOf('nope')).toBeNull()
    expect(codexEntryOf('__proto__')).toBeNull()
    expect(codexEntryOf(['mob:zhuyeqing'] as unknown as string)).toBeNull()
  })
})
