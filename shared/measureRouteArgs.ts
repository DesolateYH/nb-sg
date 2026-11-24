/**
 * measure-route.mjs 的 --only 参数解析。
 *
 * 单独成模块是为了让「缺 mode / 值缺失 / 格式多段」这类错误可以用纯函数测试，
 * 不必起一次 WebSocket 服务端。脚本仍只认同一套规则，这里不重复实现校验。
 */
import { CLASS_IDS, isClassId } from './classes'

export type OnlyMode = 'solo' | 'party'

export interface OnlySpec {
  cls: string
  level: number
  mode: OnlyMode
}

export type OnlyReason =
  | 'missing-value'
  | 'missing-mode'
  | 'bad-class'
  | 'bad-level'
  | 'bad-mode'
  | 'extra-part'

export type ParseOnlyResult =
  | { ok: true; spec: OnlySpec }
  | { ok: false; reason: OnlyReason }

/** 等级只认十进制正整数字面量：0x10 / +12 / 1e2 / 012 / 尾随空格都不算 */
const DECIMAL_INT = /^[1-9]\d*$/

function parseLevel(text: string): number | null {
  if (!DECIMAL_INT.test(text)) return null
  const n = Number(text)
  return Number.isSafeInteger(n) ? n : null
}

/** 解析 jianshi:12:solo。失败时给出**具体原因**，而不是一句笼统的格式提示 */
export function parseOnlySpec(value: unknown): ParseOnlyResult {
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, reason: 'missing-value' }
  }
  const parts = value.split(':')
  if (parts.length < 3) return { ok: false, reason: 'missing-mode' }
  if (parts.length > 3) return { ok: false, reason: 'extra-part' }
  const [cls, lv, mode] = parts
  // id 是不可信输入，走现成的类型守卫收窄；别把原型链键当成合法职业
  if (!isClassId(cls)) return { ok: false, reason: 'bad-class' }
  const level = parseLevel(lv)
  if (level === null) return { ok: false, reason: 'bad-level' }
  if (mode === '') return { ok: false, reason: 'missing-mode' }
  if (mode !== 'solo' && mode !== 'party') return { ok: false, reason: 'bad-mode' }
  return { ok: true, spec: { cls, level, mode } }
}

/** 把失败原因翻成人话；一律带 --only，便于从满屏日志里一眼定位 */
export function argErrorText(r: { ok: false; reason: OnlyReason }): string {
  switch (r.reason) {
    case 'missing-value':
      return '参数错误：--only 缺值，要写成 jianshi:12:solo'
    case 'missing-mode':
      return '参数错误：--only 缺 mode（第三段 solo|party 不能少），形如 jianshi:12:solo'
    case 'extra-part':
      return '参数错误：--only 只能三段：职业:等级:solo|party'
    case 'bad-class':
      return `参数错误：--only 的职业必须在 ${CLASS_IDS.join('/')} 之中`
    case 'bad-level':
      return '参数错误：--only 的等级必须是正整数'
    case 'bad-mode':
      return '参数错误：--only 的 mode 只能是 solo 或 party'
  }
}
