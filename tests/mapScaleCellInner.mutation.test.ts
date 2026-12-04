import { describe, expect, it } from 'vitest'
import { cellInnerText } from '../client/ui/mapScaleCellInner'

// 变异硬化：末列格的格内偏移与越界坐标的边缘夹取。地图 9600 宽、格 1200，共 8 列。
describe('mapScaleCellInner 变异硬化', () => {
  it('末列格中心落在格内中间三分档，不被格号夹取错位到前一格', () => {
    // x=8999 在第 7 列（8400..9599）中间三分档，y=200 在第 0 行上三分档 → 北边
    expect(cellInnerText(8999, 200)).toBe('格内北边')
  })

  it('越过东边界的坐标夹回末列，格内偏移夹到最东一档', () => {
    expect(cellInnerText(9700, 200)).toBe('格内东北角')
  })
})
