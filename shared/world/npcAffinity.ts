/**
 * NPC 好感 —— 交谈次数把三名村 NPC 的关系从「陌生」推到「熟识」再到「信赖」。
 *
 * 为什么要做：`npcDialogue` 让台词随等级变，但没有「我和这个人熟不熟」这层关系。
 * 好感层从交谈次数（外部传入，与探索进度同一口径）派生三档关系与专属台词，
 * 让反复对话这件事本身有回报。不进协议、不进存档：换机按同一计数复算。
 *
 * ⚠ 门槛数值与全部台词是 demo 自创（官方无好感系统）。
 */
export type AffinityTier = 'stranger' | 'known' | 'trusted'

export interface AffinityTierDef {
  id: AffinityTier
  label: string
  minTalks: number
}

export const AFFINITY_TIERS: readonly AffinityTierDef[] = [
  { id: 'stranger', label: '陌生', minTalks: 0 },
  { id: 'known', label: '熟识', minTalks: 3 },
  { id: 'trusted', label: '信赖', minTalks: 10 },
] as const

const LINES: Record<string, Record<AffinityTier, string>> = {
  huolang: {
    stranger: '新面孔？货品明码标价，童叟无欺。',
    known: '老主顾了，今天想看点什么？',
    trusted: '自己人，这批货我先给你留着，价钱好说。',
  },
  xuanshangpai: {
    stranger: '告示在此，想接活先看清楚门槛。',
    known: '又来了？这几张告示你该都能接。',
    trusted: '有你在，木牌上的活我都不担心了。',
  },
  tiejiang: {
    stranger: '炉子还热着，材料齐了再来。',
    known: '你认得赤铁矿，是个懂行的。',
    trusted: '你的家伙我包了，用不顺手拿来我改。',
  },
}

function safeTalks(talks: number): number {
  return Number.isFinite(talks) && talks > 0 && Number.isInteger(talks) ? talks : 0
}

export function affinityTier(talks: number): AffinityTier {
  const n = safeTalks(talks)
  let tier: AffinityTier = 'stranger'
  for (const t of AFFINITY_TIERS) if (n >= t.minTalks) tier = t.id
  return tier
}

export function affinityLine(npcId: unknown, talks: number): string {
  if (typeof npcId !== 'string' || !Object.prototype.hasOwnProperty.call(LINES, npcId)) return ''
  return LINES[npcId][affinityTier(talks)]
}

export function affinityProgress(talks: number): { next: AffinityTier; remain: number } | null {
  const n = safeTalks(talks)
  for (const t of AFFINITY_TIERS) {
    if (n < t.minTalks) return { next: t.id, remain: t.minTalks - n }
  }
  return null
}
