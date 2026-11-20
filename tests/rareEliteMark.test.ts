import { describe, it, expect } from 'vitest'
import { MOB_SPAWNS } from '../shared/mobs'
import { rareEliteName } from '../shared/rareElite'
import { rareEliteMarks, rareEliteMarkCount } from '../client/ui/rareEliteMark'

describe('稀有精英地图标记', () => {
  it('六只精英刷新点各有一个标记，坐标取自 MOB_SPAWNS', () => {
    const marks = rareEliteMarks()
    expect(marks).toHaveLength(MOB_SPAWNS.filter((s) => s.elite).length)
    for (const m of marks) {
      expect(MOB_SPAWNS.some((s) => s.elite && s.x === m.x && s.y === m.y)).toBe(true)
    }
  })

  it('标记带名号，非空且与稀有精英名号一致', () => {
    const marks = rareEliteMarks()
    for (const m of marks) {
      expect(m.label.length).toBeGreaterThan(0)
      expect(m.label).toBe(rareEliteName(m.spawnId))
    }
    // 名号按象限派生，同象限的两只合法地同名 —— 不要求六只全不同
    expect(new Set(marks.map((m) => m.label)).size).toBeGreaterThanOrEqual(4)
  })

  it('count 与 marks 数量一致', () => {
    expect(rareEliteMarkCount()).toBe(rareEliteMarks().length)
  })
})
