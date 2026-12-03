/**
 * 招式详情多行（纯派生）。
 *
 * 技能页点开一招时展示的内容：第一行是 moveTooltipOf 的一行说明，之后是
 * bonusLinesOf 的条件加成，最后如果挂了持续伤害，补一行打满的总伤害。
 * 各段都来自对应模块，这里只决定顺序与是否显示。
 */
import type { MoveDef } from './classes'
import { dotTotalOf } from './dotTotal'
import { moveTooltipOf } from './moveTooltip'
import { bonusLinesOf } from './moveBonusText'

/** 一招的详情，每项一行。非法招式返回空数组 */
export function moveDetailLines(m: MoveDef): string[] {
  const head = moveTooltipOf(m)
  if (!head) return []
  const lines = [head, ...bonusLinesOf(m)]
  const applies = (m.spec as { applies?: Parameters<typeof dotTotalOf>[0][] }).applies ?? []
  const dot = applies.reduce((sum, a) => sum + dotTotalOf(a), 0)
  if (dot > 0) lines.push(`持续伤害打满共 ${dot} 点`)
  return lines
}
