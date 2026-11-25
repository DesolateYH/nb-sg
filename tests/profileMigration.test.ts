import { describe, it, expect } from 'vitest'
import {
  migrateProfile, restoreMigratedProfile, migrationIdempotent,
  migrationReportLines, migrationSummaryText, auditMigration,
} from '../shared/domain/player/profileMigration'
import { Room, newPlayer } from '../server/room'
import { profileOf, restoreProfile } from '../shared/domain/player/profile'
import { expToNext, NICKNAME_MAX } from '../shared/constants'
import { HOME_STATION } from '../shared/waystation'

describe('migrateProfile 存档迁移', () => {
  it('当前完整存档原样通过，不记修复项', () => {
    const saved = {
      nickname: '阿三', cls: 'jianshi', level: 6, exp: 12, hp: 100, wuzhu: 300,
      inventory: [{ itemId: 'jinchuangyao', count: 3 }],
      equipped: { weapon: 'tiejian', armor: null, accessory: null },
      bounty: null, stats: { kills: 5, deaths: 1, bounties: 2, elites: 1 },
      visited: [HOME_STATION, 'xigu1'],
    }
    const r = migrateProfile(saved)
    expect(r.applied).toEqual([])
    expect(r.profile.nickname).toBe('阿三')
    expect(r.profile.level).toBe(6)
    expect(r.profile.visited).toContain('xigu1')
    expect(r.profile.inventory).toEqual([{ itemId: 'jinchuangyao', count: 3 }])
  })

  it('老存档：class 字段、平铺装备、缺踏勘记录都能搬过来', () => {
    const r = migrateProfile({
      nickname: '老玩家', class: 'jianshi', level: 1,
      weapon: 'tiejian', armor: null, accessory: null,
    })
    expect(r.profile.cls).toBe('jianshi')
    expect(r.profile.equipped.weapon).toBe('tiejian')
    expect(r.profile.visited).toContain(HOME_STATION)
    expect(r.applied.some((s) => s.includes('class'))).toBe(true)
    expect(r.applied.some((s) => s.includes('踏勘'))).toBe(true)
  })

  it('离谱但有限的经验夹回本级上限，坏等级/五铢/生命退回起点', () => {
    const r = migrateProfile({
      nickname: '坏档', cls: 'haojie', level: NaN,
      exp: Number.MAX_SAFE_INTEGER, wuzhu: -5, hp: Infinity,
    })
    expect(r.profile.level).toBe(1)
    expect(r.profile.exp).toBeLessThan(expToNext(1))
    expect(r.profile.wuzhu).toBe(0)
    expect(Number.isFinite(r.profile.hp)).toBe(true)
    expect(r.profile.hp).toBeGreaterThan(0)
    expect(r.applied.length).toBeGreaterThan(0)
  })

  it('等级不够的装备被脱下，非对象存档整份退化不抛错', () => {
    const high = migrateProfile({ cls: 'jianshi', level: 1, equipped: { weapon: 'jingtiedao' } })
    expect(high.profile.equipped.weapon).toBeNull()
    for (const raw of [null, undefined, 42, [], 'save']) {
      const r = migrateProfile(raw)
      expect(r.profile.nickname).toBe('无名')
      expect(r.profile.level).toBe(1)
      expect(r.applied.some((s) => s.includes('不是对象'))).toBe(true)
    }
  })
})

describe('migrateProfile 边界守门', () => {
  it('昵称超长按 NICKNAME_MAX 截断，纯空白退回默认名', () => {
    const long = migrateProfile({ nickname: '　　很长很长的名字'.padEnd(80, '字') })
    expect(long.profile.nickname).toHaveLength(NICKNAME_MAX)
    expect(long.applied.some((s) => s.includes('昵称'))).toBe(true)
    expect(migrateProfile({ nickname: '   ' }).profile.nickname).toBe('无名')
  })

  it('悬赏进度不是安全整数就丢弃，不给离谱进度留门', () => {
    const bad = migrateProfile({ bounty: { id: 'xiaohongzhu', killed: 1e21 } })
    expect(bad.profile.bounty).toBeNull()
    expect(bad.applied.some((s) => s.includes('悬赏'))).toBe(true)
    const ok = migrateProfile({ bounty: { id: 'xiaohongzhu', killed: 2 } })
    expect(ok.profile.bounty).toEqual({ id: 'xiaohongzhu', killed: 2 })
  })

  it('原型链键装备与负生命都退回安全值', () => {
    const r = migrateProfile({
      cls: 'jianshi', level: 6, hp: -1, equipped: { weapon: 'toString' },
    })
    expect(r.profile.equipped.weapon).toBeNull()
    expect(r.profile.hp).toBeGreaterThan(0)
    expect(r.applied.some((s) => s.includes('生命'))).toBe(true)
  })
})

