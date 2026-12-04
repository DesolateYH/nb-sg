import { describe, it, expect } from 'vitest'
import { petTriggerLabel, petSkillTriggerLines } from '../shared/petSkillTriggerLines'

describe('petTriggerLabel 技能触发时机文案', () => {
  it('三种触发时机各有一个中文短语', () => {
    expect(petTriggerLabel('attack')).toBe('攻击时')
    expect(petTriggerLabel('periodic')).toBe('定时')
    expect(petTriggerLabel('hurt')).toBe('受击时')
  })

  it('未知或原型链键返回空串，不泄漏函数源码', () => {
    expect(petTriggerLabel('bogus')).toBe('')
    expect(petTriggerLabel('constructor')).toBe('')
    expect(petTriggerLabel(undefined)).toBe('')
  })
})

describe('petSkillTriggerLines 宠物已解锁技能的触发行', () => {
  it('lingdie 一阶只解锁第一个技能（铃鸣）', () => {
    expect(petSkillTriggerLines('lingdie', 1)).toEqual(['铃鸣：攻击时触发，冷却 3 秒'])
  })

  it('lingdie 三阶按池顺序给出三行，幻梦是受击时触发', () => {
    const lines = petSkillTriggerLines('lingdie', 3)
    expect(lines).toHaveLength(3)
    expect(lines[2]).toBe('幻梦：受击时触发，冷却 10 秒')
  })

  it('kun 的定时技能显示为定时触发', () => {
    expect(petSkillTriggerLines('kun', 2)[1]).toBe('浩澜：定时触发，冷却 14 秒')
  })

  it('未知 id、阶段 0、非有限阶段都返回空数组', () => {
    expect(petSkillTriggerLines('nope', 3)).toEqual([])
    expect(petSkillTriggerLines('kun', 0)).toEqual([])
    expect(petSkillTriggerLines('kun', Number.NaN)).toEqual([])
  })
})
