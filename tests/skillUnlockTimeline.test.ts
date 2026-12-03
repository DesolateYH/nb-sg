import { describe, expect, it } from 'vitest'
import { skillUnlockTimeline, learnedProgressLine, synergyCountLine } from '../shared/skillUnlockTimeline'

describe('skillUnlockTimeline 技能解锁时间线', () => {
  it('同一等级解锁的招式合成一行，按等级升序', () => {
    const lines = skillUnlockTimeline('jianshi')
    expect(lines[0]).toBe('1 级：饮血剑舞、回风拂柳')
    expect(lines[1]).toBe('5 级：剑刃噬心')
    expect(lines.length).toBe(6)
  })

  it('未知职业返回空数组', () => {
    expect(skillUnlockTimeline('nope' as never)).toEqual([])
  })
})

describe('skillUnlockTimeline 学习进度与协同计数', () => {
  it('已学招式数与该职业招式总数', () => {
    expect(learnedProgressLine('jianshi', 1)).toBe('已学 2/7 招')
    expect(learnedProgressLine('jianshi', 25)).toBe('已学 7/7 招')
  })

  it('已学协同条数与全部协同条数', () => {
    expect(synergyCountLine('youxia', 80)).toBe('已学协同 4 条（共 5 条）')
  })
})
