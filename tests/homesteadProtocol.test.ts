import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'

const send = (o: unknown): ReturnType<typeof parseClientMsg> =>
  parseClientMsg(JSON.stringify(o))

describe('家园协议 · 上行', () => {
  it('四个动作原样通过', () => {
    expect(send({ t: 'homesteadPlace', id: 'zhuzhai', gx: 4, gy: 4 }))
      .toEqual({ t: 'homesteadPlace', id: 'zhuzhai', gx: 4, gy: 4 })
    expect(send({ t: 'homesteadUpgrade', gx: 4, gy: 4 }))
      .toEqual({ t: 'homesteadUpgrade', gx: 4, gy: 4 })
    expect(send({ t: 'homesteadRemove', gx: 4, gy: 4 }))
      .toEqual({ t: 'homesteadRemove', gx: 4, gy: 4 })
    expect(send({ t: 'homesteadExpand' })).toEqual({ t: 'homesteadExpand' })
  })

  it('建筑 id 收窄到目录，原型键与未知 id 一律拒收', () => {
    for (const id of ['toString', 'constructor', '__proto__', 'nope', 42, null]) {
      expect(send({ t: 'homesteadPlace', id, gx: 4, gy: 4 })).toBeNull()
    }
  })

  it('坐标必须是安全整数', () => {
    const base = { t: 'homesteadPlace', id: 'zhuzhai' }
    expect(send({ ...base, gx: 1.5, gy: 4 })).toBeNull()
    expect(send({ ...base, gx: NaN, gy: 4 })).toBeNull() // JSON 里变 null
    expect(send({ ...base, gx: '4', gy: 4 })).toBeNull()
    expect(send({ ...base, gx: 4 })).toBeNull()
    expect(send({ t: 'homesteadUpgrade', gx: 4, gy: Infinity })).toBeNull()
    expect(send({ t: 'homesteadRemove', gx: 4, gy: 'a' })).toBeNull()
  })

  it('未知 t 照旧拒收', () => {
    expect(send({ t: 'homesteadTeleport', gx: 1, gy: 1 })).toBeNull()
    expect(send({ t: 'homesteadExpand', extra: 1 })).toEqual({ t: 'homesteadExpand' })
  })
})
