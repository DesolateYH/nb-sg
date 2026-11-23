import { GATHER_MAX, GATHER_MIN } from './gather'
import { gatherTierOf } from './gatherTier'
import type { ItemId } from './types'

/**
 * 采集工具 —— 生活职业「采掘」那一支的入口。
 *
 * ⚠ 全部数值 demo 自创。官方考据文档 qq-sanguo-official-data.md §5 明写
 * 「生活技能……没读完」，没有任何可信的采集工具 / 专精数值，故这里按玩法定：
 *   1. 一把工具只认一个档位（能采的最高带），档位随外出递进；
 *   2. 工具同时给「每次采集的额外件数」，让换工具在旧带也有收益；
 *   3. 门槛等级与档位错开（1/4/8/12），避免「拿到工具当天就能横扫四带」。
 *
 * 纯数据 + 纯函数，不进协议 / 不进存档：工具 id 与等级都是玩家状态里已有的东西，
 * 两端各算各的。判据来自 gather.ts 的采集区间与 gatherTier.ts 的档位，没另抄一份数字。
 */

export type GatherToolId = 'zhulian' | 'tiegao' | 'yuchan' | 'xuantiegao'

export interface GatherTool {
  id: GatherToolId
  /** ⚠ demo 自创：工具名取常见农具，不认作官方道具 */
  name: string
  /** 能采的最高档位（1~4），与 gatherTier 的带一一对应 */
  tier: number
  /** 拿得动所需的生活职业等级 */
  level: number
  /** 每次采集额外件数 */
  bonus: number
  /** 给顾问页读的一句话说明 */
  desc: string
}

/** 四把工具，档位 1..4、门槛 1/4/8/12、加成 0..3 —— 一条线递进 */
export const GATHER_TOOLS: readonly GatherTool[] = [
  { id: 'zhulian', name: '竹镰', tier: 1, level: 1, bonus: 0, desc: '竹林里随手削的镰刀，只能采一档' },
  { id: 'tiegao', name: '铁镐', tier: 2, level: 4, bonus: 1, desc: '铁匠打的镐，能刨开溪谷的硬土' },
  { id: 'yuchan', name: '玉铲', tier: 3, level: 8, bonus: 2, desc: '玉柄铲，古迹的残玉非它不起' },
  { id: 'xuantiegao', name: '玄铁镐', tier: 4, level: 12, bonus: 3, desc: '玄铁重镐，乱石岗的赤铁矿才撬得动' },
]

const BY_ID = new Map<string, GatherTool>(GATHER_TOOLS.map((t) => [t.id, t]))

/** id 是不受信任的输入，先收窄再查表 */
export function isToolId(v: unknown): v is GatherToolId {
  return typeof v === 'string' && BY_ID.has(v)
}

export function toolOf(id: unknown): GatherTool | null {
  return isToolId(id) ? BY_ID.get(id)! : null
}

/** 工具的档位；查不到返回 0（表示「没有档位」） */
export function toolTierOf(id: unknown): number {
  const t = toolOf(id)
  return t ? t.tier : 0
}

/** 工具档位够不够采这一档；档位必须是 1~4 的整数 */
export function canGatherTier(
  tool: GatherTool | null | undefined,
  nodeTier: unknown,
): boolean {
  if (!tool || typeof tool !== 'object') return false
  if (typeof nodeTier !== 'number' || !Number.isSafeInteger(nodeTier)) return false
  if (nodeTier < 1 || nodeTier > 4) return false
  return tool.tier >= nodeTier
}

/** 「拿这把工具能不能采这种东西」——档位来自 gatherTier 现算，不另存映射 */
export function canGather(toolId: unknown, item: unknown): boolean {
  if (typeof item !== 'string') return false
  return canGatherTier(toolOf(toolId), gatherTierOf(item as ItemId))
}

/** 等级够不够拿得动这把工具 */
export function canUseTool(
  tool: GatherTool | null | undefined,
  level: unknown,
): boolean {
  if (!tool || typeof tool !== 'object') return false
  if (typeof level !== 'number' || !Number.isSafeInteger(level) || level < 0) return false
  return level >= tool.level
}

/** 一次采集的区间中点，取自 gather.ts，不抄死 2 */
const BASE_AVG = (GATHER_MIN + GATHER_MAX) / 2

/**
 * 一次采集的期望件数 = 基础中点 + 工具加成 + floor(等级/5)。
 *
 * 工具加成与等级成长都是「每 5 级 +1」的整数台阶，没有浮点；
 * 坏等级（非安全整数 / 负数）按 0 级算，不抛错也不传播 NaN。
 * 这是期望值，不是随机结果 —— 给顾问页读「这一把大约几件」，实际掉落仍走采集那条路。
 */
export function gatherYieldOf(
  tool: GatherTool | null | undefined,
  level: unknown,
): number {
  const bonus = tool && typeof tool === 'object' && Number.isSafeInteger(tool.bonus)
    ? tool.bonus : 0
  const lv = Number.isSafeInteger(level) && (level as number) > 0 ? (level as number) : 0
  return BASE_AVG + bonus + Math.floor(lv / 5)
}
