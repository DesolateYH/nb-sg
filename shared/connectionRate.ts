/**
 * 连接压测报表的退化除法守门。
 *
 * measure-connection.mjs 用「总量 / 份数 / 窗口」算每客户端速率。bots=1 时
 * 「停止读取」那段的「其余人」恰好是 0 个，除以 0 立刻变 NaN；窗口没动、
 * 一个机器人都没连进来时同理。以前 toFixed 把 NaN 原样印进报表，脚本还 exit 0，
 * 于是「方案不填未经验证的数字」这条根本没被守住。
 *
 * 这里只守「除法退化」这一件事：份数/窗口非正或输入非有限时回退有限值；
 * 正常量级的除法逐位保持原语义，不引入通用求均值的浮点改写。
 * 纯函数、不依赖 DOM / 服务端 / 协议，压测脚本和单测共用同一份实现。
 */

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** 除法守门：分母非正、输入非有限或商溢出时回退给定值（默认 0）。 */
export function safeDiv(numerator: unknown, denominator: unknown, fallback = 0): number {
  const fb = isNum(fallback) ? fallback : 0
  if (!isNum(numerator) || !isNum(denominator) || denominator <= 0) return fb
  const q = numerator / denominator
  return isNum(q) ? q : fb
}

/** 报表数值文本：非有限读数为缺失，默认给占位符而不是印 NaN / Infinity。 */
export function rateText(v: unknown, digits = 1, missing = '—'): string {
  return isNum(v) ? v.toFixed(digits) : missing
}
