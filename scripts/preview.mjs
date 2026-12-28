// Keep the normal Vite output intact and provide a double-clickable preview alongside it.
import { readFileSync, writeFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../dist/' + file, import.meta.url))
const data = (file, type) => `data:${type};base64,${read(file).toString('base64')}`
let html = read('index.html').toString()
const script = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const style = html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/)
const css = read(style[1])
  .toString()
  .replace(
    /url\(["']?\.\/([^"')]+\.woff2)["']?\)/g,
    (_, file) => 'url(' + data('assets/' + file, 'font/woff2') + ')',
  )
const js = read(script[1]).toString().replaceAll('./mark.svg', data('mark.svg', 'image/svg+xml'))
html = html
  .replace(script[0], '')
  .replace(style[0], () => '<style>' + css + '</style>')
  .replace('./mark.svg', data('mark.svg', 'image/svg+xml'))
  .replace('</body>', () => '<script type="module">' + js + '</script></body>')
writeFileSync(new URL('../dist/preview.html', import.meta.url), html)
