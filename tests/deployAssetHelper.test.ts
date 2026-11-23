import { describe, it, expect } from 'vitest'
import { expectAssetPrefix, bundleDownloadOk } from '../scripts/lib/deployAssets.mjs'

describe('expectAssetPrefix（子路径资源前缀判断）', () => {
  it('根路径部署不检查前缀', () => {
    expect(expectAssetPrefix('index-a1.js', '/')).toBe(true)
    expect(expectAssetPrefix('/index-a1.js', '/')).toBe(true)
  })

  it('子路径部署必须带 basePath，且边界不误判', () => {
    expect(expectAssetPrefix('/sg/index-a1.js', '/sg/')).toBe(true)
    expect(expectAssetPrefix('/index-a1.js', '/sg/')).toBe(false)
    expect(expectAssetPrefix('/sgother/index-a1.js', '/sg/')).toBe(false)
  })

  it('缺 basePath 或缺 jsSrc 都算失败', () => {
    expect(expectAssetPrefix(undefined, '/sg/')).toBe(false)
    expect(expectAssetPrefix('/sg/index.js', '')).toBe(false)
  })
})

describe('bundleDownloadOk（JS 产物下载门槛）', () => {
  it('只看解压后字节数，边界 100000 不算通过', () => {
    expect(bundleDownloadOk(200, 99_999)).toBe(false)
    expect(bundleDownloadOk(200, 100_000)).toBe(false)
    expect(bundleDownloadOk(200, 100_001)).toBe(true)
  })

  it('非 200 即使字节够也失败', () => {
    expect(bundleDownloadOk(404, 1_000_000)).toBe(false)
    expect(bundleDownloadOk(0, 1_000_000)).toBe(false)
  })
})
