import { describe, expect, it } from 'vitest'
import { pavingAudit } from '../client/ui/pavingAudit'

// 变异硬化：审计默认输入的步数与石数（40 / 110）须按规格钉住，并且零石数时散石行必须报红。
// 审计里大量条件只针对真实布局的常量（半径公式等），在默认输入下与变异等价，故只钉有输入依赖的行。
describe('pavingAudit 变异硬化', () => {
  it('默认输入的轮廓步数为 40、石数为 110（两行读数按规格）', () => {
    const report = pavingAudit()
    const shape = report.rows.find((r) => r.name === 'outline-shape')
    const scatter = report.rows.find((r) => r.name === 'scatter-seed')
    expect(shape?.detail).toBe('count=40 wanted=40')
    expect(scatter?.detail).toBe('count=110 wanted=110')
  })

  it('石数为 0 时散石行报红（至少要有一块石头）', () => {
    const report = pavingAudit({ steps: 40, cx: 4800, cy: 4800, stoneCount: 0, seed: 7 })
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('scatter-seed'))).toBe(true)
  })
})
