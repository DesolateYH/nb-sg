import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { afterEach, describe, expect, it } from 'vitest'
import { Store } from '../server/persistence'
import { newPlayer, Room } from '../server/room'
import { restoreProfile } from '../shared/domain/player/profile'

let directory: string | null = null
let store: Store | null = null

afterEach(() => {
  store?.close()
  store = null
  if (directory) rmSync(directory, { recursive: true, force: true })
  directory = null
})

/** 建立还没有装备、悬赏、战绩和驿站列的真实旧表。 */
function legacyStore(hp: number | string): Store {
  directory = mkdtempSync(join(tmpdir(), 'nb-sg-profile-restore-'))
  const path = join(directory, 'legacy.db')
  const db = new Database(path)
  try {
    db.exec(`
      CREATE TABLE players (
        id TEXT PRIMARY KEY, nickname TEXT NOT NULL, class TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 1, exp INTEGER NOT NULL DEFAULT 0,
        hp INTEGER NOT NULL, has_skill INTEGER NOT NULL DEFAULT 0,
        wuzhu INTEGER NOT NULL DEFAULT 0, inventory TEXT NOT NULL DEFAULT '[]',
        updated_at INTEGER NOT NULL
      )
    `)
    db.prepare(`
      INSERT INTO players (id, nickname, class, level, exp, hp, has_skill, wuzhu, inventory, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('legacy', '老角色', 'jianshi', 3, 120, hp, 1, 456,
      JSON.stringify([{ itemId: 'jinchuangyao', count: 2 }]), 0)
  } finally {
    db.close()
  }
  store = new Store(path)
  return store
}

describe('旧表的角色恢复', () => {
  it('缺少后加列仍保留原始进度，新增容器使用默认值', () => {
    const saved = legacyStore(77).load('legacy')!
    expect(saved).toMatchObject({
      nickname: '老角色', cls: 'jianshi', level: 3, exp: 120, hp: 77, wuzhu: 456,
      inventory: [{ itemId: 'jinchuangyao', count: 2 }],
      equipped: { weapon: null, armor: null, accessory: null },
      bounty: null, stats: { kills: 0, elites: 0, deaths: 0, bounties: 0 }, visited: ['cun'],
    })
    const p = newPlayer('p', saved.nickname, saved.cls, new Room().map)
    restoreProfile(p, saved)
    expect(p.hp).toBe(77)
    expect(p.maxHp).toBe(160)
  })

  it('INTEGER 生命列中的损坏文本不会恢复成 NaN 角色', () => {
    const saved = legacyStore('损坏的生命').load('legacy')!
    expect(saved.hp).toBe('损坏的生命')
    const p = newPlayer('p', saved.nickname, saved.cls, new Room().map)
    restoreProfile(p, saved)
    expect(p.hp).toBe(p.maxHp)
    expect(p.hp).toBe(160)
    expect(p.level).toBe(3)
    expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 2 }])
  })
})
