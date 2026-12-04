import { describe, expect, it } from 'vitest'
import type { Terrain } from '../shared/map'
import { zoneDangerStars, zoneDangerText } from '../shared/zoneDanger'

describe('地带危险星级变异硬化（zoneDanger）', () => {
  it('四带星级字面值被钉住：竹林 1、溪谷 2、古迹 3、乱石岗 4', () => {
    expect(zoneDangerStars('bamboo')).toBe(1)
    expect(zoneDangerStars('creek')).toBe(2)
    expect(zoneDangerStars('ruins')).toBe(3)
    expect(zoneDangerStars('scree')).toBe(4)
  })

  it('星级文案的实心与空心数量被钉住（总长 4）', () => {
    expect(zoneDangerText('bamboo')).toBe('★☆☆☆')
    expect(zoneDangerText('creek')).toBe('★★☆☆')
    expect(zoneDangerText('ruins')).toBe('★★★☆')
    expect(zoneDangerText('scree')).toBe('★★★★')
  })

  it('未知地带：0 星且文案为空串（不画出四颗空心星）', () => {
    expect(zoneDangerStars('nope' as Terrain)).toBe(0)
    expect(zoneDangerText('nope' as Terrain)).toBe('')
  })
})
