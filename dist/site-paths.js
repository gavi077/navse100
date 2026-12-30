// Client modules live at the root of the deployed site, including on Pages.
export const siteRoot = new URL('./', import.meta.url)
export const siteUrl = path => new URL(path, siteRoot).href
