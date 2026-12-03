import { describe, it, expect } from 'vitest'
import { weeklyTasks, ROTATION_SIZE } from '../shared/guildTaskRotation'
import { GUILD_TASKS } from '../shared/guildTasks'

describe('帮会任务每周轮换（guildTaskRotation）', () => {
  it('每周给出 ROTATION_SIZE 条已解锁任务，按周依次轮转（demo 自创）', () => {
    expect(ROTATION_SIZE).toBe(2)
    expect(weeklyTasks(0, 3).map((t) => t.id)).toEqual(['patrol', 'gather'])
    expect(weeklyTasks(1, 3).map((t) => t.id)).toEqual(['gather', 'elite'])
    expect(weeklyTasks(2, 3).map((t) => t.id)).toEqual(['elite', 'patrol'])
    expect(weeklyTasks(3, 3).map((t) => t.id)).toEqual(['patrol', 'gather'])
  })

  it('同一周内两条任务不重复，且在 N 周内每条任务都会轮到', () => {
    const seen = new Set<string>()
    for (let w = 0; w < 30; w++) {
      const rows = weeklyTasks(w, 3)
      expect(rows.length).toBe(ROTATION_SIZE)
      expect(new Set(rows.map((t) => t.id)).size).toBe(rows.length)
      rows.forEach((t) => seen.add(t.id))
    }
    expect(seen.size).toBe(GUILD_TASKS.length)
  })

  it('只从已解锁任务里挑：1 级只剩巡逻一条，2 级给两条', () => {
    expect(weeklyTasks(0, 1).map((t) => t.id)).toEqual(['patrol'])
    expect(weeklyTasks(7, 1).map((t) => t.id)).toEqual(['patrol'])
    expect(weeklyTasks(0, 2).map((t) => t.id)).toEqual(['patrol', 'gather'])
  })

  it('等级为 0 或坏值时没有任务可轮', () => {
    expect(weeklyTasks(0, 0)).toEqual([])
    expect(weeklyTasks(0, NaN)).toEqual([])
  })

  it('坏周序号（负数、小数、NaN、无穷）给空数组，不抛错', () => {
    for (const w of [-1, 1.5, NaN, Infinity, -Infinity]) {
      expect(() => weeklyTasks(w, 3)).not.toThrow()
      expect(weeklyTasks(w, 3)).toEqual([])
    }
  })
})
