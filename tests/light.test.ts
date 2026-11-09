import { describe, it, expect } from 'vitest'
import {
  AMBIENT, SHADOW_X, SHADOW_Y, SUN_X, SUN_Y,
  litColor, litOf, mix, shade, shadowOffset,
} from '../client/render/light'

/** 取出三个通道，断言明暗关系时比比较十六进制数直观 */
function ch(c: number): [number, number, number] {
  return [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff]
}

describe('光向', () => {
  it('是单位向量 —— litOf 的点积才有 0..1 的意义', () => {
    expect(Math.hypot(SUN_X, SUN_Y)).toBeCloseTo(1, 3)
  })

  it('指向屏幕左上方', () => {
    expect(SUN_X).toBeLessThan(0)
    expect(SUN_Y).toBeLessThan(0)
  })

  it('横向分量小于纵向 —— 俯视角下顶面该明显比侧面亮', () => {
    expect(Math.abs(SUN_X)).toBeLessThan(Math.abs(SUN_Y))
  })

  it('影子方向与光正好反着', () => {
    expect(SHADOW_X).toBeCloseTo(-SUN_X, 6)
    expect(SHADOW_Y).toBeCloseTo(-SUN_Y, 6)
  })
})

describe('shade', () => {
  it('k < 1 压暗，k > 1 提亮', () => {
    expect(shade(0x808080, 0.5)).toBe(0x404040)
    expect(shade(0x404040, 2)).toBe(0x808080)
  })

  it('不会溢出到别的通道 —— 每个通道各自夹在 0..255', () => {
    expect(shade(0xffffff, 4)).toBe(0xffffff)
    expect(shade(0x102030, -3)).toBe(0x000000)
  })

  it('k = 1 是恒等', () => {
    expect(shade(0x4f7a3a, 1)).toBe(0x4f7a3a)
  })

  it('k 非有限时不产出黑 —— NaN 会把整个物件压成全黑', () => {
    expect(shade(0x4f7a3a, NaN)).toBe(0x4f7a3a)
  })
})

describe('mix', () => {
  it('两端取原色', () => {
    expect(mix(0x112233, 0xffffff, 0)).toBe(0x112233)
    expect(mix(0x112233, 0xffffff, 1)).toBe(0xffffff)
  })

  it('中点是逐通道平均', () => {
    expect(mix(0x000000, 0xffffff, 0.5)).toBe(0x808080)
  })

  it('t 超出 0..1 被夹住 —— 闪白强度算错时不该翻色', () => {
    expect(mix(0x112233, 0xffffff, 2)).toBe(0xffffff)
    expect(mix(0x112233, 0xffffff, -1)).toBe(0x112233)
  })

  it('t 非有限不产出黑 —— NaN 按不混合处理', () => {
    expect(mix(0x112233, 0xffffff, NaN)).toBe(0x112233)
    expect(mix(0x112233, 0xffffff, Infinity)).toBe(0xffffff)
    expect(mix(0x112233, 0xffffff, -Infinity)).toBe(0x112233)
  })
})

describe('litOf', () => {
  it('正对光的面最亮，取 1', () => {
    expect(litOf(SUN_X, SUN_Y)).toBeCloseTo(1, 6)
  })

  it('背光的面只剩环境光', () => {
    expect(litOf(-SUN_X, -SUN_Y)).toBeCloseTo(AMBIENT, 6)
  })

  it('侧面（与光垂直）也只剩环境光 —— 余弦夹到 0，不允许负光', () => {
    expect(litOf(-SUN_Y, SUN_X)).toBeCloseTo(AMBIENT, 6)
  })

  it('零向量当顶面处理，取满亮 —— 平铺在地上的面最常见', () => {
    expect(litOf(0, 0)).toBe(1)
  })

  it('法线非有限当顶面处理 —— NaN 会让整片亮度变成 NaN', () => {
    expect(litOf(NaN, 0)).toBe(1)
    expect(litOf(0, NaN)).toBe(1)
    expect(litOf(Infinity, 0)).toBe(1)
  })

  it('与向量长度无关，只看方向', () => {
    expect(litOf(SUN_X * 37, SUN_Y * 37)).toBeCloseTo(litOf(SUN_X, SUN_Y), 6)
  })

  it('永远落在 AMBIENT..1 之间', () => {
    for (let a = 0; a < Math.PI * 2; a += 0.13) {
      const v = litOf(Math.cos(a), Math.sin(a))
      expect(v).toBeGreaterThanOrEqual(AMBIENT - 1e-9)
      expect(v).toBeLessThanOrEqual(1 + 1e-9)
    }
  })
})

