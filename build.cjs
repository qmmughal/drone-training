const fs = require('node:fs')
const path = require('node:path')

// Publish only browser assets. The local Node server maps the same Three.js
// files from node_modules at runtime, which static hosts cannot do.
const out = path.join(__dirname, 'dist')
fs.mkdirSync(out, { recursive: true })
function copy(source, name = path.basename(source)) {
  fs.copyFileSync(path.join(__dirname, source), path.join(out, name))
}
for (const file of ['game.js', 'style.css', 'flight.mjs']) copy('public/' + file)
for (const file of ['three.module.js', 'three.core.js']) copy('node_modules/three/build/' + file)
copy('node_modules/three/LICENSE', 'three-LICENSE.txt')
const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8')
fs.writeFileSync(path.join(out, 'index.html'), html.replace('<body>', '<body data-static>'))
