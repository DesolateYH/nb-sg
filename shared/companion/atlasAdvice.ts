/**
 * 九域图志总览：六栏计数现算成一行文案。
 */
import { grandAtlasCounts } from '../world/grandAtlas'

export function atlasAdvice() {
  const counts = grandAtlasCounts()
  return { counts, text: `九域图志 · ${counts.regions} 域 · ${counts.total} 处条目` }
}
