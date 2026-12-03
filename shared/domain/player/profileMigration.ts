/**
 * 存档迁移的**纯函数层**：把一份来自旧版本或被改坏的原始存档搬成当前 SavedProfile。
 *
 * 老存档的字段可能缺失、改名（`class` → `cls`）、装备栏是平铺的顶层字段、
 * 经验/五铢是离谱的有限大数、踏勘记录完全没有。这些都不该让入场路径抛异常，
 * 更不该把「1 级拿着 12 级武器」「MAX_SAFE_INTEGER 经验」带进活着的角色。
 *
 * 这里只产出数据，**不动 SQLite 表、不动协议、不改 SavedProfile 的形状**；
 * 容器净化复用已有的唯一口径（sanitizeInventory / sanitizeVisited / sanitizeStats），
 * 避免和 Store.parse* / restoreProfile 漂移。
 */
import { CLASS_IDS, isClassId, maxHpFor } from '../../classes'
import { expToNext, NICKNAME_MAX } from '../../constants'
import { HOME_STATION } from '../../waystation'
import { EQUIP_PARTS, emptyEquipped, equipBonus, equipOf, type Equipped } from '../../equip'
import { bountyOf, isBountyId, type BountyState } from '../../bounty'
import { sanitizeStats, emptyStats, type Stats } from '../../stats'
import { sanitizeInventory } from './inventorySanitize'
import { sanitizeVisited } from './visitedSanitize'
import { sanitizeHomestead } from './homesteadSanitize'
import { restoreProfile, type SavedProfile } from './profile'
import type { ClassId, ItemId, PlayerState } from '../../types'

export interface MigrationResult {
  profile: SavedProfile
  /** 按顺序记下改了什么，供日志与「存档需要修复」提示复用 */
  applied: string[]
}

function positiveInt(v: unknown): number | null {
  return Number.isSafeInteger(v) && (v as number) >= 1 ? (v as number) : null
}

function nonNegativeInt(v: unknown): number | null {
  return Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : null
}

/** 装备栏：认得的对象逐部位校验；老存档的平铺字段也认（weapon/armor/accessory） */
function migrateEquipped(o: Record<string, unknown>, raw: unknown, level: number): Equipped {
  const out = emptyEquipped()
  const src: Record<string, unknown> = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw as Record<string, unknown>
    : o
  for (const part of EQUIP_PARTS) {
    const id = src[part]
    if (typeof id !== 'string') continue
    const def = equipOf(id as ItemId)
    if (!def || def.part !== part || def.level > level) continue
    out[part] = def.id
  }
  return out
}

function migrateBounty(raw: unknown): BountyState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const o = raw as Record<string, unknown>
  if (!isBountyId(o.id)) return null
  const def = bountyOf(o.id)
  if (!def || !Number.isSafeInteger(o.killed) || (o.killed as number) < 0) return null
  return { id: o.id, killed: Math.min(o.killed as number, def.need) }
}

/**
 * 把任意外部输入搬成当前存档。所有字段逐项守门，坏的退回新角色起点；
 * 记录下来的 applied 只用于展示与审计，不影响产物本身。
 */
export function migrateProfile(raw: unknown): MigrationResult {
  const applied: string[] = []
  const o = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw as Record<string, unknown>
    : {}
  if (o !== raw) applied.push('整份存档不是对象，按新角色处理')

  let cls: ClassId = CLASS_IDS[0]
  if (isClassId(o.cls)) cls = o.cls
  else if (isClassId(o.class)) { cls = o.class; applied.push('老字段 class 迁到 cls') }
  else applied.push('职业缺失或非法，回到默认职业')

  const lv = positiveInt(o.level)
  const level = lv ?? 1
  if (lv === null) applied.push('等级非法，回到 1 级')

  const expRaw = nonNegativeInt(o.exp)
  // 有限但离谱的经验会让 restoreProfile 的升级 while 循环空转，夹回本级上限
  const exp = expRaw === null ? 0 : Math.min(expRaw, expToNext(level) - 1)
  if (expRaw === null) applied.push('经验非法，清零')
  else if (exp !== expRaw) applied.push('经验超出本级上限，夹回合法区间')

  const wu = nonNegativeInt(o.wuzhu)
  const wuzhu = wu ?? 0
  if (wu === null) applied.push('五铢非法，清零')

  const equipped = migrateEquipped(o, o.equipped, level)
  let hp = maxHpFor(cls, level, equipBonus(equipped))
  if (typeof o.hp === 'number' && Number.isFinite(o.hp) && o.hp > 0) {
    hp = Math.min(o.hp, hp)
  } else if ('hp' in o) {
    applied.push('生命非法，回满')
  }

  const inventory = sanitizeInventory(o.inventory)
  const bounty = migrateBounty(o.bounty)
  if (o.bounty && typeof o.bounty === 'object' && !bounty) applied.push('悬赏非法，丢弃')
  const stats: Stats = sanitizeStats(o.stats ?? emptyStats())
  const visited = sanitizeVisited(o.visited)
  // 家园布局同样是外部输入：老存档没这一列 → 空地；坏条目由净化规则丢掉
  const homestead = sanitizeHomestead(o.homestead)
  if (!Array.isArray(o.visited)) applied.push('踏勘记录缺失或非法，保底中心村')

  // 昵称是玩家可控的外部文本：过长会让角色页/菜单排版炸开，按既有上限截断
  let nickname = typeof o.nickname === 'string' ? o.nickname.trim() : ''
  if (nickname.length > NICKNAME_MAX) {
    nickname = nickname.slice(0, NICKNAME_MAX)
    applied.push('昵称超长，截断')
  }
  if (nickname.length === 0) {
    nickname = '无名'
    applied.push('昵称缺失，给默认名')
  }

  return {
    profile: {
      nickname, cls, level, exp, hp, wuzhu,
      inventory, equipped, bounty, stats, visited, homestead,
    },
    applied,
  }
}

