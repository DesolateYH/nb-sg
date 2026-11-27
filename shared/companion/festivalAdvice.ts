/**
 * 节日活动读数：当前活动名与三项倍率，复用 festival 的权威派生。
 */
import { festivalAt, festivalExpMul, festivalBountyMul, festivalGatherMul } from '../festival'

export function festivalAdvice(tick: unknown) {
  const t = tick as number
  const f = festivalAt(t)
  return {
    name: f ? f.name : '',
    expMul: festivalExpMul(t),
    bountyMul: festivalBountyMul(t),
    gatherMul: festivalGatherMul(t),
  }
}
