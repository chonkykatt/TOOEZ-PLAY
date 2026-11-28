// Tạo số băm cho mã bí mật TikTok. Chạy: node tools/tiktok_code.mjs MAMOI
// Dán dòng in ra vào window.TIKTOK.codes trong data/ads.js. Mã không phân biệt hoa thường, bỏ khoảng trắng.
const cyrb53 = (s, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};
const code = String(process.argv[2] || '').toUpperCase().replace(/\s+/g, '');
if (!code) { console.log('Cách dùng: node tools/tiktok_code.mjs MAMOI'); process.exit(1); }
console.log(`    { h: '${cyrb53('tt|' + code).toString(36)}', reward: { c: 100 }, note: 'Video ngày ...' },`);
