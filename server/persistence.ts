import Database from 'better-sqlite3'
import { INVENTORY_SLOTS } from '../shared/constants'
import { isClassId } from '../shared/classes'
import { ITEMS } from '../shared/items'
import { EQUIP_PARTS, emptyEquipped, equipOf, type Equipped } from '../shared/equip'
import { bountyOf, isBountyId, type BountyState } from '../shared/bounty'
import { parseStats } from '../shared/stats'
import { HOME_STATION, isWaystationId, type WaystationId } from '../shared/waystation'
import type { InventorySlot, ItemId } from '../shared/types'
import type { SavedProfile } from '../shared/domain/player/profile'
import type { ProfileRepository } from './domain/profileRepository'

// 「存档里有什么」是玩家规则，定义搬到了 shared/domain/player/profile.ts。
// 这里继续转导出：它原来就在这个模块里，旧的 import 路径（tests、其他服务端
// 模块）没有理由为了一次搬家全改一遍
export type { SavedProfile }

interface Row {
  nickname: string
  class: string
  level: number
  exp: number
  hp: number
  wuzhu: number
  inventory: string
  equipped: string
  bounty: string
  stats: string
  visited: string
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
    // 背包只有 INVENTORY_SLOTS 格。存档里多出来的条目直接不认：
    // 协议里的 slot 最远只到 INVENTORY_SLOTS - 1，多出来的格子玩家永远点不到
    if (out.length >= INVENTORY_SLOTS) break
    if (typeof item !== 'object' || item === null) continue
    const o = item as Record<string, unknown>
    // 必须查自己的键：`'constructor' in ITEMS`、`'__proto__' in ITEMS` 都是 true，
    // 原型链上的名字会被当成道具放进背包。之后卖店取价拿到的是函数，
    // `p.wuzhu += price * count` 直接算出 NaN
    if (typeof o.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, o.itemId)) continue
    // 五铢是货币，从不在背包里占格子（addItem 只往钱袋加）：
    // 存档里出现只能是改库/坏数据，留着会在背包页吃掉一格
    if (o.itemId === 'wuzhu') continue
    if (!Number.isInteger(o.count) || (o.count as number) <= 0) continue
    // 不可堆叠的东西一格只能一个。存档里写 count: 99 时夹回 1 而不是整条丢掉：
    // 丢掉等于把玩家的装备弄没，夹回至少还他一件
    const count = ITEMS[o.itemId as ItemId].stackable ? (o.count as number) : 1
    // 超出安全整数范围的堆叠减一后可能仍是原数，药品会用不完。
    // 装备已夹回一件，继续保留；只拒绝无法精确计数的堆叠。
    if (!Number.isSafeInteger(count)) continue
    out.push({ itemId: o.itemId as ItemId, count })
  }
  return out
}

/**
 * 装备栏同样当外部输入校验：三个部位各自认一遍，认不出的当空着。
 * 老存档里那一列根本不存在（读出来是 undefined），也走这条退化路径。
 */
function parseEquipped(raw: string | undefined): Equipped {
  const out = emptyEquipped()
  if (raw === undefined) return out
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return out
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return out
  const o = v as Record<string, unknown>
  for (const part of EQUIP_PARTS) {
    const id = o[part]
    if (typeof id !== 'string' || !(id in ITEMS)) continue
    // 还要确认它**确实是这个部位**的装备：存档被改成「护甲栏里插了把剑」时
    // 属性照样会算，但人物页会显示成一件穿在身上的兵器
    const def = equipOf(id as ItemId)
    if (!def || def.part !== part) continue
    out[part] = def.id
  }
  return out
}

/**
 * 踏勘过的驿站。同样当外部输入校验：认不出的 id 丢掉，去重，
 * 并且**永远保底含中心村那一座** —— 玩家一出生就站在那儿，
 * 存档里没有它（老存档、或者被改坏了）不该导致「连家都传不回去」。
 */
function parseVisited(raw: string | undefined): WaystationId[] {
  const out = new Set<WaystationId>([HOME_STATION])
  if (raw !== undefined) {
    let v: unknown
    try {
      v = JSON.parse(raw)
    } catch {
      return [...out]
    }
    if (Array.isArray(v)) for (const id of v) if (isWaystationId(id)) out.add(id)
  }
  return [...out]
}

/**
 * 手上那张悬赏。同样当外部输入校验：id 认不出、或者 killed 不是非负整数，
 * 一律当作没接。**killed 要夹回上限**——存档被改成 killed: 999 的话，
 * 领赏那一步只判 `>= need`，等于白送一份赏金。
 */
function parseBounty(raw: string | undefined): BountyState | null {
  if (raw === undefined || raw === 'null') return null
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  if (!isBountyId(o.id)) return null
  const def = bountyOf(o.id)
  if (!def) return null
  if (!Number.isInteger(o.killed) || (o.killed as number) < 0) return null
  return { id: o.id, killed: Math.min(o.killed as number, def.need) }
}

/**
 * 存档的 SQLite 适配。**职责只到「把 SavedProfile 搬进搬出这张表」为止** ——
 * 什么时候存、存失败怎么办、离线的人存在哪，都在保存协调那边
 * （server/application/saveCoordinator.ts）。
 */
