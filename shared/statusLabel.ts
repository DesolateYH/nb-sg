/**
 * 异常说明一行（纯派生，中文文案）。
 *
 * 招式的 applies 只有 id、时长与强度，玩家读不出「mag 0.5」是什么意思。
 * 这里按 StatusDef.effect 把强度翻译成玩家能读的话：持续伤害写每跳伤害，
 * 移速与增减伤写百分比，其余只写名字与时长。读法与 shared/status.ts 的
 * 实际结算一致（dot 每跳 = mag，乘数 <1 为减、>1 为增）。
 */
import { STATUSES, type StatusApply } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)
const fmt = (v: number): string => String(Number(v.toFixed(1)))

/** 乘数转百分比文案：0.5 → 「−50%」，1.15 → 「+15%」 */
function pctText(mul: number): string {
  const p = Math.round(Math.abs(mul - 1) * 100)
  return mul < 1 ? `−${p}%` : `+${p}%`
}

/** 一条 applies 的玩家可读说明。未知状态 id 返回空串 */
export function applyLabelOf(a: StatusApply): string {
  if (!a || typeof a !== 'object' || !hasOwn(STATUSES, a.id)) return ''
  const def = STATUSES[a.id]
  const head = `${def.name} ${fmt(a.duration)} 秒`
  const mag = typeof a.mag === 'number' && Number.isFinite(a.mag) ? a.mag : 1
  switch (def.effect) {
    case 'dot':
      return `${head}，每 ${def.interval ?? 0} 秒 ${mag} 点伤害`
    case 'moveMul':
      return `${head}，移速 ${pctText(mag)}`
    case 'dmgTakenMul':
      return `${head}，受伤 ${pctText(mag)}`
    default:
      return head
  }
}
