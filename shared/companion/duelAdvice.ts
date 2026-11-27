/**
 * 切磋胜负预判：按战力比给三档结论。坏输入返回空串。
 */
export function duelAdvice(myPower: unknown, oppPower: unknown): string {
  if (typeof myPower !== 'number' || !Number.isFinite(myPower) || myPower < 0) return ''
  if (typeof oppPower !== 'number' || !Number.isFinite(oppPower) || oppPower < 0) return ''
  if (oppPower === 0) return myPower > 0 ? '优势' : '均势'
  const ratio = myPower / oppPower
  if (ratio >= 1.2) return '优势'
  if (ratio <= 0.8) return '劣势'
  return '均势'
}