export class Store implements ProfileRepository {
  private db: Database.Database
  private selectStmt: Database.Statement
  private upsertStmt: Database.Statement

  constructor(path: string) {
    this.db = new Database(path)
    // 句柄已经拿到，下面任何一步失败都会让构造抛错 —— 那时没人拿得到这个
    // Store，close() 永远不会被调用，连接就一直漏到 GC。显式关掉再重抛。
    try {
      this.db.pragma('journal_mode = WAL')
      /**
       * 写锁被别人占着时最多等多久（毫秒）。**默认值 5000 在这里是个陷阱。**
       *
       * `save` 是同步调用，而批量保存跑在 20Hz 的 tick 里（server/loop.ts）。
       * 库一旦被别的写者占住，默认值意味着**每一条**存档都让整个世界停 5 秒
       * ——满房 20 条就是 100 秒，所有人的画面一起冻住，而真正的代价只是
       * 「这一轮存档没写上」。
       *
       * 200ms 的来处是量出来的：这张表一条 upsert 实测 0.0095ms、满房 20 条
       * 一轮约 1ms（存档 JSON 约 636 字节）。200ms 是它的两万倍，足够骑过
       * 一次外部短事务（备份、手动 sqlite3 查一下）；而正常情况下这个数
       * 永远碰不到。写失败也不再等于数据丢了 —— 记录留在保存协调里下一个
       * 周期重试，见 server/application/saveCoordinator.ts。
       *
       * 生产上其实只有这一个进程在写（单容器、WAL 下同时只允许一个写者），
       * 所以长时间等待换不回任何东西。
       */
      this.db.pragma('busy_timeout = 200')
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

      // 装备栏是后加的一列。`CREATE TABLE IF NOT EXISTS` 对**已存在**的表
      // 什么都不做，所以线上那份真实存档不会自己长出这一列 —— 必须显式补。
      // 判一次再加：ALTER 重复执行会抛「duplicate column name」
      const cols = this.db.prepare('PRAGMA table_info(players)').all() as { name: string }[]
      if (!cols.some((c) => c.name === 'equipped')) {
        this.db.exec(`ALTER TABLE players ADD COLUMN equipped TEXT NOT NULL DEFAULT '{}'`)
      }
      if (!cols.some((c) => c.name === 'bounty')) {
        this.db.exec(`ALTER TABLE players ADD COLUMN bounty TEXT NOT NULL DEFAULT 'null'`)
      }
      if (!cols.some((c) => c.name === 'stats')) {
        this.db.exec(`ALTER TABLE players ADD COLUMN stats TEXT NOT NULL DEFAULT '{}'`)
      }
      if (!cols.some((c) => c.name === 'visited')) {
        this.db.exec(`ALTER TABLE players ADD COLUMN visited TEXT NOT NULL DEFAULT '[]'`)
      }

      // 全部走 prepared statement，不拼接 SQL
      this.selectStmt = this.db.prepare(
        'SELECT nickname, class, level, exp, hp, wuzhu, inventory, equipped, bounty, stats, visited'
        + ' FROM players WHERE id = ?',
      )
      this.upsertStmt = this.db.prepare(`
        INSERT INTO players (id, nickname, class, level, exp, hp, has_skill, wuzhu, inventory, equipped, bounty, stats, visited, updated_at)
        VALUES (@id, @nickname, @cls, @level, @exp, @hp, @hasSkill, @wuzhu, @inventory, @equipped, @bounty, @stats, @visited, @updatedAt)
        ON CONFLICT(id) DO UPDATE SET
          nickname = excluded.nickname,
          class = excluded.class,
          level = excluded.level,
          exp = excluded.exp,
          hp = excluded.hp,
          has_skill = excluded.has_skill,
          wuzhu = excluded.wuzhu,
          inventory = excluded.inventory,
          equipped = excluded.equipped,
          bounty = excluded.bounty,
          stats = excluded.stats,
          visited = excluded.visited,
          updated_at = excluded.updated_at
      `)
    } catch (err) {
      this.db.close()
      throw err
    }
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
      wuzhu: row.wuzhu,
      inventory: parseInventory(row.inventory),
      equipped: parseEquipped(row.equipped),
      bounty: parseBounty(row.bounty),
      stats: parseStats(row.stats),
      visited: parseVisited(row.visited),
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
      // has_skill 这一列废弃了（招式改成按等级解锁）。**表结构不动、不写迁移**：
      // 列是 NOT NULL，插入时不能省，所以写常量 0。load 不再读它，
      // 线上老存档因此照样读得出来 —— 那里有真实存档，读不出来等于把角色弄没
      hasSkill: 0,
      wuzhu: p.wuzhu,
      inventory: JSON.stringify(p.inventory),
      equipped: JSON.stringify(p.equipped),
      bounty: JSON.stringify(p.bounty),
      stats: JSON.stringify(p.stats),
      visited: JSON.stringify(p.visited),
      updatedAt: Date.now(),
    })
  }

  close(): void {
    this.db.close()
  }

  /** 仅供测试构造损坏数据 */
  rawSetVisitedForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET visited = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetInventoryForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET inventory = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetBountyForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET bounty = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetEquippedForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET equipped = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetClassForTest(token: string, cls: string): void {
    this.db.prepare('UPDATE players SET class = ? WHERE id = ?').run(cls, token)
  }
}
