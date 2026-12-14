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
// Keep the locked Three.js release available on hosts with installation disabled.
copy('vendor/three/three.core.min.js', 'three.core.js')
const three = fs.readFileSync(path.join(__dirname, 'vendor/three/three.module.min.js'), 'utf8')
fs.writeFileSync(path.join(out, 'three.module.js'), three.replaceAll('three.core.min.js', 'three.core.js'))
copy('vendor/three/LICENSE', 'three-LICENSE.txt')
const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8')
fs.writeFileSync(path.join(out, 'index.html'), html.replace('<body>', '<body data-static>'))
