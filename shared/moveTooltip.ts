/**
 * 招式一行说明（纯派生）。
 *
 * 技能栏悬停提示用的一行字：名字与等级、原型中文名、射程、冷却、蓄气，
 * 再接上每个异常效果的说明。各段文案分别来自 moveProfile、statusLabel 与
 * MoveDef 本身，这里只负责拼接顺序。
 */
import type { MoveDef } from './classes'
import { moveKindLabelOf } from './moveProfile'
import { applyLabelOf } from './statusLabel'

/** 射程或半径一段。没有这类字段的原型返回空串，整段省略 */
function reachOf(spec: MoveDef['spec']): string {
  const s = spec as { range?: unknown; maxRange?: unknown; radius?: unknown; kind: string }
  if (typeof s.range === 'number') return `射程 ${s.range}`
  if (typeof s.maxRange === 'number') return `射程 ${s.maxRange}`
  if (s.kind === 'self_aoe' && typeof s.radius === 'number') return `半径 ${s.radius}`
  return ''
}

/** 一招的一行说明。非法招式返回空串 */
export function moveTooltipOf(m: MoveDef): string {
  if (!m || typeof m !== 'object' || !m.spec) return ''
  const parts: string[] = [`${m.name}（${m.level} 级）`]
  const kind = moveKindLabelOf(m.spec)
  if (kind) parts.push(kind)
  const reach = reachOf(m.spec)
  if (reach) parts.push(reach)
  parts.push(`冷却 ${m.cd} 秒`)
  if (m.castTime > 0) parts.push(`蓄气 ${m.castTime} 秒`)
  const applies = (m.spec as { applies?: Parameters<typeof applyLabelOf>[0][] }).applies ?? []
  for (const a of applies) {
    const label = applyLabelOf(a)
    if (label) parts.push(label)
  }
  return parts.join(' · ')
}
