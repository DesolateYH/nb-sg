import { describe, it, expect } from 'vitest'
import { argAudit } from '../scripts/lib/argAudit.mjs'

describe('argAudit 跨函数不变量审计', () => {
  it('默认确定性抽查通过全部参数不变量', () => {
    const a = argAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.runs).toBeGreaterThan(0)
  })

  it('runs 守门：0/负数/小数/非数字归 0，超大数封顶 1000', () => {
    expect(argAudit(0).runs).toBe(0)
    expect(argAudit(-5).runs).toBe(0)
    expect(argAudit(2.5).runs).toBe(0)
    expect(argAudit(NaN).runs).toBe(0)
    expect(argAudit('20' as unknown as number).runs).toBe(0)
    expect(argAudit(1e9).runs).toBe(1000)
  })

  it('确定性：同种子两次逐字段相同，不被调用顺序带偏', () => {
    const a = argAudit(40)
    argAudit(200)
    const b = argAudit(40)
    expect(a).toEqual(b)
    expect(argAudit()).toEqual(argAudit())
  })
})
