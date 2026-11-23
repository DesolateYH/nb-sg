import type { HudPrefs } from './hudPrefs'

/**
 * 设置页里那三行 HUD 开关的**纯数据**：键、标签、当前值。
 * 把「有哪些开关」和「每个开关怎么写」收在一处，设置页按它生成行，
 * 不手写三份 label —— 和 keyHints / statusInfo 同一条理由。
 *
 * demo 自创：官方没有这些开关。
 */
export interface ToggleRow {
  key: keyof HudPrefs
  label: string
  on: boolean
}

const ROWS: { key: keyof HudPrefs; label: string }[] = [
  { key: 'showDamage', label: '伤害统计' },
  { key: 'showParty', label: '队伍血条' },
  { key: 'showFps', label: '帧率显示' },
]

/** 从偏好对象生成三行；坏对象按全关处理，不让设置页读到 undefined 抛错 */
export function hudPrefsToggleRows(p: HudPrefs): ToggleRow[] {
  const src = p && typeof p === 'object' ? p : null
  return ROWS.map((r) => ({
    key: r.key,
    label: r.label,
    on: src === null ? false : src[r.key] === true,
  }))
}
