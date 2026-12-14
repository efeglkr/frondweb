// Creates a portable presentation from the current Vite build.
import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const read = (file) => fs.readFileSync(file, 'utf8')
const types = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const data = (file) =>
  'data:' + types[path.extname(file)] + ';base64,' + fs.readFileSync(file).toString('base64')
const names = fs.readdirSync('dist/assets')
const css = read('dist/assets/' + names.find((n) => n.endsWith('.css'))).replace(
  /url\((\.[^)]+)\)/g,
  (_, file) => 'url(' + data(path.join('dist/assets', file)) + ')',
)
const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  target: 'es2022',
  plugins: [
    {
      name: 'stills',
      setup(builder) {
        builder.onLoad({ filter: /main\.js$/ }, (args) => ({
          contents: read(args.path).replace(
            'stillUrls[i]',
            JSON.stringify(
              Array.from({ length: 6 }, (_, i) => data('dist/sahneler/' + (i + 1) + '.webp')),
            ) + '[i]',
          ),
        }))
      },
    },
  ],
})
const licenses = fs
  .readdirSync('dist/lisanslar')
  .map((n) => read('dist/lisanslar/' + n))
  .join('\n')
const html = read('index.html')
  .replaceAll('./web/index.html','./public/web/index.html')
  .replace(/<link rel="preload".*?>/, '')
  .replace(
    /(?:href|src)="\.\/(.*?\.(?:svg|webp))"/g,
    (attr, n) => attr.split('=')[0] + '="' + data('dist/' + n) + '"',
  )
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script>' +
      js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') +
      '</script>\n<!--\n' +
      licenses +
      '\n-->',
  )
fs.writeFileSync('Muhit.html', html)
