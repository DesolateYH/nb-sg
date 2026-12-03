import type { StatusNet } from '../../shared/protocol'
import { STATUSES } from '../../shared/status'

/**
 * 人物页「当前状态」的每一行。**纯函数**，从状态目录现算，名字与效果说明
 * 不写第二份（和 skillInfo.ts 同一条规矩）。
 *
 * 原来这段在 Menu 里裸读 `STATUSES[s.id]`：滚动发布时服务端挂了本地状态表
 * 还没有的 id，读 `STATUSES[id].effect` 会抛，把整页打白。这里先按已知 id
 * 过滤，未知状态按「不认识的不显示」处理（和 statusIcons.iconRow 一致）。
 * 剩余时间坏读数也不再印出 NaN / Infinity。
 */
export interface StatusRow {
  name: string
  /** 剩余秒数，例如 "3.3s"；坏读数用 "—" */
  remain: string
  desc: string
  /** 有利状态压暗显示 */
  off: boolean
}

export function statusRows(list: StatusNet[] | null | undefined): StatusRow[] {
  if (!Array.isArray(list)) return []
  const out: StatusRow[] = []
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    const def = STATUSES[s.id]
    const remain = Number.isFinite(s.remain) ? `${Math.max(0, s.remain).toFixed(1)}s` : '—'
    const mag = Number.isFinite(s.mag) ? s.mag : 0
    // 层数为 NaN/±Infinity 时按 0 层显示；其它输入原样保留
    const stacks = typeof s.stacks === 'number' && !Number.isFinite(s.stacks) ? 0 : s.stacks
    let desc: string
    switch (def.effect) {
      case 'dot': desc = `每 ${def.interval} 秒 −${mag}`; break
      case 'regen': desc = `每 ${def.interval} 秒 +${mag}`; break
      case 'moveMul': desc = `移速 ×${mag}`; break
      case 'actionBlock': desc = '无法行动'; break
      case 'dmgTakenMul': desc = `受伤 ×${mag}`; break
      case 'healTakenMul': desc = `受治疗 ×${mag}（${stacks} 层）`; break
      case 'attrDown': desc = `${(def.attrs ?? []).join('/')} −${mag}`; break
      case 'dmgDealtMul': desc = `造成伤害 ×${mag}（${stacks} 层）`; break
      case 'absorb': desc = `剩余可吸收 ${mag}`; break
      case 'accuracyDown': desc = `命中 ${mag} 点`; break
      case 'accuracyUp': desc = `命中 +${mag} 点`; break
      case 'evasionUp': desc = `回避 +${mag} 点`; break
      case 'reflect': desc = `反弹所受伤害 ${Math.round(mag * 100)}%`; break
      case 'defenseDown': desc = `防御 −${mag} 点`; break
      case 'controlImmune': desc = '免疫控制与减速'; break
      case 'statusResist': desc = `异常时长 −${Math.round(mag * 100)}%`; break
      case 'taunt': desc = '敌人强制锁定自己'; break
    }
    out.push({ name: def.name, remain, desc, off: !def.harmful })
  }
  return out
}
