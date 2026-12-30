// Client modules and assets share a directory. Pages serves HTML above it.
const pageBase = globalThis.document?.documentElement?.dataset?.siteRoot ?? './'
export const siteRoot = new URL(pageBase, import.meta.url)
export const siteUrl = path => new URL(path, siteRoot).href
export const assetUrl = path => new URL(path, import.meta.url).href
