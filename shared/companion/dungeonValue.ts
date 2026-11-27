/**
 * 副本体量：层数 × 波数换算成「波」，再加入口等级权重。复用 DUNGEON_DEFS。
 */
export function dungeonValue(def: unknown): number {
  if (!def || typeof def !== 'object') return 0
  const o = def as Record<string, unknown>
  if (!Number.isSafeInteger(o.layers) || (o.layers as number) <= 0) return 0
  if (!Number.isSafeInteger(o.wavesPerLayer) || (o.wavesPerLayer as number) <= 0) return 0
  if (!Number.isSafeInteger(o.entryLevel) || (o.entryLevel as number) < 1) return 0
  const v = (o.layers as number) * (o.wavesPerLayer as number) * 10 + (o.entryLevel as number) * 3
  return Number.isSafeInteger(v) ? v : 0
}

export function dungeonValueText(def: unknown): string {
  const v = dungeonValue(def)
  return v > 0 ? `约 ${v / 10} 波 · 体量 ${v}` : ''
}
