import { describe, it, expect } from 'vitest'
import { giftResponse, LIKED_GIFTS } from '../shared/world/npcGift'

describe('npcGift — NPC 赠礼回应', () => {
  it('三名 NPC 各有偏好的礼物', () => {
    expect(Object.keys(LIKED_GIFTS).sort()).toEqual(['huolang', 'tiejiang', 'xuanshangpai'])
    for (const id of Object.keys(LIKED_GIFTS)) expect(LIKED_GIFTS[id].length).toBeGreaterThan(0)
  })

  it('投其所好被接受，不喜欢的被婉拒', () => {
    const yes = giftResponse('huolang', 'zhusun', 'stranger')
    const no = giftResponse('huolang', 'chitiekuang', 'stranger')
    expect(yes.accepted).toBe(true)
    expect(yes.text.length).toBeGreaterThan(0)
    expect(no.accepted).toBe(false)
    expect(no.text.length).toBeGreaterThan(0)
  })

  it('信赖档连不喜欢的礼物也收下，措辞不同', () => {
    const trusted = giftResponse('huolang', 'chitiekuang', 'trusted')
    expect(trusted.accepted).toBe(true)
    expect(trusted.text).not.toBe(giftResponse('huolang', 'chitiekuang', 'stranger').text)
  })

  it('未知 NPC / 未知物品 / 原型键安全处理', () => {
    expect(giftResponse('nope', 'zhusun', 'stranger').accepted).toBe(false)
    expect(giftResponse('toString', 'zhusun', 'stranger').text).toBe('')
    expect(giftResponse('huolang', 'nope', 'stranger').accepted).toBe(false)
    expect(giftResponse('huolang', 'toString', 'stranger').accepted).toBe(false)
    expect(giftResponse('huolang', 'zhusun', 'nope').accepted).toBe(false)
  })
})
