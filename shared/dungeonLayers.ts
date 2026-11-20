import { dungeonOf, type DungeonId } from './dungeon'

/**
 * 秘境分层。
 *
 * 一张副本（shared/dungeon）的 layers 字段只说「有几层」，没说「越深会怎样」。
 * 分层规则补上这条纵轴：每深一层怪更硬、奖励更高、推荐等级抬两级，走到
 * 最后一层就 exit。全部从层号现算的纯乘数，两端查同一套公式，不进协议存档。
 *
 * ⚠ 步长 / 推荐等级增量 demo 自创。官方数值只认 qq-sanguo-official-data.md。
 */

/** 每深一层怪血 +25% */
const HP_STEP = 0.25
/** 每深一层奖励 +30% —— 比怪血涨得快，深层才值得冒险 */
const REWARD_STEP = 0.3
/** 每深一层推荐等级 +2 */
const LEVEL_STEP = 2

const CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

/** 层数上限。真实副本最多 3 层，99 已远超任何合理值；夹住它防溢出 */
const MAX_LAYER = 99

/** 层号只认 1~MAX_LAYER 的有限整数；坏值回落到 1（表层） */
function cleanLayer(layer: number): number {
  if (!Number.isFinite(layer) || layer < 1) return 1
  return Math.min(MAX_LAYER, Math.floor(layer))
}

export function layerName(layer: number): string {
  if (!Number.isInteger(layer) || layer < 1) return ''
  const n = cleanLayer(layer)
  return `第${CN_NUM[n] ?? String(n)}层`
}

/** 第 N 层的怪血倍率（表层 1）；坏层号给表层 */
export function layerHpMul(layer: number): number {
  return 1 + (cleanLayer(layer) - 1) * HP_STEP
}

/** 第 N 层的奖励倍率（表层 1）；坏层号给表层 */
export function layerRewardMul(layer: number): number {
  return 1 + (cleanLayer(layer) - 1) * REWARD_STEP
}

/** 第 N 层的推荐等级：入口等级 + (N-1)*2；坏入口等级按 0 起算 */
export function layerEntryLevel(entryLevel: number, layer: number): number {
  const base = Number.isFinite(entryLevel) && entryLevel > 0 ? Math.floor(entryLevel) : 0
  return base + (cleanLayer(layer) - 1) * LEVEL_STEP
}

/**
 * 下一层。末层返回 0 表示「这张副本走完了」；坏副本同样给 0，
 * 免得 UI 把未知副本画成还能继续深入。
 */
export function nextLayer(id: DungeonId, layer: number): number {
  const def = dungeonOf(id)
  if (def === null) return 0
  const cur = cleanLayer(layer)
  return cur >= def.layers ? 0 : cur + 1
}
