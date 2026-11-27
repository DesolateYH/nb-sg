/**
 * 刺杀委托 —— 针对特定怪物的暗杀委托，目标从 MOBS 现取守门。
 *
 * ⚠ 风险与报酬 demo 自创。纯数据、不进协议存档。
 */
import { MOBS } from '../mobs'
import type { MobType } from '../types'

export interface Contract {
  id: string
  target: MobType
  risk: number
  pay: number
}

const TYPES = Object.keys(MOBS) as MobType[]

const SEED: Contract[] = [
  { id: 'c1', target: 'zhuyeqing', risk: 1, pay: 120 },
  { id: 'c2', target: 'xiaomihou', risk: 2, pay: 200 },
  { id: 'c3', target: 'hongdiao', risk: 4, pay: 380 },
  { id: 'c4', target: 'xiaohongzhu', risk: 6, pay: 600 },
]

export const CONTRACTS: readonly Contract[] = SEED.filter((c) => TYPES.includes(c.target))

const BY_ID = new Map<string, Contract>(CONTRACTS.map((c) => [c.id, c]))

const find = (id: unknown): Contract | null => {
  if (typeof id !== 'string') return null
  const c = BY_ID.get(id)
  return c ? { ...c } : null
}

/** 委托（副本），未知给 null */
export function contractOf(id: unknown): Contract | null {
  return find(id)
}

/** 风险等级 */
export function contractRisk(id: unknown): number {
  const c = find(id)
  return c ? c.risk : 0
}

/** 报酬 */
export function contractPay(id: unknown): number {
  const c = find(id)
  return c ? c.pay : 0
}

/** 目标怪物类型列表 */
export function contractTargets(): MobType[] {
  return CONTRACTS.map((c) => c.target)
}

/** 一行可读，未知给空串 */
export function contractLine(id: unknown): string {
  const c = find(id)
  if (!c) return ''
  const name = MOBS[c.target]?.name ?? c.target
  return `刺杀 ${name}（风险 ${c.risk}，${c.pay} 五铢）`
}
