/**
 * 连接压测报表的展示层。
 *
 * 只把 connectionRate 已有的有限读数拼成可读文案：不重新计算速率、不引入
 * 第二套标称值，坏读数一律显示占位符。压测脚本与单测共用同一份实现。
 */
import {
  NOMINAL_SNAP_HZ, rateDeviationPct, rateText, rateVerdict,
} from './connectionRate'

export interface SnapRow {
  label: string
  rate: string
  deviation: string
  verdict: string
}

/** 组装一行快照读数；缺失值不写成 0 条/s。 */
export function snapRow(label: string, rate: unknown): SnapRow {
  const dev = rateDeviationPct(rate)
  return {
    label,
    rate: `${rateText(rate)} 条/s`,
    deviation: dev === null ? '—' : `${dev > 0 ? '+' : ''}${dev.toFixed(1)}%`,
    verdict: rateVerdict(rate),
  }
}

/** 把一行渲染成报表文本。 */
export function renderSnapRow(row: SnapRow): string {
  return `${row.label}：${row.rate}（标称 ${NOMINAL_SNAP_HZ}，偏差 ${row.deviation}，${row.verdict}）`
}

/** 章节标题；人数/窗口坏掉时显示占位符，不把 NaN 拼进标题。 */
export function connectionSectionTitle(joined: unknown, windowSec: unknown): string {
  const n = typeof joined === 'number' && Number.isSafeInteger(joined) && joined >= 0 ? String(joined) : '—'
  const sec = typeof windowSec === 'number' && Number.isFinite(windowSec) && windowSec >= 0 ? String(windowSec) : '—'
  return `=== 2. 每客户端快照速率（${n} 人在房、窗口 ${sec}s）===`
}
