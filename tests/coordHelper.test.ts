import { describe, it, expect } from 'vitest'
import { parseCoord, parseCoordList, parseDrag, parseViewport } from '../scripts/lib/coord.mjs'

describe('parseViewport（截图脚本视口参数纯解析）', () => {
  it('W x H 正整数，x 小写', () => {
    expect(parseViewport('390x844')).toEqual({ w: 390, h: 844 })
  })
  it.each(['', '390', '390X844', '390x', '0x844', '390xNaN', '390x844x1'])('非法视口 %s 报错', (v) => {
    expect(() => parseViewport(v, 'viewport')).toThrow(/--viewport.*390x844/)
  })
})

describe('parseCoord（截图脚本坐标参数纯解析）', () => {
  it('合法坐标返回数值，允许空白', () => {
    expect(parseCoord('2400,1800', 'at')).toEqual({ x: 2400, y: 1800 })
    expect(parseCoord(' 1 , -2 ', 'at')).toEqual({ x: 1, y: -2 })
  })

  it.each(['', 'abc', '1', '1,', ',2', '1,2,3', '1,NaN', '1,Infinity'])(
    '非法坐标 %s 报出带 flag 的可读错误', (v) => {
      expect(() => parseCoord(v, 'at', '2400,2400')).toThrow(/--at 形如 2400,2400/)
    })

  it('parseCoordList 支持分号分隔的多组坐标，空段报错', () => {
    expect(parseCoordList('320,700;400,600', 'tap')).toEqual([
      { x: 320, y: 700 }, { x: 400, y: 600 },
    ])
    expect(() => parseCoordList('320,700;', 'tap')).toThrow(/--tap/)
    expect(() => parseCoordList('', 'tap')).toThrow(/--tap/)
  })

  it('parseDrag 要四个数，少一个就报错', () => {
    expect(parseDrag('70,700,140,700')).toEqual({ x0: 70, y0: 700, x1: 140, y1: 700 })
    expect(() => parseDrag('70,700,140')).toThrow(/--drag.*x0,y0,x1,y1/)
  })
})
