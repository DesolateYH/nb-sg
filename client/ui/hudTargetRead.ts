import { hpPercentText, targetLabel } from './hudLayout'

/**
 * 面板右下角「→ 目标」那行的完整读数：名字 + 目标剩余血量百分比。
 * **纯函数**，百分比与名字的写法都从 hudLayout 现取，不另写一份。
 *
 * 没有目标返回空串（调用方据此藏起这行）；血量读数坏了只留名字，
 * 不把 NaN 或 Infinity 印到屏幕上。
 */
export function targetReadout(name: string | null, hp: number, maxHp: number): string {
  const label = targetLabel(name)
  if (label === '') return ''
  const pct = hpPercentText(hp, maxHp)
  return pct === '' ? label : `${label} · ${pct}`
}
