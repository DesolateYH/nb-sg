/**
 * 帮会技能 / 加成（纯数据，全新帮会玩法）。
 *
 * 加成直接复用 `shared/attrs.ts` 的四条属性与 sumAttrs/maxHpOf，
 * 两端可共用；不进协议、不进存档。真正把加成挂进角色属性快照要动属性链与
 * 存档，属 tier 4（见 DEFERRED.md），本模块只产出派生值供 UI 展示与预览。
 * ⚠ 三条技能的属性、每级加成、满级与花费都是 demo 自创——官方无帮会技能表考据。
 */
import { ZERO_ATTRS, sumAttrs, maxHpOf, type Attrs } from './attrs'

export interface GuildSkill {
  id: string
  name: string
  /** 这条技能加在哪条属性上（复用 attrs 的字段名） */
  attr: 'wuli' | 'zhili' | 'tizhi'
  /** 每级给该属性加多少 */
  perLevel: number
  maxLevel: number
}

/** ⚠ demo 自创：武学 +武力 / 道法 +智力 / 体魄 +体质，各 5 级 */
export const GUILD_SKILLS = [
  { id: 'martial', name: '武学', attr: 'wuli', perLevel: 2, maxLevel: 5 },
  { id: 'arcane', name: '道法', attr: 'zhili', perLevel: 2, maxLevel: 5 },
  { id: 'vitality', name: '体魄', attr: 'tizhi', perLevel: 3, maxLevel: 5 },
] as const satisfies readonly GuildSkill[]

const SKILL_BY_ID: Record<string, GuildSkill> = {}
for (const s of GUILD_SKILLS) SKILL_BY_ID[s.id] = s

/** 从 0 级升到 1 级的基础花费；升级花费 = 基础 ×（当前级 + 1）线性递增。⚠ demo 自创：1000 */
export const GUILD_SKILL_COST_BASE = 1000

/** 按 id 取技能，未知 / 非字符串 / 原型链键给 null */
export function skillById(id: string): GuildSkill | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(SKILL_BY_ID, id)) return null
  return SKILL_BY_ID[id]
}

/** 技能等级规范到 0..maxLevel 的整数；未知 id / 非整数 / 坏值给 0 */
export function normalizeSkillLevel(id: string, level: number): number {
  const s = skillById(id)
  if (!s) return 0
  if (!Number.isSafeInteger(level) || level < 0) return 0
  return Math.min(level, s.maxLevel)
}

/**
 * 技能等级表 → 帮会加成属性。只遍历已知技能 id，未知键自动忽略；
 * 非对象输入给全零。用 sumAttrs 累加，与装备加成的累加同源。
 */
export function guildBonusAttrs(levels: Record<string, number> | null): Attrs {
  const src = (levels && typeof levels === 'object')
    ? (levels as unknown as Record<string, unknown>)
    : {}
  let acc: Attrs = { ...ZERO_ATTRS }
  for (const s of GUILD_SKILLS) {
    const lv = normalizeSkillLevel(s.id, src[s.id] as number)
    if (lv <= 0) continue
    const add: Attrs = { ...ZERO_ATTRS }
    add[s.attr] = lv * s.perLevel
    acc = sumAttrs(acc, add)
  }
  return acc
}

/** 把当前等级升下一级所需帮会资金；满级 / 未知 / 坏等级返回 null */
export function guildSkillCost(id: string, currentLevel: number): number | null {
  const s = skillById(id)
  if (!s) return null
  if (!Number.isSafeInteger(currentLevel) || currentLevel < 0) return null
  if (currentLevel >= s.maxLevel) return null
  return GUILD_SKILL_COST_BASE * (currentLevel + 1)
}

/** 体魄加成换成生命上限增量，复用 maxHpOf 而非另写一份公式 */
export function guildBonusHp(levels: Record<string, number> | null): number {
  return maxHpOf(guildBonusAttrs(levels)) - maxHpOf(ZERO_ATTRS)
}

/** 基础属性 + 帮会加成的预览；不改传入的基础对象 */
export function guildBonusPreview(base: Attrs, levels: Record<string, number> | null): Attrs {
  return sumAttrs(base, guildBonusAttrs(levels))
}

const ATTR_LABEL: Record<'wuli' | 'zhili' | 'tizhi', string> = {
  wuli: '武力', zhili: '智力', tizhi: '体质',
}

/** 加成一行文案：列出非零属性加成与生命增量；全零给「无加成」 */
export function guildBonusText(levels: Record<string, number> | null): string {
  const b = guildBonusAttrs(levels)
  const parts: string[] = []
  for (const s of GUILD_SKILLS) {
    const lv = normalizeSkillLevel(s.id, (levels && typeof levels === 'object')
      ? (levels as Record<string, number>)[s.id] : 0)
    if (lv > 0) parts.push(`${ATTR_LABEL[s.attr]} +${b[s.attr]}`)
  }
  const hp = guildBonusHp(levels)
  if (hp > 0) parts.push(`生命 +${hp}`)
  return parts.length > 0 ? `帮会加成：${parts.join(' · ')}` : '帮会加成：无加成'
}
