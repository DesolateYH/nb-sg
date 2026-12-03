import { describe, it, expect } from 'vitest'
import { petNextSkill } from '../shared/petNextSkill'
import { PET_IDS, petSkillsOf } from '../shared/pet'

describe('petNextSkill 下一阶段将解锁的技能', () => {
  it('未知 id 返回 null', () => {
    expect(petNextSkill('nope', 1)).toBeNull()
    expect(petNextSkill('toString', 1)).toBeNull()
  })

  it('返回的新技能正好是下一阶段相对当前阶段多出来的部分', () => {
    for (const id of PET_IDS) {
      for (let stage = 1; stage <= 3; stage++) {
        const now = petSkillsOf(id, stage).map((s) => s.name)
        const later = petSkillsOf(id, stage + 1).map((s) => s.name)
        const fresh = later.filter((n) => !now.includes(n))
        const next = petNextSkill(id, stage)
        if (fresh.length === 0) {
          expect(next).toBeNull()
        } else {
          expect(next?.stage).toBe(stage + 1)
          expect(next?.skills.map((s) => s.name)).toEqual(fresh)
        }
      }
    }
  })

  it('已经解锁到最后一招时返回 null', () => {
    for (const id of PET_IDS) {
      expect(petNextSkill(id, 99)).toBeNull()
    }
  })

  it('非有限或负阶段按 0 处理，下一阶段为 1', () => {
    const id = PET_IDS[0]
    expect(petNextSkill(id, Number.NaN)).toEqual(petNextSkill(id, 0))
    expect(petNextSkill(id, -4)?.stage).toBe(1)
  })

  it('每条返回的技能都带有名称与触发时机', () => {
    for (const id of PET_IDS) {
      const next = petNextSkill(id, 1)
      if (!next) continue
      for (const s of next.skills) {
        expect(s.name.length).toBeGreaterThan(0)
        expect(['attack', 'periodic', 'hurt']).toContain(s.trigger)
      }
    }
  })
})
