/**
 * 寻宝链 —— 三步串起来的寻宝：到了第一步的地点才解锁第二步的线索。
 *
 * 为什么要做：单条藏宝线索是一次性的，寻宝链把三处地标串成一段有先后的旅程——
 * 每一步给下一处的线索，玩家得按顺序走完。判据全部来自外部传入的已到达地标 id 列表，
 * 与探索进度同一口径，不进协议、不进存档。目标都是既有地标，不新增地图数据。
 *
 * ⚠ 三步的目标、线索与门槛是 demo 自创（官方无寻宝任务）。
 */
export interface HuntStep {
  id: string
  clue: string
  targetLandmarkId: string
}

export const HUNT_STEPS: readonly HuntStep[] = [
  { id: 'h1', clue: '先去望竹台，站上高处看清竹海的尽头。', targetLandmarkId: 'lm-wangzhu' },
  { id: 'h2', clue: '高处看清了，就去听溪亭——水声会告诉你下一处。', targetLandmarkId: 'lm-tingxi' },
  { id: 'h3', clue: '最后回到残碑林，碑底那个「守」字下面埋着答案。', targetLandmarkId: 'lm-canbei' },
] as const

const REAL = new Set<string>(HUNT_STEPS.map((s) => s.targetLandmarkId))

function reached(id: unknown, arrived: unknown): boolean {
  if (typeof id !== 'string') return false
  if (!Array.isArray(arrived)) return false
  return arrived.some((x) => typeof x === 'string' && x === id)
}

export function huntStepState(index: number, arrived: unknown): {
  unlocked: boolean; done: boolean; text: string
} {
  if (!Number.isInteger(index) || index < 0 || index >= HUNT_STEPS.length) {
    return { unlocked: false, done: false, text: '' }
  }
  const step = HUNT_STEPS[index]
  const prevDone = index === 0 || reached(HUNT_STEPS[index - 1].targetLandmarkId, arrived)
  const done = reached(step.targetLandmarkId, arrived)
  return { unlocked: prevDone, done, text: step.clue }
}

export function huntProgress(arrived: unknown): { done: number; total: number; text: string } {
  let done = 0
  if (Array.isArray(arrived)) {
    const seen = new Set<string>()
    for (const x of arrived) if (typeof x === 'string' && REAL.has(x)) seen.add(x)
    done = seen.size
  }
  const total = HUNT_STEPS.length
  return { done, total, text: done === total ? `${done} / ${total} 寻宝完成` : `${done} / ${total}` }
}
