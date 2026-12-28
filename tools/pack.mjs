// يكتب sw.js بقائمة ملفات اللعبة وبصماتها. شغّله قبل كل رفع: node tools/pack.mjs
import { readdirSync, readFileSync, writeFileSync } from 'fs'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('..', import.meta.url)), F = { 'index.html': 0, 'manifest.webmanifest': 0 };
for (const d of ['css', 'fonts', 'js', 'vendor', 'art']) for (const f of readdirSync(R + d).sort()) if (/\.(css|js|webp|png|woff2)$/.test(f)) F[d + '/' + f] = 0;
for (const k in F) F[k] = createHash('sha256').update(readFileSync(R + k)).digest('hex').slice(0, 12);
const src = readFileSync(R + 'sw.js', 'utf8').replace(/const F = \{[^}]*\};/, 'const F = ' + JSON.stringify(F) + ';'); writeFileSync(R + 'sw.js', src); console.log(Object.keys(F).length, 'files');
