/* TOOEZ Play - Minh hoạ truyện: bối cảnh vẽ bằng SVG (phòng trọ, văn phòng Mây Xanh, quán cà phê, phố, phòng thi, giấc mơ, sân thượng)
   theo giờ trong ngày, và dàn nhân vật (cùng họ mèo với Tooez) + Kè con tắc kè. */
'use strict';
(() => {
const SC = (P.scene = {});
const SKY = {
  day: ['#8FD3FF', '#D9F1FF'], dawn: ['#FFB38A', '#FFE2B8'], night: ['#1E1B4B', '#3B2F7A'],
};
const K = 'stroke="#2A2350" stroke-width="2.5" stroke-linejoin="round"';
const win = (x, y, w, h, time, id) => { const [a, b] = SKY[time] || SKY.day;
  return `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#sk${id})" ${K}/>
  ${time === 'night' ? `<circle cx="${x + w * .72}" cy="${y + h * .3}" r="9" fill="#FFF3B0"/><circle cx="${x + w * .78}" cy="${y + h * .26}" r="8" fill="${a}"/>${[0.2, 0.4, 0.55, 0.3].map((f, i) => `<circle cx="${x + w * f}" cy="${y + h * (0.2 + i * 0.15)}" r="1.4" fill="#fff"/>`).join('')}`
    : time === 'dawn' ? `<circle cx="${x + w * .5}" cy="${y + h * .85}" r="16" fill="#FFD84D" opacity=".9"/>` : `<g fill="#fff" opacity=".95"><ellipse cx="${x + w * .3}" cy="${y + h * .35}" rx="14" ry="6"/><ellipse cx="${x + w * .38}" cy="${y + h * .3}" rx="9" ry="7"/><ellipse cx="${x + w * .7}" cy="${y + h * .6}" rx="11" ry="5"/></g>`}
  <path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#2A2350" stroke-width="2.5"/>`; };
const BG = {
  room: (t, id) => { const wall = t === 'night' ? '#4A3B7A' : t === 'dawn' ? '#FFD9C4' : '#FFE9D6', fl = t === 'night' ? '#3A2D60' : '#E8C29A';
    return `<rect width="400" height="260" fill="${wall}"/><rect y="200" width="400" height="60" fill="${fl}"/><path d="M0 200h400" stroke="#2A2350" stroke-width="2.5"/>
    ${win(150, 36, 100, 78, t, id)}
    <rect x="276" y="44" width="40" height="52" rx="3" fill="#fff" ${K} transform="rotate(4 296 70)"/><text x="296" y="76" text-anchor="middle" font-size="15" font-weight="900" fill="#FF5A7A" transform="rotate(4 296 70)" font-family="Baloo 2,sans-serif">750</text>
    <path d="M10 170h120v40H10z" fill="#9B7BFF" ${K}/><path d="M10 160q0-14 18-14h40v24H10z" fill="#fff" ${K}/><path d="M60 170h70v-8q0-6-6-6H60z" fill="#C9B8FF" ${K}/>
    <rect x="300" y="150" width="90" height="10" rx="3" fill="#C98B4E" ${K}/><path d="M310 160v50M380 160v50" stroke="#2A2350" stroke-width="5"/><rect x="320" y="124" width="40" height="26" rx="3" fill="#2A2350"/><rect x="323" y="127" width="34" height="19" fill="${t === 'night' ? '#8FD3FF' : '#5B6BAF'}"/>
    ${t === 'night' ? '<path d="M340 146 300 210h80z" fill="#8FD3FF" opacity=".18"/>' : ''}<path d="M372 150v-26l10-8" stroke="#2A2350" stroke-width="3" fill="none"/><path d="M376 112q8-4 12 4l-14 6z" fill="#FFC93C" ${K}/>
    <rect x="236" y="168" width="26" height="40" rx="4" fill="#E9F7FF" ${K}/><path d="M240 182h18" stroke="#2A2350" stroke-width="2"/>`; },
  office: (t, id) => `<rect width="400" height="260" fill="#E3F2FF"/><rect y="205" width="400" height="55" fill="#B9D7F0"/><path d="M0 205h400" stroke="#2A2350" stroke-width="2.5"/>
    ${win(14, 26, 120, 100, t, id + 'a')}${win(266, 26, 120, 100, t, id + 'b')}
    <g transform="translate(200 52)"><path d="M-34 10a14 14 0 0 1 8-22 18 18 0 0 1 34-4 14 14 0 0 1 20 12 11 11 0 0 1 4 14z" fill="#fff" ${K}/><text y="6" text-anchor="middle" font-size="11" font-weight="900" fill="#3DB8FF" font-family="Baloo 2,sans-serif">MÂY XANH</text></g>
    ${[40, 250].map(x => `<rect x="${x}" y="160" width="110" height="10" rx="3" fill="#fff" ${K}/><path d="M${x + 10} 170v36M${x + 100} 170v36" stroke="#2A2350" stroke-width="4"/><rect x="${x + 36}" y="134" width="38" height="26" rx="3" fill="#2A2350"/><rect x="${x + 39}" y="137" width="32" height="19" fill="#7FD1FF"/>`).join('')}
    <rect x="176" y="150" width="48" height="56" rx="6" fill="#C9C3E6" ${K}/><rect x="182" y="140" width="36" height="12" fill="#fff" ${K}/><ellipse cx="200" cy="138" rx="12" ry="6" fill="#F9A24A" ${K}/>
    <path d="M370 205q-4-30 6-44q8 14 4 44z" fill="#22C58B" ${K}/><rect x="364" y="196" width="22" height="14" rx="3" fill="#FF8A3D" ${K}/>`,
  cafe: (t, id) => `<rect width="400" height="260" fill="#F7D9B8"/><rect y="196" width="400" height="64" fill="#B9845A"/><path d="M0 196h400" stroke="#2A2350" stroke-width="2.5"/>
    <rect x="20" y="28" width="120" height="78" rx="6" fill="#2F3B35" ${K}/><text x="80" y="54" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">MENU</text><text x="80" y="72" text-anchor="middle" font-size="10" fill="#FFD84D" font-family="Be Vietnam Pro,sans-serif">Bạc xỉu ..... 25k</text><text x="80" y="88" text-anchor="middle" font-size="10" fill="#FFD84D" font-family="Be Vietnam Pro,sans-serif">Cà phê sữa .. 20k</text>
    ${win(256, 30, 120, 80, t, id)}${[170, 210, 240].map((x, i) => `<path d="M${x} 0v${20 + i * 6}" stroke="#2A2350" stroke-width="1.5"/><circle cx="${x}" cy="${26 + i * 6}" r="7" fill="#FFD84D" ${K}/>`).join('')}
    <rect x="10" y="150" width="380" height="16" rx="4" fill="#8A5A3B" ${K}/>${[60, 200, 330].map(x => `<path d="M${x} 150v-16h16v16" fill="#fff" ${K}/><path d="M${x + 16} 138q8 0 6 8" fill="none" stroke="#2A2350" stroke-width="2"/>`).join('')}`,
  street: (t, id) => { const [a, b] = SKY[t] || SKY.day; return `<defs><linearGradient id="st${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="260" fill="url(#st${id})"/>
    ${[[0, 80, 70, '#FF8FB8'], [70, 50, 80, '#7FD1FF'], [150, 90, 60, '#FFD84D'], [210, 60, 90, '#B79CFF'], [300, 70, 100, '#7CE0B4']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" fill="${c}" ${K}/>${[0, 1, 2].map(r => [0, 1].map(cc => `<rect x="${x + 12 + cc * (w / 2 - 6)}" y="${y + 14 + r * 30}" width="14" height="16" fill="${t === 'night' ? '#FFE27A' : '#fff'}" ${K}/>`).join('')).join('')}`).join('')}
    <rect x="160" y="160" width="40" height="16" rx="3" fill="#FF5A7A" ${K}/><text x="180" y="172" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">OPEN</text>
    <rect x="232" y="150" width="52" height="16" rx="3" fill="#2A2350"/><text x="258" y="162" text-anchor="middle" font-size="8" font-weight="900" fill="#FFD84D" font-family="Baloo 2,sans-serif">SALE 50%</text>
    <rect y="200" width="400" height="60" fill="#6B6585"/><path d="M0 230h400" stroke="#fff" stroke-width="4" stroke-dasharray="24 18"/><path d="M0 200h400" stroke="#2A2350" stroke-width="2.5"/>`; },
  exam: (t, id) => `<rect width="400" height="260" fill="#EEF0F7"/><rect y="200" width="400" height="60" fill="#CBD0E0"/><path d="M0 200h400" stroke="#2A2350" stroke-width="2.5"/>
    <rect x="110" y="22" width="180" height="80" rx="6" fill="#2F4F45" ${K}/><text x="200" y="66" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">TOEIC</text><text x="200" y="88" text-anchor="middle" font-size="10" fill="#C9F0E4" font-family="Be Vietnam Pro,sans-serif">Không sử dụng điện thoại</text>
    <circle cx="330" cy="54" r="22" fill="#fff" ${K}/><path d="M330 54v-14M330 54l10 6" stroke="#2A2350" stroke-width="3" stroke-linecap="round"/>
    ${[20, 140, 260].map(x => `<rect x="${x}" y="166" width="110" height="10" rx="3" fill="#C98B4E" ${K}/><path d="M${x + 10} 176v30M${x + 100} 176v30" stroke="#2A2350" stroke-width="4"/><rect x="${x + 40}" y="158" width="30" height="8" fill="#fff" ${K}/>`).join('')}`,
  dream: (t, id) => `<defs><radialGradient id="dr${id}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#9B7BFF"/><stop offset="1" stop-color="#2A1B5E"/></radialGradient></defs><rect width="400" height="260" fill="url(#dr${id})"/>
    ${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 41) % 200}" r="${1 + (i % 3)}" fill="#fff" opacity=".7"/>`).join('')}
    ${[[40, 60], [300, 40], [200, 120]].map(([x, y]) => `<g opacity=".55"><ellipse cx="${x}" cy="${y}" rx="34" ry="12" fill="#fff"/><ellipse cx="${x + 16}" cy="${y - 8}" rx="18" ry="12" fill="#fff"/></g>`).join('')}
    <g transform="rotate(-8 80 190)"><rect x="40" y="180" width="80" height="8" fill="#C98B4E" opacity=".8"/></g><g transform="rotate(10 320 200)"><rect x="280" y="190" width="80" height="8" fill="#C98B4E" opacity=".8"/></g>
    <path d="M0 230q100-20 200 0t200 0v30H0z" fill="#5B3FD9" opacity=".6"/>`,
  rooftop: (t, id) => `<rect width="400" height="260" fill="#1E1B4B"/>${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 29) % 90}" r="1.3" fill="#fff"/>`).join('')}<circle cx="330" cy="40" r="16" fill="#FFF3B0"/>
    ${[[0, 120, 50], [50, 90, 40], [90, 140, 60], [150, 100, 45], [195, 130, 55], [250, 80, 40], [290, 115, 60], [350, 95, 50]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" fill="#2E2A66"/>${[0, 1, 2].map(r => `<rect x="${x + 8}" y="${y + 10 + r * 22}" width="8" height="8" fill="${(x + r) % 3 ? '#FFD84D' : '#3B3580'}"/><rect x="${x + w - 16}" y="${y + 12 + r * 22}" width="8" height="8" fill="${(x + r) % 2 ? '#FFD84D' : '#3B3580'}"/>`).join('')}`).join('')}
    <path d="M0 40q100 30 200 10t200 20" fill="none" stroke="#2A2350" stroke-width="1.5"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${20 + i * 40}" cy="${46 + Math.sin(i) * 8}" r="4" fill="${['#FF8FB8', '#FFD84D', '#7FD1FF'][i % 3]}"/>`).join('')}
    <rect y="200" width="400" height="60" fill="#5A5480"/><path d="M0 200h400" stroke="#2A2350" stroke-width="2.5"/><path d="M0 188h400" stroke="#8D88A8" stroke-width="4"/>`,
};
let uid = 0;
SC.bg = (name = 'room', time = 'day') => `<svg class="scene-bg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(BG[name] || BG.room)(time, 'b' + (++uid))}</svg>`;
/* Kè: con tắc kè sống trên tường */
SC.gecko = (size = 60) => `<svg class="gecko" viewBox="0 0 80 60" width="${size}" height="${size * .75}" aria-hidden="true"><path d="M8 40q10-6 20-4l20-6q14-4 22 4q-6 6-22 6l-18 4q-10 6-22 0z" fill="#7CE0B4" stroke="#2A2350" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 40q-6 8-2 16" fill="none" stroke="#2A2350" stroke-width="2.4"/><circle cx="62" cy="32" r="4" fill="#fff" stroke="#2A2350" stroke-width="2"/><circle cx="63" cy="32" r="2" fill="#2A2350"/><path d="M30 38l-6 10M42 34l4-10M46 38l6 8M28 36l-4-10" stroke="#2A2350" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="36" r="2" fill="#2FAE7A"/><circle cx="52" cy="34" r="1.6" fill="#2FAE7A"/></svg>`;
/* vẽ 1 nhân vật theo mã */
SC.char = (id, mood = 'idle', size = 120, look) => {
  const c = window.STORY.cast[id]; if (!c) return '';
  if (c.gecko) return SC.gecko(size * .6);
  return P.game.cat(size, look || c.look || {}, mood, c.skin);
};
})();
