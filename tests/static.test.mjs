import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const dir=new URL('../docs/',import.meta.url);
const read=name=>readFile(new URL(name,dir),'utf8');
test('Pages paths, manifest, and offline shell stay within the project subpath',async()=>{
 const html=await read('index.html'),sw=await read('sw.js'),manifest=JSON.parse(await read('manifest.webmanifest'));
 assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');assert.match(html,/src="\.\/app.js"/);assert.match(html,/href="\.\/manifest.webmanifest"/);assert.match(sw,/self.registration.scope/);assert.match(sw,/v0\.1\.9/);assert.match(sw,/\.\/allergens\.js/);assert.match(sw,/u.href.startsWith\(base\)/);const files=await readdir(dir);for(const icon of manifest.icons){assert(files.includes(icon.src.slice(2)));const bytes=await readFile(new URL(icon.src,dir));const size=parseInt(icon.sizes);assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size)}
});
test('runtime contains no actual remote API, tracking, Cloudflare or Schoolbag code',async()=>{
 const js=await read('app.js'),html=await read('index.html');assert.doesNotMatch(js,/\bfetch\(|XMLHttpRequest|sendBeacon|\/api\/|Cloudflare|Schoolbag/);assert.match(html,/connect-src 'none'/);assert.doesNotMatch(html,/<script[^>]+src="https?:/);assert.match(js,/localStorage.setItem\(KEY/);
});
test('all runtime modules parse as valid JavaScript',async()=>{
 const {execFileSync}=await import('node:child_process');const {fileURLToPath}=await import('node:url');
 for(const name of (await readdir(dir)).filter(n=>n.endsWith('.js')))execFileSync(process.execPath,['--check',fileURLToPath(new URL(name,dir))]);
});
