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
  // ===== bối cảnh truyện "Thử Việc 30 Ngày" (công ty quảng cáo Pawprint) =====
  agency: (t, id) => { const n = t === 'night', wall = n ? '#3A3170' : '#F6F0FF', fl = n ? '#2C255A' : '#D9CCF2';
    return `<rect width="400" height="260" fill="${wall}"/><rect y="204" width="400" height="56" fill="${fl}"/><path d="M0 204h400" stroke="#2A2350" stroke-width="2.5"/>
    ${win(10, 24, 150, 92, t, id + 'a')}
    <g transform="translate(286 46)"><rect x="-74" y="-24" width="148" height="44" rx="12" fill="#FF6B8B" ${K}/><text y="6" text-anchor="middle" font-size="19" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">PAWPRINT</text>${[[-60, -10], [60, -10]].map(([x, y]) => `<g transform="translate(${x} ${y + 12})" fill="#fff"><ellipse rx="4.5" ry="4"/><circle cx="-5" cy="-6" r="2"/><circle cx="0" cy="-8" r="2"/><circle cx="5" cy="-6" r="2"/></g>`).join('')}</g>
    <rect x="196" y="90" width="84" height="58" rx="4" fill="#fff" ${K}/>${[[204, 98, '#FFD84D'], [228, 102, '#7FD1FF'], [252, 97, '#FF9DB0'], [212, 122, '#7CE0B4'], [240, 124, '#FFD84D']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="20" height="18" fill="${c}" transform="rotate(${(x % 7) - 3} ${x + 10} ${y + 9})"/>`).join('')}
    ${[30, 290].map(x => `<rect x="${x}" y="164" width="96" height="10" rx="3" fill="#fff" ${K}/><path d="M${x + 10} 174v32M${x + 86} 174v32" stroke="#2A2350" stroke-width="4"/><rect x="${x + 30}" y="138" width="36" height="26" rx="3" fill="#2A2350"/><rect x="${x + 33}" y="141" width="30" height="19" fill="${n ? '#8FD3FF' : '#B79CFF'}"/>`).join('')}
    ${n ? '<path d="M78 160 40 206h76z" fill="#8FD3FF" opacity=".15"/><path d="M338 160 300 206h76z" fill="#8FD3FF" opacity=".15"/>' : ''}
    <path d="M176 206q-5-34 8-50q10 16 5 50z" fill="#22C58B" ${K}/><path d="M190 206q2-26 14-36q4 18-6 36z" fill="#2FAE7A" ${K}/><rect x="172" y="196" width="34" height="16" rx="4" fill="#FFB443" ${K}/>`; },
  lift: (t, id) => `<defs><linearGradient id="lf${id}" x1="0" x2="1"><stop offset="0" stop-color="#AEB5C6"/><stop offset=".5" stroke-color="#fff" stop-color="#DDE2EC"/><stop offset="1" stop-color="#A5ACBE"/></linearGradient></defs>
    <rect width="400" height="260" fill="url(#lf${id})"/><path d="M100 0v220M300 0v220" stroke="#8B92A6" stroke-width="3"/><rect y="220" width="400" height="40" fill="#6B7184"/><path d="M0 220h400" stroke="#2A2350" stroke-width="2.5"/>
    <path d="M0 170h400" stroke="#2A2350" stroke-width="6"/><path d="M0 170h400" stroke="#E6E9F0" stroke-width="2.5"/>
    <rect x="160" y="14" width="80" height="30" rx="6" fill="#1B1640" ${K}/><text x="200" y="36" text-anchor="middle" font-size="18" font-weight="900" fill="#FF5A5A" font-family="Baloo 2,sans-serif">6 ▸ 7</text>
    <rect x="328" y="70" width="44" height="96" rx="6" fill="#C9CED9" ${K}/>${[0, 1, 2, 3].map(r => [0, 1].map(c => `<circle cx="${342 + c * 16}" cy="${86 + r * 20}" r="6" fill="${r === 3 && c ? '#FFD84D' : '#fff'}" ${K}/>`).join('')).join('')}
    <path d="M150 60l14 10M250 60l-14 10" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  stairs: (t, id) => `<rect width="400" height="260" fill="#55665F"/><rect width="400" height="260" fill="#1B1640" opacity=".25"/>
    <path d="M0 240h80v-30h70v-30h70v-30h70v-30h70v-30h40V260H0z" fill="#8A968F" ${K}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${80 + i * 70} ${210 - i * 30}h70" stroke="#C9D2CC" stroke-width="3"/>`).join('')}
    <path d="M40 190 360 50" stroke="#2A2350" stroke-width="6" stroke-linecap="round"/><path d="M40 190 360 50" stroke="#D7DEE2" stroke-width="2.5" stroke-linecap="round"/>${[80, 160, 240, 320].map(x => `<path d="M${x} ${190 - (x - 40) * .4375}v44" stroke="#2A2350" stroke-width="4"/>`).join('')}
    <ellipse cx="70" cy="40" rx="70" ry="34" fill="#3CFF8A" opacity=".18"/><rect x="34" y="24" width="72" height="30" rx="4" fill="#16C060" ${K}/><text x="70" y="45" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" font-family="Baloo 2,sans-serif">EXIT 🏃</text>`,
  meeting: (t, id) => `<rect width="400" height="260" fill="#EAF3FF"/><rect y="196" width="400" height="64" fill="#C4D4EA"/><path d="M0 196h400" stroke="#2A2350" stroke-width="2.5"/>
    <rect x="96" y="20" width="208" height="120" rx="8" fill="#1B1640" ${K}/><rect x="104" y="28" width="192" height="104" rx="4" fill="#fff"/>
    <text x="200" y="48" text-anchor="middle" font-size="12" font-weight="900" fill="#2A2350" font-family="Baloo 2,sans-serif">CAMPAIGN PLAN</text>
    ${[[130, 40, '#7FD1FF'], [160, 62, '#FF9DB0'], [190, 50, '#FFD84D'], [220, 76, '#7CE0B4'], [250, 88, '#B79CFF']].map(([x, h, c]) => `<rect x="${x}" y="${124 - h * .8}" width="20" height="${h * .8}" fill="${c}" stroke="#2A2350" stroke-width="1.5"/>`).join('')}
    <path d="M200 140v14" stroke="#2A2350" stroke-width="4"/>${win(16, 34, 64, 90, t, id)}${win(320, 34, 64, 90, t, id + 'b')}
    <path d="M20 176h360l14 24H6z" fill="#B9845A" ${K}/>${[60, 130, 200, 270, 340].map(x => `<rect x="${x - 12}" y="160" width="24" height="16" rx="4" fill="#5B6BAF" ${K}/>`).join('')}`,
  party: (t, id) => `<defs><radialGradient id="pt${id}" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#5B3FD9"/><stop offset="1" stop-color="#1E1446"/></radialGradient></defs><rect width="400" height="260" fill="url(#pt${id})"/>
    <path d="M0 30q100 30 200 6t200 18" fill="none" stroke="#2A2350" stroke-width="1.5"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${14 + i * 34}" cy="${34 + Math.sin(i * .9) * 8}" r="5" fill="${['#FF8FB8', '#FFD84D', '#7FD1FF', '#7CE0B4'][i % 4]}"/>`).join('')}
    <rect x="110" y="52" width="180" height="34" rx="6" fill="#E8384F" ${K}/><text x="200" y="76" text-anchor="middle" font-size="16" font-weight="900" fill="#FFD84D" font-family="Baloo 2,sans-serif">TẤT NIÊN PAWPRINT</text>
    ${[[40, 90, '#FF8FB8'], [70, 70, '#FFD84D'], [340, 80, '#7FD1FF'], [364, 100, '#7CE0B4']].map(([x, y, c]) => `<path d="M${x} ${y + 22}q4 30-4 60" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="15" ry="19" fill="${c}" ${K}/>`).join('')}
    <rect y="200" width="400" height="60" fill="#2A1B5E"/><path d="M0 200h400" stroke="#2A2350" stroke-width="2.5"/>
    <ellipse cx="200" cy="186" rx="64" ry="10" fill="#fff" ${K}/><path d="M176 184v-22h48v22" fill="#FFD9E4" ${K}/><path d="M176 170h48" stroke="#FF8FB8" stroke-width="3"/><path d="M200 162v-10" stroke="#FFD84D" stroke-width="3"/>
    <path d="M330 200v-60M318 140h24" stroke="#C9C3E6" stroke-width="4"/><ellipse cx="330" cy="134" rx="7" ry="9" fill="#2A2350"/>`,
};
let uid = 0;
SC.bg = (name = 'room', time = 'day') => `<svg class="scene-bg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(BG[name] || BG.room)(time, 'b' + (++uid))}</svg>`;
/* Kè: con tắc kè sống trên tường */
SC.gecko = (size = 60) => `<svg class="gecko" viewBox="0 0 80 60" width="${size}" height="${size * .75}" aria-hidden="true"><path d="M8 40q10-6 20-4l20-6q14-4 22 4q-6 6-22 6l-18 4q-10 6-22 0z" fill="#7CE0B4" stroke="#2A2350" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 40q-6 8-2 16" fill="none" stroke="#2A2350" stroke-width="2.4"/><circle cx="62" cy="32" r="4" fill="#fff" stroke="#2A2350" stroke-width="2"/><circle cx="63" cy="32" r="2" fill="#2A2350"/><path d="M30 38l-6 10M42 34l4-10M46 38l6 8M28 36l-4-10" stroke="#2A2350" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="36" r="2" fill="#2FAE7A"/><circle cx="52" cy="34" r="1.6" fill="#2FAE7A"/></svg>`;
/* vẽ 1 nhân vật theo mã (cast: dàn nhân vật của truyện đang chơi, mặc định Mùa 1) */
SC.char = (id, mood = 'idle', size = 120, look, cast) => {
  const c = (cast || window.STORY.cast)[id]; if (!c) return '';
  if (c.gecko) return SC.gecko(size * .6);
  if (c.sp) return SC.critter(c.sp, mood, size);
  return P.game.cat(size, look || c.look || {}, mood, c.skin);
};
/* ===== Dàn thú cho truyện "Thử Việc 30 Ngày": mèo Hukuma, thỏ Bun Bun, nhím, corgi, ếch, hamster ===== */
const INK = '#2A2350', KK = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
const CE = {   // mắt: tâm 40,61 và 68,61
  idle: `<circle cx="40" cy="61" r="3.6" fill="${INK}"/><circle cx="68" cy="61" r="3.6" fill="${INK}"/><circle cx="41.3" cy="59.6" r="1.2" fill="#fff"/><circle cx="69.3" cy="59.6" r="1.2" fill="#fff"/>`,
  happy: `<path d="M34.5 63q5.5-7 11 0M62.5 63q5.5-7 11 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
  sad: `<circle cx="40" cy="62" r="3.2" fill="${INK}"/><circle cx="68" cy="62" r="3.2" fill="${INK}"/><path d="M34 54l9-3M74 54l-9-3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  think: `<circle cx="40" cy="61" r="3.4" fill="${INK}"/><path d="M63 61h10M62 52l10-2" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  wow: `<circle cx="40" cy="61" r="5" fill="${INK}"/><circle cx="68" cy="61" r="5" fill="${INK}"/><circle cx="42" cy="59" r="1.7" fill="#fff"/><circle cx="70" cy="59" r="1.7" fill="#fff"/>`,
  sleep: `<path d="M35 62q5 3 10 0M63 62q5 3 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  angry: `<circle cx="40" cy="62" r="3.4" fill="${INK}"/><circle cx="68" cy="62" r="3.4" fill="${INK}"/><path d="M33 52l11 5M75 52l-11 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  love: [40, 68].map(c => `<path transform="translate(${c} 61)" d="M0 6C-9 0-8-8-3-8c2 0 3 1.5 3 3 0-1.5 1-3 3-3 5 0 6 8-3 14Z" fill="#FF4F81" stroke="${INK}" stroke-width="1.8"/>`).join(''),
  smug: `<path d="M34 61h11M62 61h11" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M34 57q5-3 11 0M62 57q5-3 11 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M63 50l10-3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
};
const CM = {   // miệng
  idle: `<path d="M48 72q3 3 6 0q3 3 6 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
  happy: `<path d="M47 70h14q-1 9-7 9t-7-9z" fill="#FF7487" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
  sad: `<path d="M48 76q6-5 12 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  think: `<path d="M50 74h8" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  wow: `<ellipse cx="54" cy="74" rx="3.8" ry="4.6" fill="#FF7487" stroke="${INK}" stroke-width="2.2"/>`,
  sleep: `<path d="M51 73h6" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  angry: `<path d="M48 76q6-4 12 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
  love: `<path d="M47 70h14q-1 9-7 9t-7-9z" fill="#FF7487" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
  smug: `<path d="M48 73q8 4 13-3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
};
const BODY = 'M17 56C17 33 33 23 54 23s37 10 37 33l1 34c0 14-11 21-25 21H41c-14 0-25-7-25-21z';
const lanyard = c => `<path d="M42 84l12 12 12-12" fill="none" stroke="${c}" stroke-width="3"/><rect x="47" y="95" width="14" height="17" rx="2.5" fill="#fff" ${KK} stroke-width="2.2"/><rect x="50" y="99" width="8" height="5" rx="1" fill="${c}"/><path d="M50 107h8" stroke="${INK}" stroke-width="1.4"/>`;
const SP = {
  // mèo Hukuma: xám xanh, mõm trắng kiểu mèo mặc vest, chỏm lông dựng, thẻ thực tập
  cat: { fur: '#6F7EA0', belly: '#F4F6FF',
    back: `<path d="M88 104C101 106 107 97 104 86" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M88 104C101 106 107 97 104 86" fill="none" stroke="#6F7EA0" stroke-width="5" stroke-linecap="round"/>
      <path d="M21 44 24 12 46 27z" fill="#6F7EA0" ${KK}/><path d="M87 44 84 12 62 27z" fill="#6F7EA0" ${KK}/><path d="M26 35 27 20 37 28z" fill="#FFB8C6"/><path d="M82 35 81 20 71 28z" fill="#FFB8C6"/>`,
    face: `<path d="M54 24q2-12 10-9q-5 2-4 9" fill="#6F7EA0" ${KK} stroke-width="2.4"/><path d="M33 66q0-10 21-10t21 10q0 14-21 14T33 66z" fill="#F4F6FF"/><path d="M51 66h6l-3 3z" fill="#FF6B8B"/>
      <path d="M22 66h-10M23 71l-9 3M86 66h10M85 71l9 3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    front: lanyard('#3DB8FF') },
  // thỏ Bun Bun: trắng, tai dài, kẹp nơ hồng, đuôi bông
  rabbit: { fur: '#FFFFFF', belly: '#FFEFF4',
    back: `<circle cx="93" cy="103" r="8" fill="#fff" ${KK}/>
      <path d="M33 32C22 -4 30 -18 38 -14S50 8 47 28z" fill="#fff" ${KK}/><path d="M75 32C86 -4 78 -18 70 -14S58 8 61 28z" fill="#fff" ${KK}/>
      <path d="M37 26C31 2 34 -8 38 -7s6 14 5 31z" fill="#FFC2D4"/><path d="M71 26C77 2 74 -8 70 -7s-6 14-5 31z" fill="#FFC2D4"/>`,
    face: `<path d="M51 66h6l-3 3.4z" fill="#FF7FA6" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M54 69.4v2" stroke="${INK}" stroke-width="1.6"/>
      <g transform="translate(70 27) rotate(18)"><path d="M0 0-11-6-11 6zM0 0 11-6 11 6z" fill="#FF5C8A" ${KK} stroke-width="2"/><circle r="3" fill="#FF8FB0" ${KK} stroke-width="1.8"/></g>`,
    front: lanyard('#FF5C8A'), teeth: 1 },
  // chị Nhím: gai nâu, mặt kem, kính chữ nhật, áo vest xanh than
  hedgehog: { fur: '#EED2A6', belly: '#FFFFFF',
    back: `<path d="${Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1.06 + i / 14 * .88), r = i % 2 ? 42 : 55; return `${i ? 'L' : 'M'}${(54 + r * Math.cos(a)).toFixed(1)} ${(64 + r * Math.sin(a)).toFixed(1)}`; }).join('')}L96 100L12 100Z" fill="#7A5236" ${KK}/><circle cx="29" cy="31" r="7" fill="#EED2A6" ${KK}/><circle cx="79" cy="31" r="7" fill="#EED2A6" ${KK}/>`,
    face: `<ellipse cx="54" cy="68" rx="5" ry="3.6" fill="${INK}"/><g fill="none" stroke="${INK}" stroke-width="2.4"><rect x="30" y="54" width="20" height="14" rx="3"/><rect x="58" y="54" width="20" height="14" rx="3"/><path d="M50 60h8"/></g>`,
    front: `<path d="M33 84 54 112 75 84 92 98Q92 111 67 111H41Q16 111 16 98Z" fill="#3B3F6B" ${KK}/><path d="M43 84 54 100 65 84" fill="#fff" ${KK} stroke-width="2.2"/><circle cx="54" cy="104" r="2" fill="#FFD84D"/>` },
  // corgi Max: tai to dựng, vệt trắng giữa mặt, kính râm cài đầu, cà vạt đỏ
  corgi: { fur: '#F09A42', belly: '#FFF6EC',
    back: `<path d="M86 100q12 0 12-8" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M86 100q12 0 12-8" fill="none" stroke="#F09A42" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 46 14 0 48 26z" fill="#F09A42" ${KK}/><path d="M86 46 94 0 60 26z" fill="#F09A42" ${KK}/><path d="M25 36 21 12 39 26z" fill="#FFD3B5"/><path d="M83 36 87 12 69 26z" fill="#FFD3B5"/>`,
    face: `<path d="M54 26q-4 20-18 34q18 22 36 0q-14-14-18-34z" fill="#fff"/><ellipse cx="54" cy="67" rx="5.4" ry="4" fill="${INK}"/>
      <g transform="translate(0 -20)"><rect x="30" y="47" width="20" height="11" rx="5" fill="${INK}"/><rect x="58" y="47" width="20" height="11" rx="5" fill="${INK}"/><path d="M50 51h8" stroke="${INK}" stroke-width="2.4"/><path d="M34 50l5-1" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/></g>`,
    front: `<path d="M50 83h8l-2 5 5 17-7 6-7-6 5-17z" fill="#E8384F" ${KK} stroke-width="2.2"/>` },
  // ếch Mr. Ộp: xanh lá, mắt lồi trên đỉnh đầu, miệng rộng, nơ đen, vest
  frog: { fur: '#7CC46A', belly: '#E3F5C2', eyeUp: 1,
    back: `<circle cx="40" cy="33" r="13" fill="#7CC46A" ${KK}/><circle cx="68" cy="33" r="13" fill="#7CC46A" ${KK}/>`,
    face: `<circle cx="40" cy="33" r="8.4" fill="#fff"/><circle cx="68" cy="33" r="8.4" fill="#fff"/><circle cx="46" cy="47" r="1.4" fill="#3E8E3A"/><circle cx="62" cy="47" r="1.4" fill="#3E8E3A"/>`,
    front: `<path d="M30 86 54 112 78 86 92 98Q92 111 67 111H41Q16 111 16 98Z" fill="#2F3554" ${KK}/><path d="M42 88 54 94 42 100zM66 88 54 94 66 100z" fill="${INK}"/><circle cx="54" cy="94" r="3" fill="${INK}"/>`,
    mouth: { happy: `<path d="M32 66q22 18 44 0" fill="#FF7487" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`, sad: `<path d="M36 74q18-8 36 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`, angry: `<path d="M36 74q18-6 36 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`, wow: `<ellipse cx="54" cy="72" rx="7" ry="6" fill="#FF7487" stroke="${INK}" stroke-width="2.4"/>`, def: `<path d="M32 68q22 12 44 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` } },
  // hamster Mochi: tròn, má phúng phính, tai nghe IT
  hamster: { fur: '#F2B45E', belly: '#FFF1DC',
    back: `<circle cx="30" cy="29" r="8.5" fill="#F2B45E" ${KK}/><circle cx="78" cy="29" r="8.5" fill="#F2B45E" ${KK}/><circle cx="30" cy="29" r="4" fill="#FFB8C6"/><circle cx="78" cy="29" r="4" fill="#FFB8C6"/>`,
    face: `<ellipse cx="32" cy="74" rx="14" ry="11" fill="#FFF1DC"/><ellipse cx="76" cy="74" rx="14" ry="11" fill="#FFF1DC"/><path d="M54 24v8M48 25l2 7M60 25l-2 7" stroke="#D98E33" stroke-width="2.4" stroke-linecap="round"/><path d="M51 66h6l-3 3z" fill="#FF6B8B" stroke="${INK}" stroke-width="1.2"/>
      <path d="M15 62Q15 14 54 14T93 62" fill="none" stroke="${INK}" stroke-width="5"/><rect x="8" y="54" width="12" height="20" rx="5" fill="#22C58B" ${KK} stroke-width="2.4"/><rect x="88" y="54" width="12" height="20" rx="5" fill="#22C58B" ${KK} stroke-width="2.4"/><path d="M14 72q2 12 20 10" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="35" cy="82" r="3" fill="${INK}"/>`,
    front: `<path d="M20 92q34 14 68 0v10q-2 9-21 9H41q-19 0-21-9z" fill="#5B6BAF" ${KK}/><path d="M48 96v8M60 96v8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`, teeth: 0 },
};
SC.critter = (sp, mood = 'idle', size = 120) => {
  const d = SP[sp] || SP.cat, m = CE[mood] ? mood : 'idle';
  const eyes = `<g class="cr-eyes"${d.eyeUp ? ' transform="translate(0 -28)"' : ''}>${CE[m]}</g>`;
  const mouth = `<g class="cr-mouth">${d.mouth ? (d.mouth[m] || d.mouth.def) : (CM[m] + (d.teeth && (m === 'happy' || m === 'love') ? `<path d="M51.5 70h5v4h-5z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>` : ''))}</g>`;
  return `<svg class="crit sp-${sp} xi-${m}" viewBox="-6 -24 120 146" width="${size}" height="${Math.round(size * 146 / 120)}" aria-hidden="true">
  <ellipse cx="54" cy="116" rx="30" ry="4" fill="rgba(42,35,80,.13)"/>
  <g class="xi-body">${d.back}<path d="${BODY}" fill="${d.fur}" ${KK}/><ellipse cx="54" cy="96" rx="22" ry="13" fill="${d.belly}"/>
  ${d.face}${eyes}${mouth}<circle cx="29" cy="71" r="5" fill="#FF9DB0" opacity=".55"/><circle cx="79" cy="71" r="5" fill="#FF9DB0" opacity=".55"/>
  ${d.front}<circle cx="21" cy="94" r="6" fill="${d.fur}" ${KK}/><circle cx="87" cy="90" r="6" fill="${d.fur}" ${KK}/></g></svg>`;
};
/* đổi riêng mắt + miệng trên SVG đang hiển thị, tránh xóa/tạo lại toàn bộ SVG gây nháy hình trên điện thoại */
SC.setMood = (el, id, mood = 'idle', cast) => {
  const c = (cast || window.STORY.cast)[id], svg = el && el.querySelector('svg');
  if (!c || !svg || c.gecko) return false;
  if (c.sp) {
    const d = SP[c.sp] || SP.cat, m = CE[mood] ? mood : 'idle';
    const mouth = d.mouth ? (d.mouth[m] || d.mouth.def) : (CM[m] + (d.teeth && (m === 'happy' || m === 'love') ? `<path d="M51.5 70h5v4h-5z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>` : ''));
    svg.setAttribute('class', `crit sp-${c.sp} xi-${m}`);
    const ey = svg.querySelector('.cr-eyes'), mo = svg.querySelector('.cr-mouth');
    if (ey) ey.innerHTML = CE[m];
    if (mo) mo.innerHTML = mouth;
    return true;
  }
  if (P.game.setCatMood) { P.game.setCatMood(svg, mood); return true; }
  return false;
};
SC.SPECIES = Object.keys(SP);
})();
