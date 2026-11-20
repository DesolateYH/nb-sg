import { describe, it, expect } from 'vitest'
import { petRenderSpecOf, PET_ELEMENT_COLOR } from '../shared/pet'

/** 纯数据外观规格：画法留给客户端代码审查 + scripts/shot.mjs，不动谷壁修复 */
describe('灵兽外观规格', () => {
  it('每个五行意象有不同配色，且配色表冻结', () => {
    const bodies = Object.values(PET_ELEMENT_COLOR).map((c) => c.body)
    expect(new Set(bodies).size).toBe(bodies.length)
    expect(Object.isFrozen(PET_ELEMENT_COLOR)).toBe(true)
    for (const c of Object.values(PET_ELEMENT_COLOR)) expect(Object.isFrozen(c)).toBe(true)
  })

  it('外观规格按种类与阶段派生，阶段越高体型越大', () => {
    const s1 = petRenderSpecOf('kun', 1)
    const s3 = petRenderSpecOf('kun', 3)
    expect(s1.label).toContain('灵鲲')
    expect(s1.body).toBe(PET_ELEMENT_COLOR.shui.body)
    expect(s3.radius).toBeGreaterThan(s1.radius)
    expect(s3.label).toContain('3')
    expect(Object.isFrozen(s1)).toBe(true)
  })

  it('阶段被夹在 [1,3]，非有限阶段按 1 阶处理', () => {
    expect(petRenderSpecOf('kun', 99)).toEqual(petRenderSpecOf('kun', 3))
    for (const st of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(petRenderSpecOf('kun', st)).toEqual(petRenderSpecOf('kun', 1))
    }
  })

  it('未知 id 返回全零不可见规格，上层据此跳过绘制', () => {
    expect(petRenderSpecOf('no-such-pet', 3)).toEqual({
      body: 0, accent: 0, radius: 0, label: '',
    })
  })
})
