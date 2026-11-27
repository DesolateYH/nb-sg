/**
 * 五铢流水：按收支两条流汇总，坏条目跳过，结果仍落在安全整数内。
 */
export interface WuzhuFlow { income: number; expense: number; net: number }
const ZERO: WuzhuFlow = { income: 0, expense: 0, net: 0 }

export function wuzhuFlow(entries: unknown): WuzhuFlow {
  if (!Array.isArray(entries)) return { ...ZERO }
  let income = 0, expense = 0
  for (const e of entries) {
    if (!e || typeof e !== 'object') continue
    const o = e as Record<string, unknown>
    if (o.kind !== 'in' && o.kind !== 'out') continue
    if (!Number.isSafeInteger(o.amount) || (o.amount as number) <= 0) continue
    if (o.kind === 'in') income += o.amount as number
    else expense += o.amount as number
  }
  if (!Number.isSafeInteger(income) || !Number.isSafeInteger(expense)) return { ...ZERO }
  return { income, expense, net: income - expense }
}

export function wuzhuFlowText(entries: unknown): string {
  const f = wuzhuFlow(entries)
  return `收 ${f.income} · 支 ${f.expense} · 净 ${f.net}`
}
