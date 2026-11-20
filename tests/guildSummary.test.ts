import { describe, it, expect } from 'vitest'
import type { GuildMember } from '../shared/guildRoster'
import {
  guildLevelText, memberCountText, guildSummaryLine, guildDetailLines, guildEmptyText,
  type GuildSummaryData,
} from '../shared/guildSummary'

function m(id: string): GuildMember {
  return { id, name: id, rank: 'member', level: 10, contribution: 0, online: true }
}

const GUILD: GuildSummaryData = {
  name: '桃园结义', level: 3, funds: 6000, announcement: '  今晚八点  ', members: [m('a'), m('b')],
}

describe('帮会名片/摘要（guildSummary）', () => {
  it('guildLevelText 给等级与称号，坏等级退化 1 级、正无穷满级', () => {
    expect(guildLevelText(3)).toBe('Lv.3 鼎盛')
    expect(guildLevelText(1)).toBe('Lv.1 草创')
    expect(guildLevelText(NaN)).toBe('Lv.1 草创')
    expect(guildLevelText(-5)).toBe('Lv.1 草创')
    expect(guildLevelText(Infinity)).toBe('Lv.5 传奇')
    expect(() => guildLevelText(null as unknown as number)).not.toThrow()
  })

  it('memberCountText 给「已用/容量 人」，空/坏输入给安全默认值', () => {
    expect(memberCountText([m('a'), m('b')], 12)).toBe('2/12 人')
    expect(memberCountText(null, 12)).toBe('0/12 人')
    expect(memberCountText([m('a')], -1)).toBe('1/0 人')
    expect(() => memberCountText(null, NaN)).not.toThrow()
  })

  it('guildSummaryLine 一行含帮名/等级称号/人数/资金', () => {
    const line = guildSummaryLine(GUILD)
    expect(line).toContain('桃园结义')
    expect(line).toContain('鼎盛')
    expect(line).toContain('2/30 人')
    expect(line).toContain('6000')
  })

  it('guildDetailLines 三行：帮名等级、人数资金、净化后的公告', () => {
    const lines = guildDetailLines(GUILD)
    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('桃园结义')
    expect(lines[1]).toContain('资金')
    expect(lines[2]).toContain('今晚八点')
    expect(lines[2]).not.toContain('  ')
  })

  it('空公告给占位文案；空帮数据给默认值且不抛错', () => {
    expect(guildDetailLines({ ...GUILD, announcement: '   ' })[2]).toContain('暂无')
    const empty = guildSummaryLine(null)
    expect(empty).toContain('无名帮会')
    expect(empty).toContain('Lv.1')
    expect(empty).toContain('资金 0')
    expect(() => guildDetailLines(null)).not.toThrow()
  })

  it('坏资金/等级/成员表分别退化为 0 / 1 级 / 空表', () => {
    const bad = guildSummaryLine({ name: '', level: NaN, funds: -9, announcement: null as unknown as string, members: 'no' as unknown as GuildMember[] })
    expect(bad).toContain('无名帮会')
    expect(bad).toContain('Lv.1')
    expect(bad).toContain('0/0 人')
    expect(bad).toContain('资金 0')
  })

  it('guildEmptyText 给未入帮占位文案', () => {
    expect(guildEmptyText()).toContain('尚未加入帮会')
  })
})
