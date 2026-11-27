/**
 * 图鉴进度读数：复用 codexProgress 的点亮口径，坏输入当全灭。
 */
import { codexProgress } from '../codexProgress'

export function codexAdvice(input: unknown) {
  const p = codexProgress(input as never)
  return { ...p, text: `图鉴 ${p.lit}/${p.total} · ${p.percent}%` }
}
