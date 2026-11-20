import type { Attrs } from './attrs'

/**
 * 宠物 / 召唤兽系统的图鉴地基。
 *
 * **出处边界**：官方资料只核实了「召唤物存在且是技能生成的临时实体」
 * （docs/superpowers/reference/qq-sanguo-official-data.md 第 3.4 节），
 * 血量 / 成长 / 稀有度一律未公布。下面六只兽的意象取自官方灵体关键词
 * （鲲、灵蝶、雪铃、巨钟、鸾、龟），**所有数值都是 demo 自创**。
 * 后续每一条派生规则都必须注明是照官方规则还是 demo 自创。
 */

/** 宠物的五行意象。demo 自创的分类维度，官方只给了灵体形象没有属性表 */
export type PetElement = 'shui' | 'mu' | 'bing' | 'jin' | 'huo' | 'tu'

export type PetId = 'kun' | 'lingdie' | 'xueling' | 'juzhong' | 'luanniao' | 'xuangui'

export interface PetSpecies {
  readonly id: PetId
  readonly name: string
  readonly element: PetElement
  /** 1–5，越大越稀有。demo 自创 */
  readonly rarity: number
  /** 1 级属性向量。demo 自创 */
  readonly base: Readonly<Attrs>
  /** 每级成长。demo 自创 */
  readonly growth: Readonly<Attrs>
  /** 进化后的形态；null = 终点形态。demo 自创 */
  readonly evolveTo: PetId | null
  /** 达到该级才进化；0 = 不进化。demo 自创 */
  readonly evolveAt: number
}

/** 等级上限。demo 自创：官方资料没有宠物等级表 */
export const PET_MAX_LEVEL = 30

/** demo 自创：灵兽图鉴。六只，一只一个五行意象，不重复 */
export const PET_SPECIES: Readonly<Record<PetId, PetSpecies>> = {
  kun: {
    id: 'kun', name: '灵鲲', element: 'shui', rarity: 4,
    base: { wuli: 6, zhili: 10, tizhi: 14, minjie: 5 },
    growth: { wuli: 1, zhili: 2, tizhi: 3, minjie: 1 },
    evolveTo: null, evolveAt: 0,
  },
  lingdie: {
    id: 'lingdie', name: '灵蝶', element: 'mu', rarity: 2,
    base: { wuli: 2, zhili: 9, tizhi: 8, minjie: 10 },
    growth: { wuli: 0, zhili: 2, tizhi: 1, minjie: 2 },
    evolveTo: 'xueling', evolveAt: 12,
  },
  xueling: {
    id: 'xueling', name: '雪铃', element: 'bing', rarity: 3,
    base: { wuli: 3, zhili: 11, tizhi: 9, minjie: 7 },
    growth: { wuli: 1, zhili: 2, tizhi: 2, minjie: 1 },
    evolveTo: 'kun', evolveAt: 20,
  },
  juzhong: {
    id: 'juzhong', name: '巨钟', element: 'jin', rarity: 4,
    base: { wuli: 12, zhili: 3, tizhi: 18, minjie: 2 },
    growth: { wuli: 2, zhili: 1, tizhi: 3, minjie: 0 },
    evolveTo: null, evolveAt: 0,
  },
  luanniao: {
    id: 'luanniao', name: '鸾鸟', element: 'huo', rarity: 3,
    base: { wuli: 9, zhili: 6, tizhi: 10, minjie: 9 },
    growth: { wuli: 2, zhili: 1, tizhi: 2, minjie: 2 },
    evolveTo: null, evolveAt: 0,
  },
  xuangui: {
    id: 'xuangui', name: '玄龟', element: 'tu', rarity: 2,
    base: { wuli: 7, zhili: 4, tizhi: 20, minjie: 2 },
    growth: { wuli: 1, zhili: 1, tizhi: 4, minjie: 0 },
    evolveTo: 'juzhong', evolveAt: 15,
  },
}

export const PET_IDS = Object.keys(PET_SPECIES) as PetId[]

/** 兜底条目：全零、不可召唤，专门给未知 id 一个安全形状。哨兵 id 不在图鉴里 */
export const UNKNOWN_PET: PetSpecies = Object.freeze({
  id: 'unknown' as PetId,
  name: '',
  element: 'tu' as PetElement,
  rarity: 0,
  base: Object.freeze({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }),
  growth: Object.freeze({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }),
  evolveTo: null,
  evolveAt: 0,
})

for (const v of Object.values(PET_SPECIES)) {
  Object.freeze(v.base)
  Object.freeze(v.growth)
  Object.freeze(v)
}
Object.freeze(PET_SPECIES)
Object.freeze(PET_IDS)

