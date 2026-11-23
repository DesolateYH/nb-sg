import { describe, it, expect } from 'vitest'
import { PET_SKILLS, petSkillsOf, pickPetSkill } from '../shared/pet'

/**
 * 宠物技能：技能名取官方召唤物/状态意象（铃鸣、摄魂、幻梦等），
 * 倍率、CD、状态时长**全部 demo 自创**——官方只核实了召唤物存在。
 */
describe('灵兽技能', () => {
  it('每只灵兽都有一招起手技能，且技能表条目齐全', () => {
    for (const id of ['kun', 'lingdie', 'xueling', 'juzhong', 'luanniao', 'xuangui'] as const) {
      const skills = petSkillsOf(id, 1)
      expect(skills.length).toBeGreaterThanOrEqual(1)
      for (const s of skills) {
        expect(PET_SKILLS[s.id]).toBe(s)
        expect(s.name.length).toBeGreaterThan(0)
        expect(s.mult).toBeGreaterThan(0)
        expect(s.cd).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('进化阶段解锁后续技能；stage 0 与未知 id 一招都没有', () => {
    expect(petSkillsOf('lingdie', 1)).toHaveLength(1)
    expect(petSkillsOf('lingdie', 2)).toHaveLength(2)
    expect(petSkillsOf('lingdie', 3)).toHaveLength(3)
    expect(petSkillsOf('lingdie', 3)[2]).not.toBe(petSkillsOf('lingdie', 1)[0])
    expect(petSkillsOf('lingdie', 0)).toHaveLength(0)
    expect(petSkillsOf('no-such-pet', 3)).toHaveLength(0)
  })

  it('pickPetSkill 只挑触发条件匹配且冷却已好的招', () => {
    const first = petSkillsOf('lingdie', 1)[0]
    expect(pickPetSkill('lingdie', 1, first.trigger, {})).toBe(first)
    expect(pickPetSkill('lingdie', 1, 'hurt', {})).toBeNull()
    expect(pickPetSkill('lingdie', 1, first.trigger, { [first.id]: 3 })).toBeNull()
    expect(pickPetSkill('no-such-pet', 3, 'attack', {})).toBeNull()
  })

  it('多招符合时按阶段技能顺序取第一招可用的，冷却占用则顺延', () => {
    const all = petSkillsOf('lingdie', 3)
    const attackSkills = all.filter((s) => s.trigger === 'attack')
    expect(attackSkills.length).toBeGreaterThanOrEqual(1)
    const cds = Object.fromEntries(attackSkills.slice(0, 1).map((s) => [s.id, 2]))
    const picked = pickPetSkill('lingdie', 3, 'attack', cds)
    expect(picked).not.toBe(attackSkills[0])
    if (attackSkills[1]) expect(picked).toBe(attackSkills[1])
  })

  it('技能表、技能对象与 applies 状态数组都冻结，调用方改不动', () => {
    expect(Object.isFrozen(PET_SKILLS)).toBe(true)
    for (const s of Object.values(PET_SKILLS)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.applies)).toBe(true)
      for (const a of s.applies) expect(Object.isFrozen(a)).toBe(true)
    }
    expect(() => {
      PET_SKILLS.lingmai.applies[0].mag = 0
    }).toThrow()
    expect(() => {
      // @ts-expect-error 故意尝试写入只读技能表
      PET_SKILLS.lingming.mult = 99
    }).toThrow()
  })
})
