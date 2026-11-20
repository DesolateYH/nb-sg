/**
 * 引导优先级的**裁决**：纯函数，不碰 DOM / Phaser。
 *
 * 为什么要：同一帧常有好几条引导条件同时满足（比如在走路时背包也开着），
 * 若不裁一下就会按遍历顺序乱跳。这里按步骤号取最小（先教走路再教打怪，和
 * GUIDE_ORDER 一致），已完成的不再提示；坏 step 跳过。
 *
 * step 相同取传入顺序里先到的那个 —— 稳定，不依赖输入数组的排列。
 */
export interface Candidate {
  id: string
  step: number
  done: boolean
}

export function guidePriority(c: readonly Candidate[]): string | null {
  if (!Array.isArray(c)) return null
  let best: Candidate | null = null
  for (const item of c) {
    if (!item || item.done === true || !Number.isFinite(item.step)
      || typeof item.id !== 'string') continue
    // 严格小于才换：并列时保留先到的
    if (best === null || item.step < best.step) best = item
  }
  return best === null ? null : best.id
}
