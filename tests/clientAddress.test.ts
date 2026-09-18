import { describe, it, expect } from 'vitest'
import {
  clientAddress, normalizeAddress, parseTrustedProxies,
} from '../server/infrastructure/clientAddress'

const NONE = parseTrustedProxies(undefined)

describe('可信来源地址：默认谁都不信', () => {
  it('没配代理时用直连地址，请求头一个字都不看', () => {
    expect(clientAddress({
      socketAddress: '198.51.100.9',
      headers: { 'x-real-ip': '203.0.113.1', 'x-forwarded-for': '203.0.113.2' },
      trustedProxies: NONE,
    })).toBe('198.51.100.9')
  })

  it('伪造的头换不来一个新身份 —— 换了头也还是同一个键', () => {
    const a = clientAddress({
      socketAddress: '198.51.100.9',
      headers: { 'x-forwarded-for': '1.1.1.1' },
      trustedProxies: NONE,
    })
    const b = clientAddress({
      socketAddress: '198.51.100.9',
      headers: { 'x-forwarded-for': '2.2.2.2' },
      trustedProxies: NONE,
    })
    // 不相等的话，每建一条连接换一个假头就能把建连频率闸整个绕开
    expect(a).toBe(b)
  })

  it('也顶不掉别人的配额：填别人的地址不影响自己的键', () => {
    expect(clientAddress({
      socketAddress: '198.51.100.9',
      headers: { 'x-real-ip': '203.0.113.5' },
      trustedProxies: NONE,
    })).not.toBe('203.0.113.5')
  })
})

describe('可信来源地址：配了代理之后', () => {
  const trusted = parseTrustedProxies('172.18.0.4, 127.0.0.1')

  it('直连地址在清单里才读 X-Real-IP', () => {
    expect(clientAddress({
      socketAddress: '172.18.0.4',
      headers: { 'x-real-ip': '203.0.113.1' },
      trustedProxies: trusted,
    })).toBe('203.0.113.1')
  })

  it('同一个头从别的地址送上来仍然不作数', () => {
    expect(clientAddress({
      socketAddress: '198.51.100.9',
      headers: { 'x-real-ip': '203.0.113.1' },
      trustedProxies: trusted,
    })).toBe('198.51.100.9')
  })

  it('没有 X-Real-IP 时取 X-Forwarded-For 的最后一段', () => {
    // 前面那几段是客户端自己写进来的，nginx 只在末尾追加它亲眼看到的地址
    expect(clientAddress({
      socketAddress: '172.18.0.4',
      headers: { 'x-forwarded-for': '9.9.9.9, 8.8.8.8, 203.0.113.7' },
      trustedProxies: trusted,
    })).toBe('203.0.113.7')
  })

  it('可信代理一个头都没设时退回直连地址，而不是退回空串', () => {
    // 空串会把所有这类连接并成同一个键，一个人就能把大家的配额用光
    expect(clientAddress({
      socketAddress: '172.18.0.4', headers: {}, trustedProxies: trusted,
    })).toBe('172.18.0.4')
  })
})

describe('地址规整', () => {
  it('IPv4-mapped 的写法与不带前缀的写法必须归一，否则代理清单永远匹配不上', () => {
    expect(normalizeAddress('::ffff:127.0.0.1')).toBe('127.0.0.1')
    expect(parseTrustedProxies('127.0.0.1').has(normalizeAddress('::ffff:127.0.0.1'))).toBe(true)
  })

  it('IPv6 原样保留', () => {
    expect(normalizeAddress('::1')).toBe('::1')
  })

  it('空配置得到空集合 = 谁都不信', () => {
    expect(parseTrustedProxies('').size).toBe(0)
    expect(parseTrustedProxies('  ,  ').size).toBe(0)
  })
})
