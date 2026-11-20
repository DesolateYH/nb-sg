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
}

/** demo 自创：灵兽图鉴。六只，一只一个五行意象，不重复 */
export const PET_SPECIES: Readonly<Record<PetId, PetSpecies>> = {
  kun: {
    id: 'kun', name: '灵鲲', element: 'shui', rarity: 4,
    base: { wuli: 6, zhili: 10, tizhi: 14, minjie: 5 },
    growth: { wuli: 1, zhili: 2, tizhi: 3, minjie: 1 },
  },
  lingdie: {
    id: 'lingdie', name: '灵蝶', element: 'mu', rarity: 2,
    base: { wuli: 2, zhili: 9, tizhi: 8, minjie: 10 },
    growth: { wuli: 0, zhili: 2, tizhi: 1, minjie: 2 },
  },
  xueling: {
    id: 'xueling', name: '雪铃', element: 'bing', rarity: 3,
    base: { wuli: 3, zhili: 11, tizhi: 9, minjie: 7 },
    growth: { wuli: 1, zhili: 2, tizhi: 2, minjie: 1 },
  },
  juzhong: {
    id: 'juzhong', name: '巨钟', element: 'jin', rarity: 4,
    base: { wuli: 12, zhili: 3, tizhi: 18, minjie: 2 },
    growth: { wuli: 2, zhili: 1, tizhi: 3, minjie: 0 },
  },
  luanniao: {
    id: 'luanniao', name: '鸾鸟', element: 'huo', rarity: 3,
    base: { wuli: 9, zhili: 6, tizhi: 10, minjie: 9 },
    growth: { wuli: 2, zhili: 1, tizhi: 2, minjie: 2 },
  },
  xuangui: {
    id: 'xuangui', name: '玄龟', element: 'tu', rarity: 2,
    base: { wuli: 7, zhili: 4, tizhi: 20, minjie: 2 },
    growth: { wuli: 1, zhili: 1, tizhi: 4, minjie: 0 },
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
