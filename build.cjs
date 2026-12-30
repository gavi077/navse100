// The same small, deterministic script-inlining pattern as eclipse-web.
// No package install, dynamic evaluation or client-side environment variables.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const read = file => fs.readFileSync(path.join(__dirname, 'dist', file), 'utf8')
execFileSync(process.execPath, ['build.mjs'], { cwd: __dirname, stdio: 'inherit' })
const slot = '<script src="/eclipse-sky.js"></script>'
const page = read('index.html')
if (page.split(slot).length !== 2) throw new Error('Не найден единственный тег eclipse-sky')
const sky = read('eclipse-sky.js').replace(/<\/script/gi, '<\\/script')
const bundle = page.replace(slot, () => '<script data-engine="eclipse-sky">\n' + sky + '\n</script>')
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), bundle)
console.log('Готово. Сайт с движком Eclipse собран в dist/.')
