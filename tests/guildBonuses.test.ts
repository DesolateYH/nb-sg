import { describe, it, expect } from 'vitest'
import { ZERO_ATTRS, maxHpOf, sumAttrs } from '../shared/attrs'
import {
  GUILD_SKILLS, GUILD_SKILL_COST_BASE, skillById, normalizeSkillLevel,
  guildBonusAttrs, guildSkillCost, guildBonusHp, guildBonusPreview, guildBonusText,
} from '../shared/guildBonuses'

describe('帮会技能/加成（guildBonuses）', () => {
  it('三条技能各挂一条属性、每级加成与满级都是正数，常量 demo 自创', () => {
    expect(GUILD_SKILLS.length).toBe(3)
    expect(GUILD_SKILL_COST_BASE).toBeGreaterThan(0)
    for (const s of GUILD_SKILLS) {
      expect(s.perLevel).toBeGreaterThan(0)
      expect(s.maxLevel).toBeGreaterThan(0)
      expect(['wuli', 'zhili', 'tizhi']).toContain(s.attr)
    }
  })

  it('skillById 认得全部技能，未知 / 原型链键给 null', () => {
    for (const s of GUILD_SKILLS) expect(skillById(s.id)).toBe(s)
    expect(skillById('nope')).toBeNull()
    expect(skillById('toString')).toBeNull()
    expect(() => skillById(null as unknown as string)).not.toThrow()
  })

  it('normalizeSkillLevel 夹到 0..满级，非整数/坏值给 0', () => {
    expect(normalizeSkillLevel('martial', 3)).toBe(3)
    expect(normalizeSkillLevel('martial', -1)).toBe(0)
    expect(normalizeSkillLevel('martial', 99)).toBe(5)
    expect(normalizeSkillLevel('martial', 2.5)).toBe(0)
    expect(normalizeSkillLevel('martial', NaN)).toBe(0)
    expect(normalizeSkillLevel('nope', 3)).toBe(0)
    expect(() => normalizeSkillLevel('martial', Infinity)).not.toThrow()
  })

  it('guildBonusAttrs 按技能等级×每级加成派生，未知键忽略、坏输入全零', () => {
    const b = guildBonusAttrs({ martial: 2, vitality: 3 })
    expect(b.wuli).toBe(2 * GUILD_SKILLS[0].perLevel)
    expect(b.tizhi).toBe(3 * GUILD_SKILLS[2].perLevel)
    expect(b.zhili).toBe(0)
    expect(b.minjie).toBe(0)
    expect(guildBonusAttrs({ nope: 5, martial: NaN })).toEqual(ZERO_ATTRS)
    expect(guildBonusAttrs(null as unknown as Record<string, number>)).toEqual(ZERO_ATTRS)
    expect(() => guildBonusAttrs({ martial: 2.5 })).not.toThrow()
  })

  it('guildSkillCost 按当前等级递增，满级/坏输入返回 null', () => {
    expect(guildSkillCost('martial', 0)).toBe(GUILD_SKILL_COST_BASE)
    expect(guildSkillCost('martial', 1)).toBe(GUILD_SKILL_COST_BASE * 2)
    expect(guildSkillCost('martial', 5)).toBeNull()
    expect(guildSkillCost('martial', -1)).toBeNull()
    expect(guildSkillCost('martial', 1.5)).toBeNull()
    expect(guildSkillCost('nope', 0)).toBeNull()
    expect(() => guildSkillCost('martial', NaN)).not.toThrow()
  })

  it('guildBonusHp 复用 maxHpOf：体魄加成换成生命上限增量', () => {
    const b = guildBonusAttrs({ vitality: 4 })
    expect(guildBonusHp({ vitality: 4 })).toBe(maxHpOf(b) - maxHpOf(ZERO_ATTRS))
    expect(guildBonusHp({})).toBe(0)
  })

  it('guildBonusPreview 把帮会加成叠加到基础属性上，不改原对象', () => {
    const base = { wuli: 12, zhili: 0, tizhi: 16, minjie: 8 }
    const preview = guildBonusPreview(base, { martial: 2 })
    expect(preview.wuli).toBe(12 + 2 * GUILD_SKILLS[0].perLevel)
    expect(preview.tizhi).toBe(16)
    expect(base.wuli).toBe(12)
    expect(preview).toEqual(sumAttrs(base, guildBonusAttrs({ martial: 2 })))
  })

  it('guildBonusText 列出非零加成与生命增量，全零给「无加成」', () => {
    const t = guildBonusText({ martial: 2, vitality: 1 })
    expect(t).toContain('武力')
    expect(t).toContain('生命')
    expect(guildBonusText({})).toContain('无加成')
    expect(() => guildBonusText({ martial: NaN })).not.toThrow()
  })
})
