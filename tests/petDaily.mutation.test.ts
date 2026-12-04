import { describe, expect, it } from 'vitest'
import { petDailyProgress, petDailyTasks } from '../shared/petDaily'

describe('petDaily 变异硬化：计数小数向下取整', () => {
  it('计数差半次时不算完成（4.5 次按 4 次计，目标 5 次未完成）', () => {
    const task = petDailyTasks(0).find((t) => t.target >= 2)
    if (!task) throw new Error('前提失败：当天三条任务都是单次目标')
    const progress = petDailyProgress(0, { [task.key]: task.target - 0.5 })
    const row = progress.rows.find((r) => r.key === task.key)
    if (!row) throw new Error('前提失败：当天任务里找不到该任务')
    expect(row.done).toBe(task.target - 1)
    expect(row.complete).toBe(false)
  })
})
