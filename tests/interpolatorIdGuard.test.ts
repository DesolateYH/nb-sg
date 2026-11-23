import { describe, it, expect } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface E { id: string; x: number; y: number }

describe('插值缓冲的实体 id 守门', () => {
  it('缺 id / 空 id 的实体不入缓冲，不给按 id 的 Map 反查制造碰撞', () => {
    const itp = new Interpolator<E>()
    itp.push(0, [
      { id: '', x: 1, y: 1 },
      { id: 'ok', x: 2, y: 2 },
    ] as unknown as E[])
    const got = itp.sample(0)
    expect(got).toEqual([{ id: 'ok', x: 2, y: 2 }])
  })

  it('合法实体逐位保留，插入时仍会拷一份', () => {
    const itp = new Interpolator<E>()
    const e = { id: 'a', x: 1, y: 2 }
    itp.push(0, [e])
    e.x = 999
    expect(itp.sample(0)).toEqual([{ id: 'a', x: 1, y: 2 }])
  })
})
