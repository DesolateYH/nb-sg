/**
 * 战力档位与对比文案。阈值全部 demo 自创，与 gearScoreTier 的装备档位不是一个量纲。
 */
const TIERS = [
  { min: 0, name: '初窥' },
  { min: 50, name: '入门' },
  { min: 200, name: '熟练' },
  { min: 800, name: '精进' },
  { min: 2000, name: '登峰' },
]

/** 非有限 / 负数返回「未知」 */
export function powerTier(power: unknown): string {
  if (typeof power !== 'number' || !Number.isFinite(power) || power < 0) return '未知'
  let name = TIERS[0].name
  for (const t of TIERS) if (power >= t.min) name = t.name
  return name
}

/** 非有限输入或溢出差值返回空串；差值四舍五入到整数 */
export function powerCompare(a: unknown, b: unknown): string {
  if (typeof a !== 'number' || typeof b !== 'number' || !Number.isFinite(a) || !Number.isFinite(b)) return ''
  const d = a - b
  // 两端都有限也可能相减溢出（1e308 - (-1e308)），此时四舍五入只会得到 Infinity。
  if (!Number.isFinite(d)) return ''
  if (Math.abs(d) < 1e-9) return '实力相当'
  return d > 0 ? `领先 ${Math.round(d)} 点战力` : `落后 ${Math.round(-d)} 点战力`
}
