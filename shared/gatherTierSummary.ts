import { GATHER_NODES } from './gather'
import { gatherTierOf } from './gatherTier'

/**
 * 各档采集点数量 —— 从 GATHER_NODES 按档位现算的统计。
 *
 * 采集点分档（gatherTier）已有，图例若想写「一阶 11 处、二阶 11 处…」需要
 * 一份计数。这里从节点表直接累加，不硬编码 —— 改了采集点坐标或数量自动跟
 * 着变。返回新对象，调用方改它不污染下次结果。
 */
export function gatherTierSummary(): Record<number, number> {
  const out: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 }
  for (const node of GATHER_NODES) {
    const tier = gatherTierOf(node.item)
    if (tier >= 1 && tier <= 4) out[tier]++
  }
  return out
}
