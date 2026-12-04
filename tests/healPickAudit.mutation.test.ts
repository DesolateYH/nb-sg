import { describe, it, expect, vi, afterEach } from 'vitest'
import { bestHealPick } from '../shared/healPick'
import { healPickAudit } from '../shared/healPickAudit'

// 变异硬化：钉住审计本身会报出失配的两条路径（正向期望、倒序不变性）。
// bestHealPick 包一层 vi.fn，默认透传真实实现；个别用例替换成错误实现。
const { bestHealPick: realBestHealPick } = await vi.importActual<typeof import('../shared/healPick')>('../shared/healPick')

vi.mock('../shared/healPick', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../shared/healPick')>()
  return { ...mod, bestHealPick: vi.fn(mod.bestHealPick) }
})

describe('healPickAudit 变异硬化', () => {
  afterEach(() => {
    vi.mocked(bestHealPick).mockImplementation(realBestHealPick)
  })

  it('实现给出错误结果时，审计必须报出期望与实际的失配', () => {
    vi.mocked(bestHealPick).mockImplementation(() => 'wrong')
    const out = healPickAudit()
    expect(out.length).toBeGreaterThan(0)
    expect(out.some((s) => s.includes('期望') && s.includes('实际 wrong'))).toBe(true)
  })

  it('结果只依赖输入顺序时，审计必须报出倒序不变性失败', () => {
    // 取第一个候选的 id：正向结果与期望一致，倒序后必然失配。
    vi.mocked(bestHealPick).mockImplementation((ranks) => (ranks.length ? ranks[0].id : null))
    const out = healPickAudit()
    expect(out.some((s) => s.includes('倒序'))).toBe(true)
  })
})
