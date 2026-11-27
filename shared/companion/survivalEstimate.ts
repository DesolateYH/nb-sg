/**
 * 生存秒数：当前 HP 能扛多少秒的持续伤害。纯除法，坏输入退 0。
 * ⚠ 文案 demo 自创。
 */
export function survivalSeconds(hp: unknown, incomingDps: unknown): number {
  if (typeof hp !== 'number' || !Number.isFinite(hp) || hp <= 0) return 0
  if (typeof incomingDps !== 'number' || !Number.isFinite(incomingDps) || incomingDps <= 0) return 0
  const v = hp / incomingDps
  return Number.isFinite(v) ? Math.min(1e6, v) : 0
}

export function survivalText(hp: unknown, incomingDps: unknown): string {
  const s = survivalSeconds(hp, incomingDps)
  return s > 0 ? `约可撑 ${Math.round(s * 10) / 10} 秒` : '撑不住这一波'
}
