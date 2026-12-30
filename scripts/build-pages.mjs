import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'dist')
const output = resolve(process.argv[2] ?? root)
const prefix = process.argv[3] ?? '/navse100'
if (!/^\/(?:[\w-]+\/)*[\w-]+$/.test(prefix)) {
  throw new Error('Provide a Pages path prefix such as /navse100, without a trailing slash')
}

// Pages serves HTML from the root of main. Reuse the assets and modules
// already stored in dist so releasing the site does not duplicate its videos.
const rootAttribute = /(\s(?:href|src|poster|action)=)(["'])(\/(?!\/)[^"'<>]*)\2/g
for (const file of readdirSync(source, {recursive:true})) {
  if (!file.endsWith('.html')) continue
  const html = readFileSync(join(source, file), 'utf8')
    .replace('<html lang="ru">', '<html lang="ru" data-static-host data-site-root="' + prefix + '/">')
    .replace(rootAttribute, (_, attr, quote, url) => {
      const pathname = decodeURIComponent(url.split(/[?#]/, 1)[0])
      const target = resolve(source, '.' + pathname, ...(pathname.endsWith('/') ? ['index.html'] : []))
      const within = relative(source, target)
      if (within === '..' || within.startsWith('..' + sep) || isAbsolute(within) || !existsSync(target)) {
        throw new Error(file + ' links to a missing Pages path ' + url)
      }
      const isPage = within.endsWith('.html')
      return attr + quote + prefix + (isPage ? '' : '/dist') + url + quote
    })
  const destination = join(output, file)
  mkdirSync(dirname(destination), {recursive:true})
  writeFileSync(destination, html)
}
console.log('GitHub Pages HTML written to ' + output)
