import { describe, it, expect } from 'vitest'
import { clientAddress, parseTrustedProxies } from '../server/infrastructure/clientAddress'

const trusted = parseTrustedProxies('172.16.0.1, 172.16.0.2, 127.0.0.1')

describe('多级可信代理下的 X-Forwarded-For', () => {
  it('从右往左跳过每一级可信代理，取真正客户端而不是最内那级代理', () => {
    const got = clientAddress({
      socketAddress: '172.16.0.2',
      headers: { 'x-forwarded-for': '203.0.113.7, 172.16.0.1' },
      trustedProxies: trusted,
    })
    expect(got).toBe('203.0.113.7')
  })

  it('单级代理时仍然取最后一段（旧行为不变）', () => {
    expect(clientAddress({
      socketAddress: '127.0.0.1',
      headers: { 'x-forwarded-for': '9.9.9.9, 8.8.8.8, 203.0.113.7' },
      trustedProxies: trusted,
    })).toBe('203.0.113.7')
  })

  it('整条链都是可信代理时退回直连地址', () => {
    expect(clientAddress({
      socketAddress: '172.16.0.2',
      headers: { 'x-forwarded-for': '172.16.0.1' },
      trustedProxies: trusted,
    })).toBe('172.16.0.2')
  })
})