export function isPetId(v: unknown): v is PetId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(PET_SPECIES, v)
}

/** 查表。未知 id 返回 null，让调用方显式决定怎么兜底 */
export function petOf(id: unknown): PetSpecies | null {
  return isPetId(id) ? PET_SPECIES[id] : null
}

/** 进化结果。form 是哨兵 'unknown' 时 stage 为 0，表示这条链根本不存在 */
export interface PetEvolution {
  readonly form: PetId | 'unknown'
  readonly stage: number
}

/**
 * 当前形态与阶段。demo 自创：官方只证实召唤物存在，进化链与门槛都查不到。
 * 最多走 3 跳，防 table 被改坏成环时死循环；等级非有限按 1 级处理。
 */
export function petEvolutionOf(id: unknown, level: number): PetEvolution {
  const first = petOf(id)
  if (!first) return { form: 'unknown', stage: 0 }
  const lv = Number.isFinite(level) ? level : 1
  let form: PetId = first.id
  let stage = 1
  for (let hop = 0; hop < 3; hop++) {
    const cur = PET_SPECIES[form]
    if (!cur.evolveTo || cur.evolveAt <= 0 || lv < cur.evolveAt) break
    form = cur.evolveTo
    stage += 1
  }
  return { form, stage }
}

/**
 * 宠物某等级的四条属性。**派生值不进协议也不进存档**——id 与等级都是已知输入，
 * 两端各算一次必然同值（和 attrsOf / 路径同一套论证）。
 * 已进化则按最终形态的 base/growth 派生，于是进化那一级属性会跳一档。
 */
export function petAttrsAtLevel(id: unknown, level: number): Attrs {
  const evo = petEvolutionOf(id, level)
  if (evo.stage === 0) return { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
  const s = PET_SPECIES[evo.form as PetId]
  const lv = Number.isFinite(level) ? level : 1
  // 先夹再减一：等级 0 / 负数 / NaN 都退回 1 级，不会算出负成长
  const n = Math.max(0, Math.min(PET_MAX_LEVEL, Math.floor(lv)) - 1)
  return {
    wuli: s.base.wuli + s.growth.wuli * n,
    zhili: s.base.zhili + s.growth.zhili * n,
    tizhi: s.base.tizhi + s.growth.tizhi * n,
    minjie: s.base.minjie + s.growth.minjie * n,
  }
}

/** 捕捉用的诱饵。demo 自创：官方没有任何捕获率或道具资料 */
export type PetBait = 'none' | 'basic' | 'fine'

/**
 * 捕捉成功率（整数百分比）。demo 自创公式：
 * `70 − 稀有度×10 + (见闻等级 − 野怪等级)×2 + 诱饵加成`。
 * 未知 id 按最稀有（5）处理，诱饵认不出按 none，非有限等级按 1 级。
 * 恒定夹在 [5,95] —— 再高的等级差也不能 100% 白拿，再差也不能完全没机会。
 */
export function captureChanceOf(
  id: unknown, seekerLevel: number, wildLevel: number, bait: unknown,
): number {
  const s = petOf(id)
  const rarity = s ? s.rarity : 5
  const sl = Number.isFinite(seekerLevel) ? seekerLevel : 1
  const wl = Number.isFinite(wildLevel) ? wildLevel : 1
  // 先夹等级差再乘系数：1e308 - (-1e308) 会溢出成 Infinity，
  // 若等到最后才判非有限，就会把「等级碾压」误判成「最难抓」。
  // 差为正说明见闻方更强，溢出时也按最大正差处理。
  const diff = sl - wl
  const capped = Number.isFinite(diff)
    ? Math.max(-1000, Math.min(1000, diff))
    : (sl > wl ? 1000 : -1000)
  const bonus = bait === 'fine' ? 30 : bait === 'basic' ? 15 : 0
  const raw = Math.round(70 - rarity * 10 + capped * 2 + bonus)
  return Math.max(5, Math.min(95, raw))
}

/**
 * 用一次 0..99 的随机投点判定是否捕获。成功条件是「投点 < 成功率」。
 * 越界投点按 [0,99] 夹取，非有限投点或成功率一律判失败（宁可不给也不白送）。
 */
export function captureRoll(chance: number, roll: number): boolean {
  if (!Number.isFinite(chance) || !Number.isFinite(roll)) return false
  const c = Math.max(0, Math.min(100, chance))
  const r = Math.max(0, Math.min(99, Math.floor(roll)))
  return r < c
}
