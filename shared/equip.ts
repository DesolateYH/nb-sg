import { ZERO_ATTRS, type Attrs } from './attrs'
import type { ItemId } from './types'

/**
 * 装备。
 *
 * 到这一轮为止，一个角色的强度**完全由等级决定**——`attrsOf(cls, level)` 是
 * 纯函数，两端各算各的，连协议都不用过。这很省事，但代价是「打怪」与「变强」
 * 之间只剩一条通道：经验条。五铢有了货郎之后能花，可花出去只换回一瓶药。
 *
 * 装备是第二条通道。它必然要打破「属性不进协议」那条：穿了什么是**状态**，
 * 不是从 (cls, level) 能推出来的。所以 `equipped` 进 SelfNet，两端都用
 * `attrsOf(cls, level) + equipBonus(equipped)` 现算——推导规则仍然只有一处。
 *
 * ⚠ 数值是 demo 自创。官方考据文档里没有装备表（§5 只列了怪物数值与 NPC
 * 两条缺口），名字取自汉末常见的兵甲。定的量级是：一件 1 级武器 ≈ 一级半的
 * 主属性成长，一件 6 级武器 ≈ 三级；「攒钱买装备」与「多打两级」大致等价，
 * 谁也不压倒谁。
 */

export const EQUIP_PARTS = ['weapon', 'armor', 'accessory'] as const
export type EquipPart = (typeof EQUIP_PARTS)[number]

/** 三个部位各穿了什么。null 表示空着 */
export type Equipped = Record<EquipPart, ItemId | null>

export interface EquipDef {
  id: ItemId
  part: EquipPart
  /** 穿上要几级 */
  level: number
  /** 加成。只列非零项 */
  bonus: Partial<Attrs>
}

export function emptyEquipped(): Equipped {
  return { weapon: null, armor: null, accessory: null }
}

export const EQUIPS: Partial<Record<ItemId, EquipDef>> = {
  // 兵器：物理与法术各两档。**两条路都要有**，否则三个法术职业没得穿
  tiejian: { id: 'tiejian', part: 'weapon', level: 1, bonus: { wuli: 4 } },
  taomuzhang: { id: 'taomuzhang', part: 'weapon', level: 1, bonus: { zhili: 4 } },
  jingtiedao: { id: 'jingtiedao', part: 'weapon', level: 6, bonus: { wuli: 9 } },
  xuanyuzhang: { id: 'xuanyuzhang', part: 'weapon', level: 6, bonus: { zhili: 9 } },
  // 甲：只加体质。给甲加攻击的话「穿哪件」就没有取舍了
  bujia: { id: 'bujia', part: 'armor', level: 1, bonus: { tizhi: 6 } },
  pijia: { id: 'pijia', part: 'armor', level: 6, bonus: { tizhi: 14 } },
  // 配饰：唯一加敏捷（攻速）的部位。**加得很小**——攻速是这套公式里
  // 收益最陡的一条（每点敏捷 −0.05 秒），给多了会直接压过武器
  yupei: { id: 'yupei', part: 'accessory', level: 3, bonus: { minjie: 2 } },
  huyufu: { id: 'huyufu', part: 'accessory', level: 6, bonus: { minjie: 3, tizhi: 4 } },

  // ── 打造出来的三件（见 shared/craft.ts）。**比货郎那档高一档，且只能造** ──
  //
  // 为什么要有比商店更好的一档：到 6 级那档穿满之后，五铢就只剩买药一个去处，
  // 而采集来的材料除了卖给货郎什么都做不了。打造把两者接起来——
  // 材料从外面几带采回来，钱从打怪来，换一件商店买不到的东西。
  //
  // 量级压在「一件 6 级装备的一倍半」：12 级的赤铁重剑 +14 武力对 精铁长刀 +9。
  // 不给两倍：装备是第二条通道，不该盖过等级那条。
  chitiezhongjian: {
    id: 'chitiezhongjian', part: 'weapon', level: 12, bonus: { wuli: 14 },
  },
  canyufuzhang: {
    id: 'canyufuzhang', part: 'weapon', level: 12, bonus: { zhili: 14 },
  },
  // 护心镜走「甲」这个部位，但**同时加一点敏捷** —— 三件造物里它最贵，
  // 也该是唯一一件跨两条属性的
  xuanshihuxin: {
    id: 'xuanshihuxin', part: 'armor', level: 12, bonus: { tizhi: 20, minjie: 1 },
  },
}

/** 认不出就是 null。itemId 可能来自存档或协议，都是外部输入 */
export function equipOf(id: ItemId): EquipDef | null {
  // id 必须是字符串：['tiejian'] 这类数组在查表时会 ToPropertyKey 转成
  // 'tiejian' 字符串，从而绕过校验并查到真装备
  if (typeof id !== 'string') return null
  // 必须查自有属性：EQUIPS 是普通对象，'toString' / '__proto__' 这类原型键
  // 取出来是函数或对象，`?? null` 拦不住
  if (!Object.prototype.hasOwnProperty.call(EQUIPS, id)) return null
  return EQUIPS[id] ?? null
}

/** 装备表的 bonus 是外部可写的导出对象：非有限值当 0，别毒进属性 */
function finiteBonus(v: number | undefined): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

/**
 * 身上这套装备加了多少属性。
 *
 * 装备栏里塞了不存在的东西时**当没穿**而不是抛错：存档是外部输入，
 * 老存档里可能留着某件已经删掉的装备。
 */
export function equipBonus(e: Equipped): Attrs {
  let out: Attrs = ZERO_ATTRS
  // 装备栏整体也是外部输入：空值或非对象一律当没穿，不让 `e[part]` 抛错
  if (e === null || typeof e !== 'object') return out
  for (const part of EQUIP_PARTS) {
    const id = e[part]
    if (id === null || id === undefined) continue
    // 槽位也必须是字符串：数组 ['tiejian'] 会在查表时转成 'tiejian'，
    // 坏的非字符串槽位查到真装备属于类型混淆
    if (typeof id !== 'string') continue
    if (!Object.prototype.hasOwnProperty.call(EQUIPS, id)) continue
    const def = EQUIPS[id]
    if (!def) continue
    // 部位也要对得上：weapon 里塞一件甲，不该白拿甲的那份体质
    if (def.part !== part) continue
    if (out === ZERO_ATTRS) out = { ...ZERO_ATTRS }
    out.wuli += finiteBonus(def.bonus.wuli)
    out.zhili += finiteBonus(def.bonus.zhili)
    out.tizhi += finiteBonus(def.bonus.tizhi)
    out.minjie += finiteBonus(def.bonus.minjie)
  }
  return out
}

/** 部位名是外部输入（协议里的 unequip 带着它），要收窄 */
export function isEquipPart(v: unknown): v is EquipPart {
  return typeof v === 'string' && (EQUIP_PARTS as readonly string[]).includes(v)
}

/** 部位的中文名。UI 与提示文本共用，不在两处各写一份 */
export const PART_NAME: Record<EquipPart, string> = {
  weapon: '兵器',
  armor: '护甲',
  accessory: '配饰',
}
