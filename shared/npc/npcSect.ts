/**
 * 门派势力 —— 把身份档案里的门派聚成势力，附影响度与仇怨关系。
 *
 * 为什么要做：`npcIdentity` 给了每人一个门派标签，但门派本身还不是一个「势力」。
 * 势力层把同门凑到一起，给出影响度、仇怨与一行介绍，让「他属于哪一派」变成
 * 「这一派和那一派不对付」的江湖格局。成员从身份档案现算，纯数据、不进协议存档。
 *
 * ⚠ 影响度与仇怨全部 demo 自创（官方无门派势力数据）。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Sect {
  /** 门派 id，与身份档案的 sect 字段同值 */
  id: string
  members: string[]
  influence: number
  blurb: string
}

interface SectSeed {
  influence: number
  blurb: string
  rivals: readonly string[]
}

const SEEDS: Record<string, SectSeed> = {
  '行商': { influence: 40, blurb: '往来巴郡的货帮，消息比谁都灵通。', rivals: ['守陵人之后'] },
  '铸剑一脉': { influence: 55, blurb: '守着炉火的老匠人，兵器行里的硬骨头。', rivals: [] },
  '守陵人之后': { influence: 30, blurb: '看碑守陵的一脉，与行商因旧账不和。', rivals: ['行商'] },
}

const ids = Object.keys(SEEDS)

export const SECTS: readonly Sect[] = ids.map((id) => {
  const seed = Object.prototype.hasOwnProperty.call(SEEDS, id) ? SEEDS[id] : null
  return {
    id,
    members: NPC_PROFILES.filter((p) => p.sect === id).map((p) => p.id),
    influence: seed ? seed.influence : 0,
    blurb: seed ? seed.blurb : '',
  }
})

const BY_ID = new Map<string, Sect>(SECTS.map((s) => [s.id, s]))

const isSect = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(SEEDS, id)

/** NPC → 门派 id。未知 NPC 给空串 */
export function sectOf(npcId: unknown): string {
  if (typeof npcId !== 'string') return ''
  const p = NPC_PROFILES.find((row) => row.id === npcId)
  return p ? p.sect : ''
}

/** 门派下的 NPC id 数组（副本），未知门派给空数组 */
export function membersOf(sectId: unknown): string[] {
  if (!isSect(sectId)) return []
  const s = BY_ID.get(sectId)
  return s ? s.members.slice() : []
}

/** 影响度整数，未知门派给 0 */
export function sectInfluence(sectId: unknown): number {
  if (!isSect(sectId)) return 0
  const s = BY_ID.get(sectId)
  return s ? s.influence : 0
}

/** 一行可读介绍，未知门派给空串 */
export function sectLine(sectId: unknown): string {
  if (!isSect(sectId)) return ''
  const s = BY_ID.get(sectId)
  return s ? `${s.id}：${s.blurb}（影响 ${s.influence}）` : ''
}

/** 仇怨门派 id 列表（副本，规范化对称），未知给空数组 */
export function sectRivals(sectId: unknown): string[] {
  if (!isSect(sectId)) return []
  const seen = new Set<string>(SEEDS[sectId].rivals.filter(isSect))
  for (const other of ids) {
    if (other === sectId) continue
    if (SEEDS[other].rivals.includes(sectId)) seen.add(other)
  }
  return [...seen]
}

/** 两派是否互为仇怨。自敌为假，未知门派为假 */
export function areRivals(a: unknown, b: unknown): boolean {
  if (!isSect(a) || !isSect(b) || a === b) return false
  return sectRivals(a).includes(b)
}
