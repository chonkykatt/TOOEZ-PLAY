/* TOOEZ Play - mascot Tooez của web TOOEZ cũ (mèo cam, băng đô đỏ, kính tròn, ôm sổ và bút chì).
   Vẽ bằng SVG để đổi biểu cảm, đổi màu lông và mặc đồ. Ảnh vẽ tay (img/mascot/*.webp) dùng cho các khoảnh khắc lớn. */
'use strict';
(() => {
const G = P.game, S = () => P.S();
const EYES = {
  idle: '<circle cx="40" cy="61" r="3"/><circle cx="68" cy="61" r="3"/>',
  happy: '<path d="M34.5 63q5.5-7 11 0M62.5 63q5.5-7 11 0"/>',
  sad: '<path d="M35 59q5 5.5 10 0M63 59q5 5.5 10 0"/>',
  think: '<circle cx="40" cy="61" r="3"/><path d="M63 61h10"/>',
  wow: '<circle cx="40" cy="61" r="4.6"/><circle cx="68" cy="61" r="4.6"/>',
  sleep: '<path d="M35 62q5 3 10 0M63 62q5 3 10 0"/>',
};
const MOUTH = {
  idle: '<path class="ct-mline" d="M49.5 71q4.5 4 9 0"/>',
  happy: '<path class="ct-mouth" d="M48 69.5h12q-1 8.5-6 8.5t-6-8.5z"/>',
  sad: '<path class="ct-mline" d="M49.5 74q4.5-4 9 0"/>',
  think: '<path class="ct-mline" d="M50 72h8"/>',
  wow: '<ellipse class="ct-mouth" cx="54" cy="73" rx="3.6" ry="4.4"/>',
  sleep: '<path class="ct-mline" d="M51 72h6"/>',
};
const K = 'stroke="#2A2350" stroke-width="2.6" stroke-linejoin="round"';
const HAT = {
  party: `<path d="M42 30 54 -2 66 30Z" fill="#FF6B8B" ${K}/><path d="M46.5 21h15M50 11h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="-3" r="4.6" fill="#FFC83D" ${K}/>`,
  beanie: `<path d="M28 34Q28 8 54 8T80 34Z" fill="#6C4CF1" ${K}/><path d="M28 32h52" stroke="#4B2FD1" stroke-width="6" stroke-linecap="round"/><circle cx="54" cy="6" r="6" fill="#fff" ${K}/>`,
  crown: `<path d="M36 31 38 10 46 20 54 4 62 20 70 10 72 31Z" fill="#FFC83D" ${K}/><circle cx="54" cy="24" r="3" fill="#FF5C7A"/><circle cx="43" cy="26" r="2" fill="#4CC3FF"/><circle cx="65" cy="26" r="2" fill="#4CC3FF"/>`,
  chef: `<path d="M38 32V20a9 9 0 0 1 6-15 11 11 0 0 1 20 0 9 9 0 0 1 6 15v12Z" fill="#fff" ${K}/><path d="M40 26h28" stroke="#E3DDF7" stroke-width="2"/>`,
  cap: `<path d="M30 33Q30 11 54 11T78 33Z" fill="#FF5C5C" ${K}/><path d="M70 31q14-3 27 3" fill="none" stroke="#2A2350" stroke-width="6" stroke-linecap="round"/><path d="M70 31q14-3 27 3" fill="none" stroke="#FF5C5C" stroke-width="2.5" stroke-linecap="round"/>`,
  flower: `<g transform="translate(80 30)">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(7 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(7 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5.2" fill="#FF8FB8" ${K}/>`).join('')}<circle r="4" fill="#FFC83D" ${K}/></g>`,
  halo: '<ellipse cx="54" cy="4" rx="21" ry="5.5" fill="none" stroke="#FFC83D" stroke-width="4"/><ellipse cx="54" cy="4" rx="21" ry="5.5" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>',
  grad: `<path d="M54 22v8" stroke="#2A2350" stroke-width="10"/><path d="M28 18 54 7 80 18 54 29Z" fill="#2A2350" ${K}/><path d="M78 18v13" stroke="#FFC83D" stroke-width="2.4"/><circle cx="78" cy="33" r="3" fill="#FFC83D"/>`,
  santa: `<path d="M30 34Q38 4 66 6q12 2 18 18l-6 10Z" fill="#E63946" ${K}/><rect x="27" y="28" width="54" height="9" rx="4.5" fill="#fff" ${K}/><circle cx="86" cy="26" r="6" fill="#fff" ${K}/>`,
};
const lens = (cx, d) => `<g transform="translate(${cx} 61)">${d}</g>`;
const EYEW = {
  sun: [40, 68].map(c => `<circle cx="${c}" cy="61" r="10.8" fill="#15112B" opacity=".93"/><path d="M${c - 6} 57q3-3 7-3" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`).join(''),
  heart: [40, 68].map(c => lens(c, `<path d="M0 8C-12 0-10-10-4-10c3 0 4 2 4 4 0-2 1-4 4-4 6 0 8 10-4 18Z" fill="#FF5C8A" ${K}/>`)).join(''),
  star: [40, 68].map(c => lens(c, `<path d="M0-11 3.2-3.5 11-3.4 4.8 1.6 7 9.5 0 5 -7 9.5 -4.8 1.6 -11-3.4 -3.2-3.5Z" fill="#FFC83D" ${K}/>`)).join(''),
};
const NECK = {
  bow: `<path d="M44 80 54 85 64 80 64 91 54 85 44 91Z" fill="#FF6B8B" ${K}/><circle cx="54" cy="85" r="2.6" fill="#FF6B8B" ${K}/>`,
  tie: `<path d="M51 80h6l-2 5 4 16-5 5-5-5 4-16Z" fill="#6C4CF1" ${K}/>`,
  scarf: `<path d="M27 77Q54 90 81 77L81 86Q54 99 27 86Z" fill="#22C7A9" ${K}/><path d="M68 88l3 17 9-2-4-17" fill="#22C7A9" ${K}/>`,
  medal: `<path d="M44 78l10 14 10-14" fill="none" stroke="#4CC3FF" stroke-width="5"/><circle cx="54" cy="95" r="7" fill="#FFC83D" ${K}/><path d="M54 91v8M50 95h8" stroke="#E5A800" stroke-width="1.6"/>`,
};
const EARS = { phones: `<path d="M17 60Q17 6 54 6T91 60" fill="none" stroke="#2A2350" stroke-width="5.5"/><rect x="9" y="50" width="13" height="22" rx="6" fill="#6C4CF1" ${K}/><rect x="86" y="50" width="13" height="22" rx="6" fill="#6C4CF1" ${K}/>` };
const HAND = {
  dep: `<g transform="translate(78 62) rotate(-25)"><rect x="0" y="0" width="16" height="30" rx="8" fill="#FFB443" stroke="#2A2350" stroke-width="2.4"/><path d="M3 8h10M3 14h10M3 20h10" stroke="#E07A2E" stroke-width="1.6"/><path d="M4 4q4 6 8 0" fill="none" stroke="#2A2350" stroke-width="2.4"/></g>`,
  coffee: `<g transform="translate(80 70)"><path d="M0 0h15l-2 20H2Z" fill="#fff" ${K}/><rect x="0.5" y="6" width="14" height="6" fill="#C98B4E"/><path d="M15 4q7 1 6 7t-7 5" fill="none" stroke="#2A2350" stroke-width="2.4"/><path d="M5-6q2 3 0 5M10-7q2 3 0 5" stroke="#B8B2D6" stroke-width="1.6" fill="none"/></g>`,
  boba: `<g transform="translate(80 66)"><path d="M0 4h16l-2 22H2Z" fill="#F7DDB4" ${K}/><path d="M-1 4h18" stroke="#2A2350" stroke-width="3"/><path d="M10 4 13-8" stroke="#FF5C7A" stroke-width="3"/><circle cx="5" cy="21" r="2" fill="#2A2350"/><circle cx="10" cy="22" r="2" fill="#2A2350"/><circle cx="8" cy="17" r="2" fill="#2A2350"/></g>`,
  mic: `<g transform="translate(82 64) rotate(18)"><rect x="-4" y="8" width="8" height="20" rx="3" fill="#2A2350"/><circle r="8" fill="#B8B2D6" ${K}/><path d="M-5-3h10M-6 2h12" stroke="#2A2350" stroke-width="1.2"/></g>`,
  wand: `<g transform="translate(84 60) rotate(20)"><path d="M0 4v32" stroke="#2A2350" stroke-width="4" stroke-linecap="round"/><path d="M0-10 3-3 10-3 4.5 1.5 6.5 9 0 4.8-6.5 9-4.5 1.5-10-3-3-3Z" fill="#FFC83D" ${K}/></g>`,
};
G.SKINS = [
  { id: 'cam', name: 'Mèo cam (gốc)', fur: '#F9A24A', st: '#E07A2E', price: 0 },
  { id: 'hong', name: 'Mèo hồng', fur: '#FFA8C5', st: '#F27AA0', price: 300 },
  { id: 'xam', name: 'Mèo xám', fur: '#AEB5C4', st: '#7C8496', price: 300 },
  { id: 'mun', name: 'Mèo mun', fur: '#4E4860', st: '#2E2A3A', price: 400 },
  { id: 'tuyet', name: 'Mèo tuyết', fur: '#FFF8F0', st: '#E5D6C6', price: 400 },
  { id: 'kim', name: 'Mèo vàng kim', fur: '#FFD23F', st: '#E09A00', price: 900 },
];
G.ITEMS = [
  { id: 'party', slot: 'hat', name: 'Mũ sinh nhật', price: 80 }, { id: 'beanie', slot: 'hat', name: 'Mũ len', price: 100 }, { id: 'cap', slot: 'hat', name: 'Mũ lưỡi trai', price: 100 },
  { id: 'chef', slot: 'hat', name: 'Mũ đầu bếp', price: 120 }, { id: 'flower', slot: 'hat', name: 'Hoa cài tai', price: 90 }, { id: 'santa', slot: 'hat', name: 'Mũ Noel', price: 150 },
  { id: 'grad', slot: 'hat', name: 'Mũ tốt nghiệp', price: 250 }, { id: 'crown', slot: 'hat', name: 'Vương miện', price: 500 }, { id: 'halo', slot: 'hat', name: 'Vòng thiên thần', price: 400 },
  { id: 'sun', slot: 'eyes', name: 'Kính râm', price: 120 }, { id: 'heart', slot: 'eyes', name: 'Kính trái tim', price: 150 }, { id: 'star', slot: 'eyes', name: 'Kính ngôi sao', price: 200 },
  { id: 'bow', slot: 'neck', name: 'Nơ hồng', price: 60 }, { id: 'tie', slot: 'neck', name: 'Cà vạt đi làm', price: 90 }, { id: 'scarf', slot: 'neck', name: 'Khăn quàng', price: 110 },
  { id: 'medal', slot: 'neck', name: 'Huy chương', price: 300 }, { id: 'phones', slot: 'ears', name: 'Tai nghe', price: 160 },
  { id: 'coffee', slot: 'hand', name: 'Ly cà phê', price: 70 }, { id: 'boba', slot: 'hand', name: 'Trà sữa', price: 90 }, { id: 'mic', slot: 'hand', name: 'Micro', price: 140 }, { id: 'wand', slot: 'hand', name: 'Đũa phép', price: 220 },
];
/* G.cat(cỡ, đồ đang mặc, biểu cảm, màu lông) */
G.cat = (size = 120, equip = S().equip, mood = 'happy', skin = S().skin) => {
  const e = equip || {}, sk = G.SKINS.find(x => x.id === skin) || G.SKINS[0], m = EYES[mood] ? mood : 'happy';
  return `<svg class="cat xi-${m}" viewBox="-6 -14 120 136" width="${size}" height="${Math.round(size * 136 / 120)}" style="--fur:${sk.fur};--stripe:${sk.st}" aria-hidden="true">
  <ellipse class="xi-shadow" cx="54" cy="116" rx="30" ry="4"/>
  <g class="xi-body">
    <path class="ct-tail" d="M88 104C100 106 106 98 104 87"/><path class="ct-tail2" d="M88 104C100 106 106 98 104 87"/><path class="ct-tailstripe" d="M99 103.5l-2-5M103.5 96l-4.5-2"/>
    <path class="ct-fur" d="M21 42 25 13 45 27z"/><path class="ct-fur" d="M87 42 83 13 63 27z"/>
    <path class="ct-ear" d="M26 34 28 20 38 28z"/><path class="ct-ear" d="M82 34 80 20 70 28z"/>
    <path class="ct-fur" d="M17 56C17 33 33 23 54 23s37 10 37 33l1 34c0 14-11 21-25 21H41c-14 0-25-7-25-21z"/>
    <path class="ct-stripe" d="M45 27q2 5 2 9M54 25v10M63 27q-2 5-2 9M17 63h8M17 70h7M91 63h-8M91 70h-7"/>
    <ellipse class="ct-belly" cx="54" cy="95" rx="22" ry="14"/>
    <path class="ct-band" d="M18 42q36-16 72 0v8q-36-15-72 0z"/><path class="ct-band" d="M88 43 101 36 103 44zM88 46 100 54 95 58z"/>
    <g class="ct-paw"><circle cx="54" cy="40" r="2.1"/><circle cx="51" cy="37" r="1.1"/><circle cx="54" cy="36" r="1.1"/><circle cx="57" cy="37" r="1.1"/></g>
    ${EARS[e.ears] || ''}
    <path class="ct-mask" d="M25 56q0-9 10-9h38q10 0 10 9v10q0 16-29 16T25 66z"/><path class="ct-glare" d="M31 55q2-4 6-5"/>
    <g class="ct-eyes">${EYES[m]}</g>
    <g class="ct-glasses"><circle cx="40" cy="61" r="10.5"/><circle cx="68" cy="61" r="10.5"/><path d="M50.5 60h7M29.5 60h-4M78.5 60h4"/></g>
    ${EYEW[e.eyes] || ''}<g class="ct-mouthw">${MOUTH[m]}</g>
    ${NECK[e.neck] || ''}
    <g class="ct-book"><path d="M17 83l15-3 14 5v18l-14-4-15 3z"/><path class="ct-bookline" d="M32 80v19"/><circle class="ct-bookpaw" cx="40" cy="93" r="2.6"/></g>
    <circle class="ct-fur" cx="21" cy="94" r="6"/>
    ${HAND[e.hand] || `<g class="ct-pencil"><path class="ct-pe-er" d="M86.27 68.65L90.93 70.55L91.63 71.70L90.42 74.67L83.75 71.94L84.97 68.98z"/><path class="ct-pe-bd" d="M83.75 71.94L90.42 74.67L89.66 76.52L83.00 73.79z"/><path class="ct-pe-y" d="M83.00 73.79L89.66 76.52L83.03 92.71L76.37 89.99z"/><path class="ct-pe-st" d="M84.99 75.25L78.78 90.43M87.21 76.16L81.00 91.34"/><path class="ct-pe-w" d="M76.37 89.99L83.03 92.71L76.86 98.29z"/><path class="ct-pe-l" d="M76.85 95.48L78.85 96.29L76.86 98.29z"/></g>`}
    <circle class="ct-fur" cx="86" cy="88" r="6"/>
    ${HAT[e.hat] || ''}
    <g class="ct-spark"><path d="M8 34l7 6M4 46l9 1"/></g>
  </g></svg>`;
};
/* đổi biểu cảm tại chỗ trên SVG đang có, không vẽ lại cả nhân vật (chống nhấp nháy trên điện thoại) */
G.setCatMood = (svg, mood = 'happy') => {
  const m = EYES[mood] ? mood : 'happy';
  svg.setAttribute('class', 'cat xi-' + m);
  const ey = svg.querySelector('.ct-eyes'), mo = svg.querySelector('.ct-mouthw');
  if (ey) ey.innerHTML = EYES[m];
  if (mo) mo.innerHTML = MOUTH[m];
};
/* ảnh vẽ tay: main (ôm sổ), peek (ló đầu), love (ôm tim), wave (vẫy tay) */
P.art = (pose = 'main', size = 140, cls = '') => `<img class="art ${cls}" src="img/mascot/${pose}.webp" width="${size}" height="${size}" alt="" draggable="false">`;
})();
