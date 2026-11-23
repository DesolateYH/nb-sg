import { describe, it, expect } from 'vitest'
import type { GuildMember } from '../shared/guildRoster'
import {
  GUILD_MILESTONES, milestoneById, milestoneRatio, milestoneProgressList,
  guildMilestoneSummary, type GuildMilestoneInput,
} from '../shared/guildMilestone'

function members(n: number): GuildMember[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `m${i}`, name: `玩家${i}`, rank: 'member', level: 10, contribution: 0, online: true,
  }))
}

const INPUT: GuildMilestoneInput = { level: 2, funds: 2000, members: members(10), tasksDone: 3 }

describe('帮会里程碑（guildMilestone，复用成就通道）', () => {
  it('六条里程碑的目标都是正整数，名字与描述非空', () => {
    expect(GUILD_MILESTONES.length).toBe(6)
    for (const m of GUILD_MILESTONES) {
      expect(m.id.length).toBeGreaterThan(0)
      expect(m.name.length).toBeGreaterThan(0)
      expect(m.desc.length).toBeGreaterThan(0)
      const { need } = m.progress(INPUT)
      expect(need).toBeGreaterThan(0)
      expect(Number.isSafeInteger(need)).toBe(true)
    }
  })

  it('milestoneById 认得全部里程碑，未知与原型链键给 null', () => {
    for (const m of GUILD_MILESTONES) expect(milestoneById(m.id)).toBe(m)
    expect(milestoneById('nope')).toBeNull()
    expect(milestoneById('toString')).toBeNull()
    expect(() => milestoneById(null as unknown as string)).not.toThrow()
  })

  it('milestoneRatio 给 0..1，超目标夹到 1，坏 got/need 安全退化', () => {
    expect(milestoneRatio(0, 10)).toBe(0)
    expect(milestoneRatio(5, 10)).toBe(0.5)
    expect(milestoneRatio(20, 10)).toBe(1)
    expect(milestoneRatio(5, 0)).toBe(1)
    expect(milestoneRatio(NaN, 10)).toBe(0)
    expect(milestoneRatio(-1, 10)).toBe(0)
    expect(milestoneRatio(5, NaN)).toBe(1)
    expect(() => milestoneRatio(Infinity, Infinity)).not.toThrow()
  })

  it('进度列表按输入派生 got/need/done/ratio，三条达成', () => {
    const rows = milestoneProgressList(INPUT)
    expect(rows).toHaveLength(6)
    const by = (id: string) => rows.find((r) => r.id === id)!
    expect(by('founded').got).toBe(1)
    expect(by('founded').done).toBe(true)
    expect(by('funds2000').got).toBe(2000)
    expect(by('funds2000').done).toBe(true)
    expect(by('funds15000').got).toBe(2000)
    expect(by('funds15000').done).toBe(false)
    expect(by('members10').done).toBe(true)
    expect(by('members30').done).toBe(false)
    expect(by('tasks10').got).toBe(3)
    expect(by('tasks10').ratio).toBeCloseTo(0.3)
  })

  it('重复成员 id 只算一次，小数/负数/NaN 计数归零', () => {
    const dup = [...members(10), ...members(10)]
    const rows = milestoneProgressList({ ...INPUT, members: dup })
    expect(rows.find((r) => r.id === 'members10')!.got).toBe(10)
    const bad = milestoneProgressList({ level: NaN, funds: -5, members: 'no' as unknown as GuildMember[], tasksDone: 2.9 })
    expect(bad.every((r) => r.got === 0)).toBe(true)
    expect(() => milestoneProgressList(null)).not.toThrow()
    expect(milestoneProgressList(null).every((r) => r.got === 0)).toBe(true)
  })

  it('摘要给已达成数/总数与可读文案', () => {
    const s = guildMilestoneSummary(INPUT)
    expect(s.done).toBe(3)
    expect(s.total).toBe(6)
    expect(s.text).toContain('3/6')
    expect(guildMilestoneSummary(null).done).toBe(0)
  })
})
