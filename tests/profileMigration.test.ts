import { describe, it, expect } from 'vitest'
import { migrateProfile } from '../shared/domain/player/profileMigration'
import { expToNext } from '../shared/constants'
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
