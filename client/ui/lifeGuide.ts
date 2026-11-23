import { itemName } from '../../shared/items'
import { CHAIN_RAW, chainText } from '../../shared/lifeChain'
import { byproductText } from '../../shared/lifeByproduct'
import { canUseTool, gatherYieldOf, toolOf } from '../../shared/lifeTools'
import { gatherTierName } from '../../shared/gatherTier'
import { masteryBonusPct, masteryLevel, xpToNext } from '../../shared/lifeMastery'
import { recipeById, stationName } from '../../shared/lifeRecipes'

/**
 * 生活职业顾问页的文案拼装。
 *
 * 纯字符串函数，不碰 DOM / Phaser：测试环境是 node，画法在那边，
 * 这里只负责把 shared/ 里已经算好的数拼成玩家能读的几行。
 * 所有数字都来自既有纯函数（lifeTools / lifeMastery / lifeRecipes / lifeByproduct /
 * lifeChain），不另写一份会 drift 的常量。⚠ 数值 demo 自创，出处见各模块注释。
 */

/** 工具行：名字 · 档位 · 门槛 · 期望件数 */
export function gatherToolLine(toolId: unknown, level: unknown): string {
  const t = toolOf(toolId)
  if (!t) return ''
  const gate = canUseTool(t, level) ? `${t.level} 级可用` : `需 ${t.level} 级`
  return `${t.name} · ${gatherTierName(t.tier)} · ${gate} · 每次约 ${gatherYieldOf(t, level)} 件`
}

/** 专精行：等级 + 加成 + 还差多少；满级单独说 */
export function masteryLine(xp: unknown): string {
  const lv = masteryLevel(xp)
  const head = `生活专精 ${lv} 级（+${masteryBonusPct(lv)}%）`
  const need = xpToNext(xp)
  return need > 0 ? `${head}· 还需 ${need} 经验` : `${head}· 已满级`
}

/** 方子行：输入 → 输出 · 工位 · 等级，有副产品就带上 */
export function processLine(id: unknown): string {
  const r = recipeById(id)
  if (!r) return ''
  const ins = r.inputs.map((c) => `${itemName(c.itemId)} ×${c.count}`).join(' + ')
  const outs = `${itemName(r.output.itemId)} ×${r.output.count}`
  const bp = byproductText(r)
  const tail = bp ? ` · ${bp}` : ''
  return `${r.name}：${ins} → ${outs} · ${stationName(r.station)} · ${r.level} 级${tail}`
}

/** 链行：直接复用 lifeChain 的文案，不另拼一遍 */
export function chainLine(raw: unknown): string {
  return chainText(raw)
}

/** 整页六行：工具 + 专精 + 四条链；坏工具 id 用占位，不塞空行 */
export function lifeGuideLines(toolId: unknown, level: unknown, xp: unknown): string[] {
  const tool = gatherToolLine(toolId, level) || '未装备采集工具'
  return [tool, masteryLine(xp), ...CHAIN_RAW.map((id) => chainText(id))]
}
