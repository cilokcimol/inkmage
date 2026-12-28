const fs = require('node:fs')
const esbuild = require('esbuild')
let css = fs.readFileSync('src/site.css', 'utf8')
fs.mkdirSync('dist', { recursive: true })
for (const [key, f] of Object.entries({
  CORMORANT: '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',
  DM: '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  CINZEL: '@fontsource/cinzel/files/cinzel-latin-600-normal.woff2',
})) {
  const font = fs.readFileSync('node_modules/' + f)
  css = css.replace('url(' + key + ')', 'url(data:font/woff2;base64,' + font.toString('base64') + ')')
}
let js = esbuild.buildSync({
  entryPoints: ['src/main.mjs'],
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  minify: true,
  write: false,
  legalComments: 'inline',
}).outputFiles[0].text
let s = fs
  .readFileSync('src/index.html', 'utf8')
  .replace('/*STYLE*/', () => css)
  .replace('/*APP*/', () => js.replace(/<\/script/gi, '<\\/script'))
const licenses = [
  'three',
  '@fontsource/cormorant-garamond',
  '@fontsource-variable/dm-sans',
  '@fontsource/cinzel',
]
  .map((module) => module + '\n' + fs.readFileSync('node_modules/' + module + '/LICENSE', 'utf8'))
  .join('\n\n')
s = s.replace('</body>', () => '<script type="text/plain" id="credits">' + licenses + '</script></body>')
fs.writeFileSync('dist/index.html', s)
