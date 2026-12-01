// TOOEZ Play - gói web cho nhanh: gộp ~30 file JS thành 1 file, CSS thành 1 file, nén nhỏ, đặt tên theo nội dung (đổi nội dung là đổi tên → trình duyệt nhớ lâu được).
// Sửa code ở js/, css/, data/, src.html như bình thường (mở src.html để thử, không cần build).
// Xong chạy:  npm i --no-save esbuild@0.24.0 && node tools/build.mjs   → ra index.html + dist/ (2 thứ này KHÔNG sửa tay).
// GitHub Actions (build.yml) cũng tự chạy lệnh này mỗi lần đẩy code lên main.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let esbuild = null; try { esbuild = await import('esbuild'); } catch (e) { console.warn('⚠️  Chưa có esbuild: vẫn gộp file nhưng không nén. Cài: npm i --no-save esbuild@0.24.0'); }
const src = fs.readFileSync(path.join(ROOT, 'src.html'), 'utf8');
const clean = u => u.replace(/\?.*$/, '');
const scripts = [...src.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map(m => m[1]);
const styles = [...src.matchAll(/<link rel="stylesheet" href="([^"]+)">\n?/g)].map(m => m[1]);
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);

// JS tách 3 gói: story (truyện + quảng cáo, nhẹ, cần ngay ở trang chủ), app (code, hay đổi), và bank (ngân hàng câu 700KB+, tải ngầm sau khi mở trang).
// Sửa code thì người dùng chỉ tải lại gói app nhỏ, gói bank/story vẫn dùng bản đã lưu trên máy.
// Mỗi file bọc trong hàm riêng (không đụng biến của nhau), nối theo đúng thứ tự trong src.html.
const pack = list => list.map(f => `/* ${clean(f)} */\n;(function(){\n${fs.readFileSync(path.join(ROOT, clean(f)), 'utf8')}\n})();\n`).join('');
const isData = f => clean(f).startsWith('data/');
const EAGER = new Set(['data/story.js', 'data/story_tv.js', 'data/ads.js']);
let js = pack(scripts.filter(f => !isData(f)));
let story = pack(scripts.filter(f => EAGER.has(clean(f))));
let bank = pack(scripts.filter(f => isData(f) && !EAGER.has(clean(f))));
// CSS: font + app, đường dẫn ../fonts giữ nguyên vì dist/ cùng cấp với css/
let css = styles.map(f => fs.readFileSync(path.join(ROOT, clean(f)), 'utf8')).join('\n');
if (esbuild) {
  const jopt = { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'none' };
  js = (await esbuild.transform(js, jopt)).code;
  story = (await esbuild.transform(story, jopt)).code;
  bank = (await esbuild.transform(bank, jopt)).code;
  css = (await esbuild.transform(css, { loader: 'css', minify: true, charset: 'utf8', target: ['chrome90', 'safari14'] })).code;
}
const DIST = path.join(ROOT, 'dist'); fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST);
const jsName = `app.${hash(js)}.js`, storyName = `story.${hash(story)}.js`, bankName = `bank.${hash(bank)}.js`, cssName = `app.${hash(css)}.css`;
fs.writeFileSync(path.join(DIST, jsName), js); fs.writeFileSync(path.join(DIST, storyName), story); fs.writeFileSync(path.join(DIST, bankName), bank); fs.writeFileSync(path.join(DIST, cssName), css);
// tải trước 3 font dùng nhiều nhất (chữ tiêu đề + chữ thường, tiếng Việt)
const PRE = ['baloo-2-vietnamese-800-normal.woff2', 'baloo-2-latin-800-normal.woff2', 'be-vietnam-pro-vietnamese-400-normal.woff2'].filter(f => fs.existsSync(path.join(ROOT, 'fonts', f)))
  .map(f => `<link rel="preload" href="fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n');
let html = src.replace(/<link rel="stylesheet" href="[^"]+">\n?/g, '').replace(/<script src="[^"]+"><\/script>\n?/g, '');
html = html.replace('<html lang="vi" data-theme="light">', `<html lang="vi" data-theme="light" data-bank="dist/${bankName}">`);
html = html.replace('</head>', `${PRE}\n<link rel="stylesheet" href="dist/${cssName}">\n<script src="dist/${storyName}" defer></script>\n<script src="dist/${jsName}" defer></script>\n</head>`);
html = html.replace('<!doctype html>', '<!doctype html>\n<!-- File này do tools/build.mjs tạo ra từ src.html. Đừng sửa tay: sửa src.html rồi chạy lại build. -->');
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
const kb = s => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(`✓ ${scripts.length} file JS → dist/${storyName} (${kb(story)}) + dist/${jsName} (${kb(js)}) + ngầm dist/${bankName} (${kb(bank)}), CSS → dist/${cssName} (${kb(css)})`);
