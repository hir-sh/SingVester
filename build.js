import { build } from 'esbuild'
import { copyFileSync } from 'node:fs'
for (const [folder, file, name] of [
  ['@fontsource/anton', 'anton-latin-400-normal', 'title'],
  ['@fontsource-variable/montserrat', 'montserrat-latin-wght-normal', 'text'],
]) {
  copyFileSync('node_modules/' + folder + '/files/' + file + '.woff2', 'public/' + name + '.woff2')
  copyFileSync('node_modules/' + folder + '/LICENSE', 'public/' + name + '-LICENSE.txt')
}
await build({
  entryPoints: ['src/app.js', 'src/phone.js', 'src/tap.js', 'src/detector.js'],
  bundle: true,
  outdir: 'public',
  minify: true,
  target: 'safari16',
  legalComments: 'eof',
})
