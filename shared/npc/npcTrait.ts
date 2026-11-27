/**
 * NPC 特质效果 —— 给身份档案里的每条特质配一个整数权重与一句说明。
 *
 * 权重是 demo 自创的「这条特质让这个人在江湖里多好打交道」的粗略量级，
 * 纯数据、两端现算，不进协议存档。只覆盖档案里真实出现的特质。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface TraitEffect {
  weight: number
  text: string
}

export const TRAIT_EFFECTS: Record<string, TraitEffect> = {
  '记性好': { weight: 3, text: '记得住你说过的每句话。' },
  '嘴甜': { weight: 2, text: '三句话就能让人放下戒心。' },
  '识路': { weight: 2, text: '山间小道闭着眼也认得。' },
  '力气大': { weight: 3, text: '扛得动常人扛不动的铁料。' },
  '识矿': { weight: 4, text: '一眼分得出赤铁矿与红石头。' },
  '念旧': { weight: 1, text: '对旧人旧物总多留一分情。' },
  '识字': { weight: 2, text: '碑上的字他念得出来。' },
  '爱管闲事': { weight: 1, text: '别人的麻烦他也要问一嗓子。' },
  '胆小': { weight: -1, text: '夜里听得见风声就不敢出门。' },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(TRAIT_EFFECTS, v)

const findNpc = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** 特质的权重与文案，未知给 null */
export function effectOf(trait: unknown): TraitEffect | null {
  if (!has(trait)) return null
  const e = TRAIT_EFFECTS[trait]
  return { weight: e.weight, text: e.text }
}

/** 某 NPC 的特质数组（副本），未知给空数组 */
export function traitsOf(id: unknown): string[] {
  const p = findNpc(id)
  return p ? p.traits.slice() : []
}

/** 特质权重之和，未知 id 给 0 */
export function traitScore(id: unknown): number {
  let sum = 0
  for (const t of traitsOf(id)) {
    const e = effectOf(t)
    if (e) sum += e.weight
  }
  return sum
}

/** NPC 是否带某特质 */
export function hasEffect(id: unknown, trait: unknown): boolean {
  return traitsOf(id).includes(trait as string)
}

/** 某 NPC 的特质说明连成一行，未知给空串 */
export function traitLine(id: unknown): string {
  const texts = traitsOf(id).map((t) => effectOf(t)?.text).filter((s): s is string => !!s)
  return texts.join(' ')
}
