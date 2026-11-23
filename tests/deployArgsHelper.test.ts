import { describe, it, expect } from 'vitest'
import { parseDeployBase } from '../scripts/lib/deployArgs.mjs'

describe('parseDeployBase（部署验证参数归一化）', () => {
  it('缺尾斜杠时补上，并派生 ws/ws 路径', () => {
    const r = parseDeployBase('http://example.com/sg')
    expect(r.base).toBe('http://example.com/sg/')
    expect(r.wsUrl).toBe('ws://example.com/sg/')
    expect(r.basePath).toBe('/sg/')
  })

  it('basePath 带尾斜杠，避免 /sgother 这类前缀误过资源检查', () => {
    const { basePath } = parseDeployBase('http://x/sg')
    expect('/sg/asset.js'.startsWith(basePath)).toBe(true)
    expect('/sgother/asset.js'.startsWith(basePath)).toBe(false)
  })

  it('已有尾斜杠时不重复追加', () => {
    expect(parseDeployBase('http://x/sg/').base).toBe('http://x/sg/')
  })

  it('https 派生 wss', () => {
    expect(parseDeployBase('https://x/sg').wsUrl).toBe('wss://x/sg/')
  })

  it('不给参数时用默认站点', () => {
    expect(parseDeployBase().base).toBe('http://example.com/sg/')
  })

  it('根路径的 basePath 是 /', () => {
    expect(parseDeployBase('http://x').basePath).toBe('/')
  })

  it('非法输入给可读报错，而不是抛裸 TypeError', () => {
    expect(() => parseDeployBase('not a url')).toThrow(/base 必须是 http/)
    expect(() => parseDeployBase('ftp://x/sg')).toThrow(/base 必须是 http/)
  })
})
