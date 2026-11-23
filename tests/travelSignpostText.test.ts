import { describe, it, expect } from 'vitest'
import { signpostText } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('路标文案 signpostText', () => {
  it('给出驿站名与相对玩家的方位、距离', () => {
    const w = waystationOf('xigu1')!
    const s = signpostText(w.id, w.x - 100, w.y)
    expect(s).toContain(w.name)
    expect(s.length).toBeGreaterThan(w.name.length)
  })

  it('站在驿站正东方时方位是「正西」（指向驿站）', () => {
    const w = waystationOf('xigu1')!
    const s = signpostText(w.id, w.x + 200, w.y)
    expect(s).toContain('正西')
  })

  it('距离为 0（站在碑前）时仍给出驿站名，不产空串', () => {
    const w = waystationOf('cun')!
    const s = signpostText(w.id, w.x, w.y)
    expect(s).toContain(w.name)
  })

  it('未知驿站 id 返回空串', () => {
    expect(signpostText('nope', 0, 0)).toBe('')
    expect(signpostText('__proto__', 0, 0)).toBe('')
  })

  it('非有限坐标返回空串，不产 NaN', () => {
    expect(signpostText('xigu1', NaN, 0)).toBe('')
    expect(signpostText('xigu1', 0, Infinity)).toBe('')
  })
})
