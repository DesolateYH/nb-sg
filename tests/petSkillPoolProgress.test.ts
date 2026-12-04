import { describe, it, expect } from 'vitest'
import { petSkillPoolProgress } from '../shared/petSkillPoolProgress'

describe('petSkillPoolProgress 宠物技能池的解锁进度', () => {
  it('kun 技能池共两招，一阶解锁一招', () => {
    expect(petSkillPoolProgress('kun', 1)).toEqual({ unlocked: 1, total: 2, text: '技能 1/2' })
  })

  it('阶段超过技能池长度时封顶为全部解锁', () => {
    expect(petSkillPoolProgress('lingdie', 5)).toEqual({ unlocked: 3, total: 3, text: '技能 3/3' })
  })

  it('阶段 0 或非有限阶段一招都未解锁', () => {
    expect(petSkillPoolProgress('kun', 0)?.unlocked).toBe(0)
    expect(petSkillPoolProgress('kun', Number.NaN)?.text).toBe('技能 0/2')
  })

  it('未知 id 返回 null', () => {
    expect(petSkillPoolProgress('nope', 2)).toBeNull()
  })
})
