/**
 * 好感阶段 —— 交谈次数推进的五段关系，比既有三档更细。
 *
 * 交谈次数外部传入；纯数据、不进协议存档。门槛与加成 demo 自创。
 */
export interface AffinityStage {
  id: string
  label: string
  minTalks: number
  bonus: number
}

export const STAGES: readonly AffinityStage[] = [
  { id: 'stranger', label: '陌生', minTalks: 0, bonus: 0 },
  { id: 'acquaint', label: '面熟', minTalks: 3, bonus: 1 },
  { id: 'known', label: '熟识', minTalks: 8, bonus: 2 },
  { id: 'friend', label: '朋友', minTalks: 20, bonus: 3 },
  { id: 'trusted', label: '信赖', minTalks: 50, bonus: 5 },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 当前阶段的下标 */
export function stageIndex(talks: number): number {
  const t = clean(talks)
  let idx = 0
  for (let i = 0; i < STAGES.length; i++) if (t >= STAGES[i].minTalks) idx = i
  return idx
}

/** 当前阶段 id */
export function stageOf(talks: number): string {
  return STAGES[stageIndex(talks)].id
}

/** 下一阶段，到顶给 null */
export function nextStage(talks: number): AffinityStage | null {
  const idx = stageIndex(talks)
  return idx + 1 < STAGES.length ? STAGES[idx + 1] : null
}

/** 该阶段的关系加成 */
export function stageBonus(talks: number): number {
  return STAGES[stageIndex(talks)].bonus
}

/** 一行可读 */
export function stageLine(talks: number): string {
  const stage = STAGES[stageIndex(talks)]
  return `${stage.label}（交谈 ${clean(talks)} 次，加成 +${stage.bonus}）`
}
