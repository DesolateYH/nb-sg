import type { ClassId, ItemId, ProjKind } from './types'

/**
 * 5 种判定原型。damage 一律是「攻击力倍率」，实际伤害 = round(atk * dmgMul)。
 * stun / slow 单位是秒。
 */
export type AttackSpec =
  | { kind: 'melee_box'; width: number; height: number; offsetX: number; dmgMul: number; stun?: number }
  | { kind: 'self_aoe'; radius: number; dmgMul: number; knockback: number }
  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; maxRange: number; slow?: number }
  | { kind: 'ground_aoe'; castTime: number; range: number; radius: number; dmgMul: number }
  | { kind: 'ally_area'; radius: number; heal: number }

export interface ClassConfig {
  id: ClassId
  name: string
  maxHp: number
  atk: number
  speed: number
  attackCd: number
  skillCd: number
  attackName: string
  skillName: string
  attack: AttackSpec
  skill: AttackSpec
  manual: ItemId
  /** 渲染用主色，Task 18 接入素材前用色块，接入后作为 tint */
  tint: number
}

export const CLASSES: Record<ClassId, ClassConfig> = {
  jianshi: {
    id: 'jianshi', name: '剑侍',
    maxHp: 120, atk: 12, speed: 220, attackCd: 0.35, skillCd: 6,
    attackName: '横剑击', skillName: '剑荡八荒',
    attack: { kind: 'melee_box', width: 44, height: 44, offsetX: 26, dmgMul: 1.0 },
    skill: { kind: 'self_aoe', radius: 90, dmgMul: 1.8, knockback: 180 },
    manual: 'mj_jiandangbahuang',
    tint: 0x4f9dff,
  },
  haojie: {
    id: 'haojie', name: '豪杰',
    maxHp: 160, atk: 15, speed: 180, attackCd: 0.6, skillCd: 8,
    attackName: '斧击', skillName: '霸王斧',
    attack: { kind: 'melee_box', width: 60, height: 52, offsetX: 34, dmgMul: 1.0 },
    skill: { kind: 'melee_box', width: 70, height: 56, offsetX: 38, dmgMul: 1.6, stun: 2 },
    manual: 'mj_bawangfu',
    tint: 0xd9772f,
  },
  yinyangshi: {
    id: 'yinyangshi', name: '阴阳士',
    maxHp: 90, atk: 10, speed: 200, attackCd: 0.5, skillCd: 7,
    attackName: '炽炎袭', skillName: '狂炎涌',
    attack: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12, dmgMul: 1.0, maxRange: 280 },
    skill: { kind: 'ground_aoe', castTime: 0.6, range: 280, radius: 80, dmgMul: 2.2 },
    manual: 'mj_kuangyanyong',
    tint: 0xb45cf2,
  },
  xianshushi: {
    id: 'xianshushi', name: '仙术士',
    maxHp: 100, atk: 8, speed: 200, attackCd: 0.5, skillCd: 10,
    attackName: '寒冰刺', skillName: '真元入体',
    attack: { kind: 'projectile', proj: 'hanbingci', speed: 380, radius: 10, dmgMul: 1.0, maxRange: 260, slow: 1.5 },
    skill: { kind: 'ally_area', radius: 120, heal: 60 },
    manual: 'mj_zhenyuanruti',
    tint: 0x3fd6a8,
  },
  // 《QQ三国》另有「游侠」（远程物理，2017 年加入）与「唤灵」（阵法辅助）。
  // Demo 不实现，见 spec 第 7 节。要加时在此补两行并同步 CLASS_IDS。
}

export const CLASS_IDS: ClassId[] = ['jianshi', 'haojie', 'yinyangshi', 'xianshushi']

export function isClassId(v: unknown): v is ClassId {
  return typeof v === 'string' && (CLASS_IDS as string[]).includes(v)
}

export function manualFor(cls: ClassId): ItemId {
  return CLASSES[cls].manual
}

export function classOfManual(item: ItemId): ClassId | null {
  for (const id of CLASS_IDS) {
    if (CLASSES[id].manual === item) return id
  }
  return null
}

/** 一次出招的最终伤害 */
export function damageOf(atk: number, dmgMul: number): number {
  return Math.round(atk * dmgMul)
}

/** 该职业技能的蓄气时间，无蓄气返回 0 */
export function castTimeOf(cls: ClassId): number {
  const s = CLASSES[cls].skill
  return s.kind === 'ground_aoe' ? s.castTime : 0
}
