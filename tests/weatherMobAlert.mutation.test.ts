import { describe, expect, it } from 'vitest'
import { weatherMobAlert } from '../shared/weatherMobAlert'

describe('天气怪物警觉文案变异硬化（weatherMobAlert）', () => {
  it('四种天气的文案字面值被钉住', () => {
    expect(weatherMobAlert('clear')).toBe('视野开阔，怪看得见你')
    expect(weatherMobAlert('rain')).toBe('雨声盖住脚步，怪更难察觉')
    expect(weatherMobAlert('fog')).toBe('雾里视线差，贴近才会被发现')
    expect(weatherMobAlert('dust')).toBe('扬尘遮蔽，怪的警觉略降')
  })

  it('原型链键（toString / constructor / __proto__）退化成晴天文案，不返回函数', () => {
    const calm = weatherMobAlert('clear')
    for (const key of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(weatherMobAlert(key as never), key).toBe(calm)
    }
  })

  it('非字符串输入（数字、空串）退化成晴天文案', () => {
    const calm = weatherMobAlert('clear')
    expect(weatherMobAlert(42 as never)).toBe(calm)
    expect(weatherMobAlert('' as never)).toBe(calm)
    // 能被强转成 'rain' 的对象/数组也不算天气：必须按类型先挡掉
    expect(weatherMobAlert({ toString: () => 'rain' } as never)).toBe(calm)
    expect(weatherMobAlert(['rain'] as never)).toBe(calm)
  })
})
