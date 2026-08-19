import Database from 'better-sqlite3'
import { isClassId } from '../shared/classes'
import { ITEMS } from '../shared/items'
import type { ClassId, InventorySlot, ItemId } from '../shared/types'

export interface SavedProfile {
  nickname: string
  cls: ClassId
  level: number
  exp: number
  hp: number
  hasSkill: boolean
  wuzhu: number
  inventory: InventorySlot[]
}

interface Row {
  nickname: string
  class: string
  level: number
  exp: number
  hp: number
  has_skill: number
  wuzhu: number
  inventory: string
}

/** 库里读出来的 JSON 也当外部输入校验：损坏就退化成空背包，不让坏数据进游戏 */
function parseInventory(raw: string): InventorySlot[] {
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(v)) return []
  const out: InventorySlot[] = []
  for (const item of v) {
    if (typeof item !== 'object' || item === null) continue
    const o = item as Record<string, unknown>
    if (typeof o.itemId !== 'string' || !(o.itemId in ITEMS)) continue
    if (!Number.isInteger(o.count) || (o.count as number) <= 0) continue
    out.push({ itemId: o.itemId as ItemId, count: o.count as number })
  }
  return out
}

export class Store {
  private db: Database.Database
  private selectStmt: Database.Statement
  private upsertStmt: Database.Statement

  constructor(path: string) {
    this.db = new Database(path)
    this.db.pragma('journal_mode = WAL')
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS players (
        id          TEXT PRIMARY KEY,
        nickname    TEXT NOT NULL,
        class       TEXT NOT NULL,
        level       INTEGER NOT NULL DEFAULT 1,
        exp         INTEGER NOT NULL DEFAULT 0,
        hp          INTEGER NOT NULL,
        has_skill   INTEGER NOT NULL DEFAULT 0,
        wuzhu       INTEGER NOT NULL DEFAULT 0,
        inventory   TEXT NOT NULL DEFAULT '[]',
        updated_at  INTEGER NOT NULL
      );
    `)

    // 全部走 prepared statement，不拼接 SQL
    this.selectStmt = this.db.prepare(
      'SELECT nickname, class, level, exp, hp, has_skill, wuzhu, inventory FROM players WHERE id = ?',
    )
    this.upsertStmt = this.db.prepare(`
      INSERT INTO players (id, nickname, class, level, exp, hp, has_skill, wuzhu, inventory, updated_at)
      VALUES (@id, @nickname, @cls, @level, @exp, @hp, @hasSkill, @wuzhu, @inventory, @updatedAt)
      ON CONFLICT(id) DO UPDATE SET
        nickname = excluded.nickname,
        class = excluded.class,
        level = excluded.level,
        exp = excluded.exp,
        hp = excluded.hp,
        has_skill = excluded.has_skill,
        wuzhu = excluded.wuzhu,
        inventory = excluded.inventory,
        updated_at = excluded.updated_at
    `)
  }

  load(token: string): SavedProfile | null {
    const row = this.selectStmt.get(token) as Row | undefined
    if (!row) return null
    if (!isClassId(row.class)) return null
    return {
      nickname: row.nickname,
      cls: row.class,
      level: row.level,
      exp: row.exp,
      hp: row.hp,
      hasSkill: row.has_skill === 1,
      wuzhu: row.wuzhu,
      inventory: parseInventory(row.inventory),
    }
  }

  save(token: string, p: SavedProfile): void {
    this.upsertStmt.run({
      id: token,
      nickname: p.nickname,
      cls: p.cls,
      level: p.level,
      exp: p.exp,
      hp: p.hp,
      hasSkill: p.hasSkill ? 1 : 0,
      wuzhu: p.wuzhu,
      inventory: JSON.stringify(p.inventory),
      updatedAt: Date.now(),
    })
  }

  close(): void {
    this.db.close()
  }

  /** 仅供测试构造损坏数据 */
  rawSetInventoryForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET inventory = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetClassForTest(token: string, cls: string): void {
    this.db.prepare('UPDATE players SET class = ? WHERE id = ?').run(cls, token)
  }
}
