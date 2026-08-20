import type { ClassId, ItemId, ProjKind } from './types'

/**
 * 5 种判定原型。damage 一律是「攻击力倍率」，实际伤害 = round(atk * dmgMul)。
 * stun / slow 单位是秒。
 */
export type AttackSpec =
  | { kind: 'targeted'; range: number; dmgMul: number; stun?: number }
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

/**
 * 攻击距离一律 = 《QQ三国》官网资料站公布的数值 × 0.8。
 * 这张表在俯视角转向中**原样保留**，只是语义从「命中盒尺寸」变成「射程半径」：
 *
 *   招式                  原型         官方   ×0.8   落在
 *   横剑击                targeted      75     60    range
 *   剑荡八荒（群攻）      self_aoe      75     60    radius
 *   斧击（开山斧）        targeted      75     60    range
 *   霸王斧                targeted      75     60    range
 *   炽炎袭                projectile   280    224    maxRange
 *   狂炎涌（群攻/蓄气）   ground_aoe   280    224    range
 *   寒冰刺                projectile   260    208    maxRange
 *   真元入体              ally_area    210    168    radius
 *
 * 官方只公布「攻击距离」，不公布群攻的作用半径，所以 ground_aoe.radius 保持 80。
 *
 * 锁定制下 targeted 没有「盒的宽高」这两个自由度了，官方 75 直接落在 range 上，
 * 一个约束一个未知数，不用再拆近边远边。代价是横版时代靠 height 52 vs 44
 * 表达的「豪杰斧头扫得更高」消失了——职业差异只剩数值面，
 * 这一点由 tests/combat.test.ts 的「锁定制下的职业差异」钉住。
 *
 * 这张表是特效的唯一数据源：client/render/Effects.ts 的几何全部现算自这里。
 * 数值与官方表的对应关系由 tests/classes.test.ts 逐条断言，别手改单边。
 */
export const CLASSES: Record<ClassId, ClassConfig> = {
  jianshi: {
    id: 'jianshi', name: '剑侍',
    maxHp: 120, atk: 12, speed: 220, attackCd: 0.35, skillCd: 6,
    attackName: '横剑击', skillName: '剑荡八荒',
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0 },
    skill: { kind: 'self_aoe', radius: 60, dmgMul: 1.8, knockback: 180 },
    manual: 'mj_jiandangbahuang',
    tint: 0x4f9dff,
  },
  haojie: {
    id: 'haojie', name: '豪杰',
    maxHp: 160, atk: 15, speed: 180, attackCd: 0.6, skillCd: 8,
    attackName: '斧击', skillName: '霸王斧',
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0 },
    skill: { kind: 'targeted', range: 60, dmgMul: 1.6, stun: 2 },
    manual: 'mj_bawangfu',
    tint: 0xd9772f,
  },
  yinyangshi: {
    id: 'yinyangshi', name: '阴阳士',
    maxHp: 90, atk: 10, speed: 200, attackCd: 0.5, skillCd: 7,
    attackName: '炽炎袭', skillName: '狂炎涌',
    attack: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12, dmgMul: 1.0, maxRange: 224 },
    skill: { kind: 'ground_aoe', castTime: 0.6, range: 224, radius: 80, dmgMul: 2.2 },
    manual: 'mj_kuangyanyong',
    tint: 0xb45cf2,
  },
  xianshushi: {
    id: 'xianshushi', name: '仙术士',
    maxHp: 100, atk: 8, speed: 200, attackCd: 0.5, skillCd: 10,
    attackName: '寒冰刺', skillName: '真元入体',
    attack: { kind: 'projectile', proj: 'hanbingci', speed: 380, radius: 10, dmgMul: 1.0, maxRange: 208, slow: 1.5 },
    skill: { kind: 'ally_area', radius: 168, heal: 60 },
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

/**
 * 普攻射程。锁定制下 stepPlayer 靠它判断「走到位了没有」。
 * targeted 取 range，projectile 取 maxRange——两者语义都是「圆心距上限」。
 * 不给 AttackSpec 加统一的 range 字段：那会牵动 Effects.ts 与四处测试，
 * 而这个函数已经够用。
 */
export function attackRangeOf(cls: ClassId): number {
  const a = CLASSES[cls].attack
  if (a.kind === 'targeted') return a.range
  if (a.kind === 'projectile') return a.maxRange
  return 0
}