describe('litColor', () => {
  it('受光面比背光面亮 —— 这是读出体积的唯一线索', () => {
    const base = 0x7c7669
    const front = ch(litColor(base, SUN_X, SUN_Y))
    const back = ch(litColor(base, -SUN_X, -SUN_Y))
    for (let i = 0; i < 3; i++) expect(front[i]).toBeGreaterThan(back[i])
  })

  it('contrast 越大明暗跨度越大', () => {
    const base = 0x7c7669
    const soft = ch(litColor(base, -SUN_X, -SUN_Y, 0.2))[0]
    const hard = ch(litColor(base, -SUN_X, -SUN_Y, 0.6))[0]
    expect(hard).toBeLessThan(soft)
  })

  it('contrast = 0 时不改色', () => {
    expect(litColor(0x4f7a3a, -SUN_X, -SUN_Y, 0)).toBe(0x4f7a3a)
  })

  it('contrast 非有限时按默认 0.4 —— NaN 会让颜色变成黑', () => {
    expect(litColor(0x4f7a3a, -SUN_X, -SUN_Y, NaN))
      .toBe(litColor(0x4f7a3a, -SUN_X, -SUN_Y, 0.4))
  })

  it('contrast 夹在 0..1 —— 超过 1 与 1 同色，负数也不翻明暗', () => {
    expect(litColor(0x4f7a3a, -SUN_X, -SUN_Y, 2))
      .toBe(litColor(0x4f7a3a, -SUN_X, -SUN_Y, 1))
    expect(litColor(0x4f7a3a, -SUN_X, -SUN_Y, -1)).toBe(0x4f7a3a)
  })

  it('背光面不会压到全黑 —— 全黑会把物体切成两半', () => {
    const [r, g, b] = ch(litColor(0x7c7669, -SUN_X, -SUN_Y, 0.5))
    expect(r + g + b).toBeGreaterThan(60)
  })
})

describe('shadowOffset', () => {
  it('影子往光的反方向偏 —— 光在左上，影子就在右下', () => {
    const { dx, dy } = shadowOffset(60)
    expect(dx).toBeGreaterThan(0)
    expect(dy).toBeGreaterThan(0)
  })

  it('越高的东西影子偏得越远', () => {
    expect(shadowOffset(80).dx).toBeGreaterThan(shadowOffset(20).dx)
  })

  it('高 0 就没有偏移', () => {
    expect(shadowOffset(0)).toEqual({ dx: 0, dy: 0 })
  })

  it('纵向被压过 —— 影子躺在已经压过 Y_SCALE 的地面上', () => {
    const { dx, dy } = shadowOffset(100)
    // 影子的斜率必须比光向本身平：没压的话 dy/dx 就等于 SHADOW_Y/SHADOW_X
    expect(dy / dx).toBeLessThan(SHADOW_Y / SHADOW_X)
  })

  it('影子长度控制在物体高度的一半以内 —— 再长就满地黑尾巴', () => {
    const { dx, dy } = shadowOffset(80)
    expect(Math.hypot(dx, dy)).toBeLessThan(80 * 0.5)
  })

  it('高度非有限或负数时没有偏移 —— NaN 会把影子画到 NaN 处', () => {
    expect(shadowOffset(NaN)).toEqual({ dx: 0, dy: 0 })
    expect(shadowOffset(Infinity)).toEqual({ dx: 0, dy: 0 })
    expect(shadowOffset(-50)).toEqual({ dx: 0, dy: 0 })
  })
})
