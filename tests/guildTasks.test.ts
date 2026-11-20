import { describe, it, expect } from 'vitest'
import {
  GUILD_TASKS, TASK_BONUS_PER, TASK_BONUS_CAP, taskById, taskProgress,
  taskReward, availableTasks, dailyTaskBonus, taskSummary,
} from '../shared/guildTasks'

describe('帮会任务（guildTasks）', () => {
  it('三条任务的门槛/目标/奖励都随难度递增，常量是 demo 自创正数', () => {
    expect(GUILD_TASKS.length).toBe(3)
    expect(TASK_BONUS_PER).toBeGreaterThan(0)
    expect(TASK_BONUS_CAP).toBeGreaterThan(1)
    for (let i = 1; i < GUILD_TASKS.length; i++) {
      expect(GUILD_TASKS[i].minGuildLevel).toBeGreaterThanOrEqual(GUILD_TASKS[i - 1].minGuildLevel)
      expect(GUILD_TASKS[i].contribution).toBeGreaterThan(GUILD_TASKS[i - 1].contribution)
      expect(GUILD_TASKS[i].funds).toBeGreaterThan(GUILD_TASKS[i - 1].funds)
    }
  })

  it('taskById 认得全部任务，未知 id 与原型链键给 null', () => {
    for (const t of GUILD_TASKS) expect(taskById(t.id)).toBe(t)
    expect(taskById('nope')).toBeNull()
    expect(taskById('toString')).toBeNull()
    expect(taskById('' as string)).toBeNull()
    expect(() => taskById(null as unknown as string)).not.toThrow()
  })

  it('taskProgress 给当前/目标/比例/完成标记，超目标夹到目标，比例恒在 0..1', () => {
    const t = GUILD_TASKS[0]
    const p = taskProgress(t.id, 4)
    expect(p).not.toBeNull()
    expect(p!.cur).toBe(4)
    expect(p!.target).toBe(t.target)
    expect(p!.ratio).toBeCloseTo(4 / t.target)
    expect(p!.done).toBe(false)
    expect(taskProgress(t.id, t.target)!.done).toBe(true)
    expect(taskProgress(t.id, t.target)!.ratio).toBe(1)
    expect(taskProgress(t.id, t.target + 99)!.cur).toBe(t.target)
    expect(taskProgress(t.id, -5)!.cur).toBe(0)
    expect(taskProgress(t.id, NaN)!.cur).toBe(0)
    expect(taskProgress('nope', 1)).toBeNull()
  })

  it('taskReward 给贡献与资金，未知 id 给 null', () => {
    expect(taskReward(GUILD_TASKS[0].id)).toEqual({
      contribution: GUILD_TASKS[0].contribution, funds: GUILD_TASKS[0].funds,
    })
    expect(taskReward('nope')).toBeNull()
    expect(() => taskReward('toString')).not.toThrow()
  })

  it('availableTasks 按帮会等级解锁，坏等级不给任务，正无穷全解锁', () => {
    expect(availableTasks(1).map((t) => t.id)).toEqual([GUILD_TASKS[0].id])
    expect(availableTasks(2).length).toBe(2)
    expect(availableTasks(3).length).toBe(3)
    expect(availableTasks(99).length).toBe(3)
    expect(availableTasks(Infinity).length).toBe(3)
    expect(availableTasks(NaN)).toEqual([])
    expect(availableTasks(0)).toEqual([])
    expect(availableTasks(-1)).toEqual([])
  })

  it('dailyTaskBonus 按完成数加成并封顶，坏次数退回无加成', () => {
    expect(dailyTaskBonus(0)).toBe(1)
    expect(dailyTaskBonus(1)).toBeCloseTo(1 + TASK_BONUS_PER)
    expect(dailyTaskBonus(5)).toBeLessThanOrEqual(TASK_BONUS_CAP)
    expect(dailyTaskBonus(1e6)).toBe(TASK_BONUS_CAP)
    expect(dailyTaskBonus(-1)).toBe(1)
    expect(dailyTaskBonus(NaN)).toBe(1)
    expect(dailyTaskBonus(1.5)).toBe(1)
  })

  it('taskSummary 文案含任务名、进度与奖励；未知 id 给空串', () => {
    const s = taskSummary(GUILD_TASKS[0].id, 3)
    expect(s).toContain(GUILD_TASKS[0].name)
    expect(s).toContain('3')
    expect(s).toContain(String(GUILD_TASKS[0].contribution))
    expect(taskSummary('nope', 1)).toBe('')
    expect(() => taskSummary('toString', NaN)).not.toThrow()
  })
})
