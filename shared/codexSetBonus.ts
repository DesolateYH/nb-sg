/**
 * 套装收集加成 —— 图鉴「成套收集」那一层的纯数据实现。
 *
 * 把已有的 EQUIPS 按部位编成六套：穿齐一整套给一份额外属性，收集齐（拥有）
 * 则只算图鉴里的套装进度。和装备本体一样，加成两端现算、不进协议 —— 身上穿
 * 什么本来就在 SelfNet 里，套装只是对同一份字段的另一种读法。
 *
 * ⚠ 六套的搭配与加成数值**全是 demo 自创**（官方没有套装系统）。量级压在
 * 「一套 ≈ 一件高一档装备的半份加成」，不让套装盖过等级与单件装备那条主线。
 */
import { ZERO_ATTRS, type Attrs } from './attrs'
import { EQUIPS, type Equipped } from './equip'
import type { ItemId } from './types'
import type { CodexRarity } from './codexIndex'
import type { CodexInput } from './codexProgress'

export interface CodexSet {
  id: string
  name: string
  /** 成套所需装备 id，每件占一个部位；顺序即展示顺序 */
  items: ItemId[]
  rarity: CodexRarity
  /** 集齐后的额外属性，只列非零项 */
  bonus: Partial<Attrs>
}

export const CODEX_SETS: readonly CodexSet[] = [
  { id: 'chuhang', name: '初行布衣', rarity: 'common',
    items: ['tiejian', 'bujia'], bonus: { wuli: 1, tizhi: 2 } },
  { id: 'taozhang', name: '桃杖布衣', rarity: 'common',
    items: ['taomuzhang', 'bujia'], bonus: { zhili: 2, tizhi: 1 } },
  { id: 'jingtie', name: '精铁三件', rarity: 'rare',
    items: ['jingtiedao', 'pijia', 'yupei'], bonus: { wuli: 4, minjie: 1 } },
  { id: 'xuanyu', name: '玄玉三件', rarity: 'rare',
    items: ['xuanyuzhang', 'pijia', 'huyufu'], bonus: { zhili: 4, tizhi: 2 } },
  { id: 'zaowuzhan', name: '造物·战', rarity: 'epic',
    items: ['chitiezhongjian', 'xuanshihuxin', 'huyufu'], bonus: { wuli: 6, tizhi: 3 } },
  { id: 'zaowufa', name: '造物·法', rarity: 'epic',
    items: ['canyufuzhang', 'xuanshihuxin', 'yupei'], bonus: { zhili: 6, minjie: 2 } },
]

const BY_ID = new Map<string, CodexSet>(CODEX_SETS.map((s) => [s.id, s]))
/** id 来自外部（UI 选中的套装），原型链键 / 非字符串一律 null */
export function codexSetOf(id: string): CodexSet | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 这类 set 对象也可能是外部拼的，守住 items 形状 */
function itemIdsOf(set: CodexSet | null | undefined): readonly string[] {
  if (!set || typeof set !== 'object' || !Array.isArray(set.items)) return []
  return set.items.filter((x) => typeof x === 'string')
}

/** 这句话里「穿齐」的口径：每件都穿在它自己的部位上。塞错部位不算 */
export function setEquippedCount(set: CodexSet | null | undefined, equipped: Equipped): number {
  const items = itemIdsOf(set)
  if (items.length === 0 || !equipped || typeof equipped !== 'object' || Array.isArray(equipped)) return 0
  const eq = equipped as Record<string, unknown>
  let n = 0
  for (const id of items) {
    const def = EQUIPS[id as ItemId]
    if (!def || typeof def.part !== 'string') continue
    if (eq[def.part] === id) n += 1
  }
  return n
}

/** 归一化成完整 Attrs：没集齐给全零（而不是 undefined），UI 可以直接相加 */
function normalize(b: Partial<Attrs> | undefined): Attrs {
  const out = { ...ZERO_ATTRS }
  if (!b || typeof b !== 'object') return out
  out.wuli = Number.isFinite(b.wuli) ? b.wuli! : 0
  out.zhili = Number.isFinite(b.zhili) ? b.zhili! : 0
  out.tizhi = Number.isFinite(b.tizhi) ? b.tizhi! : 0
  out.minjie = Number.isFinite(b.minjie) ? b.minjie! : 0
  return out
}

/** 穿齐整套才给加成，否则全零。坏输入不抛 */
export function setBonusOf(set: CodexSet | null | undefined, equipped: Equipped): Attrs {
  const items = itemIdsOf(set)
  if (items.length === 0) return { ...ZERO_ATTRS }
  // 套装里同一件 id 写两遍不该凭一次穿戴算两件
  if (new Set(items).size !== items.length) return { ...ZERO_ATTRS }
  if (setEquippedCount(set, equipped) !== items.length) return { ...ZERO_ATTRS }
  return normalize(set!.bonus)
}

export interface ActiveSetBonus { setId: string; name: string; bonus: Attrs }

/** 当前真正穿齐的套装列表。装备是唯一状态源，不另记「已激活」 */
export function activeSetBonuses(equipped: Equipped | null | undefined): ActiveSetBonus[] {
  if (!equipped || typeof equipped !== 'object' || Array.isArray(equipped)) return []
  const out: ActiveSetBonus[] = []
  for (const s of CODEX_SETS) {
    if (setEquippedCount(s, equipped) !== s.items.length) continue
    out.push({ setId: s.id, name: s.name, bonus: setBonusOf(s, equipped) })
  }
  return out
}

export interface SetCollection {
  setId: string
  name: string
  owned: number
  need: number
  complete: boolean
}

/** 收集口径：背包里有（数量为正）或身上穿着，都算拥有。坏槽位跳过 */
export function ownedIds(v: CodexInput | null | undefined): Set<string> {
  const owned = new Set<string>()
  if (!v || typeof v !== 'object') return owned
  if (Array.isArray(v.inventory)) {
    for (const slot of v.inventory) {
      if (!slot || typeof slot !== 'object') continue
      if (typeof slot.itemId !== 'string') continue
      if (!Number.isFinite(slot.count) || slot.count <= 0) continue
      owned.add(slot.itemId)
    }
  }
  if (v.equipped && typeof v.equipped === 'object' && !Array.isArray(v.equipped)) {
    for (const id of Object.values(v.equipped as Record<string, unknown>)) {
      if (typeof id === 'string') owned.add(id)
    }
  }
  return owned
}

/** 六套各自的收集进度，供图鉴页「套装」那一栏展示 */
export function setCollection(input: CodexInput | null | undefined): SetCollection[] {
  const owned = ownedIds(input)
  return CODEX_SETS.map((s) => {
    const n = s.items.filter((id) => owned.has(id)).length
    return { setId: s.id, name: s.name, owned: n, need: s.items.length, complete: n === s.items.length }
  })
}
