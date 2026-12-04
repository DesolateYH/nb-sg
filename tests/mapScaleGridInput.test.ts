import { describe, expect, it } from 'vitest'
import { parseGridInput } from '../client/ui/mapScaleGridInput'
import { gridCenter, gridRef } from '../client/ui/mapScaleGrid'

describe('parseGridInput — 玩家手打的格号规整成标准格号', () => {
  it('大小写、前后空白、字母与数字之间的空格都容忍，规整为 X# 形式', () => {
    expect(parseGridInput('b4')).toBe('B4')
    expect(parseGridInput('  h8 ')).toBe('H8')
    expect(parseGridInput('B 4')).toBe('B4')
  })

  it('格号超出 A-H / 1-8 的返回 null', () => {
    expect(parseGridInput('I1')).toBeNull()
    expect(parseGridInput('A9')).toBeNull()
    expect(parseGridInput('A0')).toBeNull()
    expect(parseGridInput('A10')).toBeNull()
  })

  it('格式不对（缺字母、多字符、纯数字）与非字符串返回 null', () => {
    expect(parseGridInput('')).toBeNull()
    expect(parseGridInput('4')).toBeNull()
    expect(parseGridInput('B')).toBeNull()
    expect(parseGridInput('B4 东')).toBeNull()
    expect(parseGridInput(42)).toBeNull()
    expect(parseGridInput(undefined)).toBeNull()
  })

  it('规整结果可直接反查中心点，且所有合法格号往返一致', () => {
    for (const col of 'ABCDEFGH') {
      for (let row = 1; row <= 8; row++) {
        const typed = `${col.toLowerCase()} ${row}`
        const ref = parseGridInput(typed)
        expect(ref).toBe(`${col}${row}`)
        const c = gridCenter(ref)
        expect(c).not.toBeNull()
        expect(gridRef(c!.x, c!.y)).toBe(ref)
      }
    }
  })
})