describe('migrateProfile 与现状存档链路集成', () => {
  const fresh = () => newPlayer('p1', '无名', 'jianshi', new Room().map)

  it('迁移结果直接喂给 restoreProfile，活角色读到的字段与存档一致', () => {
    const p = fresh()
    const r = restoreMigratedProfile(p, {
      nickname: '老玩家', class: 'jianshi', level: 3, exp: 12,
      inventory: [{ itemId: 'jinchuangyao', count: 2 }],
      weapon: 'tiejian', visited: [HOME_STATION, 'xigu2'],
    })
    expect(r.applied.length).toBeGreaterThan(0)
    expect(p.cls).toBe('jianshi')
    expect(p.level).toBe(3)
    expect(p.equipped.weapon).toBe('tiejian')
    expect(p.visited).toContain('xigu2')
    // restoreProfile 有意不恢复昵称（入场消息才是昵称来源），其余字段全等
    expect(profileOf(p)).toEqual({ ...r.profile, nickname: p.nickname })
  })

  it('迁移是幂等的：搬过一次再搬不再记修复，产物逐字段一致', () => {
    const raw = {
      nickname: '　　很长很长的名字'.padEnd(80, '字'), class: 'haojie',
      level: NaN, exp: Number.MAX_SAFE_INTEGER, wuzhu: -1, hp: Infinity,
      equipped: { weapon: 'jingtiedao' }, bounty: { id: 'xiaohongzhu', killed: 1e21 },
    }
    const first = migrateProfile(raw)
    expect(migrationIdempotent(raw)).toBe(true)
    const second = migrateProfile(first.profile)
    expect(second.profile).toEqual(first.profile)
    expect(second.applied).toEqual([])
  })

  it('现役存档 schema 原样往返：迁移不改 restoreProfile 的等价性', () => {
    const a = fresh()
    restoreProfile(a, {
      nickname: '赵子龙', cls: 'jianshi', level: 3, exp: 120, hp: 190, wuzhu: 456,
      inventory: [{ itemId: 'jinchuangyao', count: 2 }],
      equipped: { weapon: 'tiejian', armor: 'bujia', accessory: null },
      bounty: null, stats: { kills: 12, elites: 1, deaths: 2, bounties: 3 },
      visited: [HOME_STATION, 'xigu2'],
    })
    const migrated = migrateProfile(profileOf(a))
    expect(migrated.applied).toEqual([])
    const b = fresh()
    restoreProfile(b, migrated.profile)
    expect(profileOf(b)).toEqual(profileOf(a))
  })
})

describe('migrationReport 呈现文案', () => {
  it('无需迁移时给出一行明确说明', () => {
    const r = migrateProfile({
      nickname: '阿三', cls: 'jianshi', level: 1, exp: 0, hp: 100, wuzhu: 0,
      inventory: [], equipped: { weapon: null, armor: null, accessory: null },
      bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: [HOME_STATION],
    })
    expect(migrationReportLines(r)).toEqual(['存档完好，无需迁移'])
    expect(migrationSummaryText(r)).toContain('无需迁移')
  })

  it('修复项逐条列出，摘要报出条数，重复调用一致', () => {
    const r = migrateProfile({ nickname: '很长很长的名字'.padEnd(40, '字'), class: 'jianshi' })
    const lines = migrationReportLines(r)
    expect(lines).toHaveLength(r.applied.length + 1)
    expect(lines[0]).toContain(`${r.applied.length} 项`)
    expect(lines.slice(1).every((l) => l.startsWith('- '))).toBe(true)
    expect(migrationSummaryText(r)).toContain(`${r.applied.length} 项`)
    expect(migrationReportLines(r)).toEqual(lines)
  })

  it('畸形结果对象不抛错，不产出 undefined 文案', () => {
    expect(migrationReportLines(null as never)).toEqual(['存档完好，无需迁移'])
    expect(migrationSummaryText(undefined as never)).not.toMatch(/undefined|NaN/)
  })
})

describe('auditMigration 迁移产物不变量审计', () => {
  it('现役存档与恶意存档的产物都逐项自洽', () => {
    const valid = {
      nickname: '阿三', cls: 'jianshi', level: 2, exp: 5, hp: 100, wuzhu: 10,
      inventory: [{ itemId: 'jinchuangyao', count: 2 }],
      equipped: { weapon: null, armor: null, accessory: null },
      bounty: null, stats: { kills: 1, elites: 0, deaths: 0, bounties: 0 }, visited: [HOME_STATION],
    }
    for (const raw of [valid, {
      nickname: '坏档'.padEnd(40, '字'), class: 'haojie', level: NaN,
      exp: Number.MAX_SAFE_INTEGER, wuzhu: -1, hp: Infinity,
      equipped: { weapon: 'toString' }, bounty: { id: 'xiaohongzhu', killed: 1e21 },
    }]) {
      const a = auditMigration(raw)
      expect(a.levelValid).toBe(true)
      expect(a.expInRange).toBe(true)
      expect(a.wuzhuValid).toBe(true)
      expect(a.visitedHasHome).toBe(true)
      expect(a.inventoryClean).toBe(true)
      expect(a.statsClean).toBe(true)
      expect(a.idempotent).toBe(true)
      expect(a.ok).toBe(true)
    }
  })

  it('审计确定：同一原始存档两次调用逐字段一致', () => {
    const raw = { nickname: '老玩家', class: 'jianshi', level: 1 }
    expect(auditMigration(raw)).toEqual(auditMigration(raw))
  })
})