/** 把任意原始存档搬好后直接恢复到活角色身上；迁移层不改 restoreProfile 的顺序 */
export function restoreMigratedProfile(p: PlayerState, raw: unknown): MigrationResult {
  const result = migrateProfile(raw)
  restoreProfile(p, result.profile)
  return result
}

/**
 * 迁移幂等自检：搬一次之后再搬必须不再记修复，且产物逐字段一致。
 * 老存档常常被反复读取，非幂等的迁移会让每次重登都换一份角色。
 */
export function migrationIdempotent(raw: unknown): boolean {
  const first = migrateProfile(raw)
  const second = migrateProfile(first.profile)
  return JSON.stringify(first.profile) === JSON.stringify(second.profile)
    && second.applied.length === 0
}

function appliedOf(result: MigrationResult | null | undefined): string[] {
  return result && Array.isArray(result.applied)
    ? result.applied.filter((s): s is string => typeof s === 'string' && s.length > 0)
    : []
}

/** 迁移结果 → 逐行文案，坏结果对象退化成「无需迁移」，不产出 undefined */
export function migrationReportLines(result: MigrationResult | null | undefined): string[] {
  const applied = appliedOf(result)
  if (applied.length === 0) return ['存档完好，无需迁移']
  return [`存档迁移完成，修复 ${applied.length} 项`, ...applied.map((s) => `- ${s}`)]
}

/** 一行摘要：条数 + 修复项，供日志与「存档需要修复」提示复用 */
export function migrationSummaryText(result: MigrationResult | null | undefined): string {
  const applied = appliedOf(result)
  if (applied.length === 0) return '存档无需迁移'
  return `存档迁移修复 ${applied.length} 项：${applied.join('、')}`
}

/** 迁移产物自检结果，供启动自检与 falsifier 复用 */
export interface MigrationAudit {
  levelValid: boolean
  expInRange: boolean
  wuzhuValid: boolean
  visitedHasHome: boolean
  inventoryClean: boolean
  statsClean: boolean
  idempotent: boolean
  ok: boolean
}

/** 逐项验证迁移产物满足「现状存档链路」的全部前提，坏输入也必须审计通过 */
export function auditMigration(raw: unknown): MigrationAudit {
  const p = migrateProfile(raw).profile
  const levelValid = Number.isSafeInteger(p.level) && p.level >= 1
  const expInRange = Number.isSafeInteger(p.exp) && p.exp >= 0 && p.exp < expToNext(p.level)
  const wuzhuValid = Number.isSafeInteger(p.wuzhu) && p.wuzhu >= 0
  const visitedHasHome = Array.isArray(p.visited) && p.visited.includes(HOME_STATION)
  const inventoryClean = JSON.stringify(sanitizeInventory(p.inventory)) === JSON.stringify(p.inventory)
  const statsClean = JSON.stringify(sanitizeStats(p.stats)) === JSON.stringify(p.stats)
  const idempotent = migrationIdempotent(raw)
  return {
    levelValid,
    expInRange,
    wuzhuValid,
    visitedHasHome,
    inventoryClean,
    statsClean,
    idempotent,
    ok: levelValid && expInRange && wuzhuValid && visitedHasHome
      && inventoryClean && statsClean && idempotent,
  }
}
