import { describe, it, expect, vi, afterEach } from 'vitest'
import { drawMinimapBlips, type MiniBlip } from '../client/render/minimap'

afterEach(() => vi.restoreAllMocks())

function fakeG() {
  return {
    clear: vi.fn(), fillStyle: vi.fn(), fillRect: vi.fn(),
    lineStyle: vi.fn(), lineBetween: vi.fn(), fillCircle: vi.fn(),
    strokeCircle: vi.fn(), fillEllipse: vi.fn(), strokeEllipse: vi.fn(),
  }
}
const rect = { x: 0, y: 0, w: 200, h: 120 }
const b = (kind: MiniBlip['kind'], x = 100, y = 100): MiniBlip =>
  ({ kind, x, y } as MiniBlip)

describe('drawMinimapBlips 不二次全表 find', () => {
  it('在主循环里捕获 self，不再调用 Array.find', () => {
    const g = fakeG()
    const find = vi.spyOn(Array.prototype, 'find')
    drawMinimapBlips(g as never, rect, [b('mob', 10, 10), b('self', 50, 50), b('drop', 20, 20)])
    expect(find).not.toHaveBeenCalled()
    expect(g.fillCircle).toHaveBeenCalled()
  })

  it('没有 self 时仍正常画其它 blip，也不抛错', () => {
    const g = fakeG()
    const find = vi.spyOn(Array.prototype, 'find')
    drawMinimapBlips(g as never, rect, [b('mob', 10, 10)])
    expect(find).not.toHaveBeenCalled()
    expect(g.fillCircle).toHaveBeenCalled()
  })
})
