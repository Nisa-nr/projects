/* img/hero.svg: ana sayfa illüstrasyonu (salon + sofra + müzik) */
import { writeFileSync } from 'node:fs';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const arch = (x, y, w, h, c) => `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z" fill="${c}"/>`;
const tree = (x, y, r) => `<rect x="${x - r * .08}" y="${y}" width="${r * .16}" height="${r * 1.6}" fill="#3a0a1c"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5d8a5a"/><circle cx="${x - r * .7}" cy="${y + r * .4}" r="${r * .65}" fill="#5d8a5a"/><circle cx="${x + r * .7}" cy="${y + r * .4}" r="${r * .65}" fill="#477048"/><circle cx="${x + r * .25}" cy="${y + r * .2}" r="${r * .72}" fill="#477048"/>`;
const swag = (x, y, w, d) => `<path d="M${x} ${y}q${w / 2} ${d * 2} ${w} 0" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".8"/>` + rep(11, i => { const t = (i + .5) / 11; return `<circle cx="${(x + w * t).toFixed(1)}" cy="${(y + 4 * d * t * (1 - t) + 5).toFixed(1)}" r="5" fill="#fff6d2"/>`; });
// müzisyen: baş, gövde, bacak
const man = (x, y, c, d, hair) => `<path d="M${x - 11} ${y + 78}l-3 62h12l4-54 4 54h12l-3-62z" fill="#2a0713"/><path d="M${x - 20} ${y + 88}v-46q0-18 20-18t20 18v46z" fill="${c}"/><path d="M${x} ${y + 24}q20 0 20 18v46h-20z" fill="${d}"/><circle cx="${x}" cy="${y + 8}" r="14" fill="#e9a98a"/><path d="M${x - 15} ${y + 8}a15 16 0 0 1 30-2q-14-2-18-8-4 8-12 10z" fill="${hair}"/>`;

writeFileSync(new URL('../img/hero.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 420" width="1440" height="420">
<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#fbc3cf"/><stop offset="1" stop-color="#ffe3d3"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop stop-color="#e98aa1"/><stop offset="1" stop-color="#c8496b"/></linearGradient></defs>
<rect width="1440" height="420" fill="url(#s)"/>
<circle cx="1010" cy="150" r="74" fill="#fff4dc"/>
<path d="M0 262q190-70 400-34t420-40 620 22v90H0z" fill="#f4a9b9"/>
<path d="M0 286q240-44 520-16t920-22v80H0z" fill="#e58aa0"/>
<rect y="290" width="1440" height="130" fill="url(#w)"/>
${rep(12, i => `<path d="M${20 + i * 58} ${304 + (i % 3) * 13}h${26 + i % 4 * 12}" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`)}
<path d="M0 352q220-34 470-14 480-40 970-8v90H0z" fill="#7a1636"/>
<path d="M0 384q360-30 720-8t720-14v58H0z" fill="#5a0f2a"/>
${tree(578, 296, 32)}
<g><path d="M622 186l122-58 122 58z" fill="#7a1636"/><path d="M744 128l122 58H744z" fill="#5a0f2a"/><rect x="636" y="186" width="216" height="160" fill="#fff"/><rect x="744" y="186" width="108" height="160" fill="#fbdde3"/><rect x="628" y="182" width="232" height="9" fill="#fff"/><rect x="636" y="262" width="216" height="6" fill="#f0b9c5"/>${rep(5, i => arch(652 + i * 38, 202, 24, 46, '#7a1636'))}${rep(5, i => arch(652 + i * 38, 280, 24, 66, i === 2 ? '#c8102e' : '#ffd98a'))}<path d="M716 346h56l12 14H704z" fill="#fff"/></g>
${swag(866, 160, 170, 26)}${swag(1036, 160, 170, 26)}${swag(1206, 160, 250, 32)}
<path d="M1036 160v190M1206 160v180" stroke="#fff" stroke-width="5"/>
<g><ellipse cx="1012" cy="398" rx="162" ry="11" fill="#2a0713" opacity=".45"/><path d="M880 326h264l22 68H858z" fill="#fff"/><path d="M1012 326h132l22 68h-154z" fill="#fbdde3"/>${rep(5, i => `<ellipse cx="${904 + i * 54}" cy="344" rx="17" ry="5.5" fill="#f0b9c5"/><path d="M${926 + i * 54} 332v-34" stroke="#fff" stroke-width="4"/><path d="M${926 + i * 54} 290q6 6 0 11-6-5 0-11z" fill="#ffb52e"/>`)}${rep(9, i => `<circle cx="${896 + i * 29}" cy="${328 - i % 2 * 5}" r="${i % 2 ? 9 : 11}" fill="${['#c8102e', '#fff', '#ef86a9'][i % 3]}"/>`)}</g>
<g><path d="M1190 372h250v26h-250z" fill="#3a0a1c"/><path d="M1190 366h250v8h-250z" fill="#ef86a9"/>
${man(1240, 226, '#fff', '#fbdde3', '#3a0a1c')}<path d="M1274 262v104" stroke="#2a0713" stroke-width="4"/><circle cx="1272" cy="256" r="8" fill="#2a0713"/><path d="M1258 278q8-6 14-18" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
${man(1330, 222, '#c8102e', '#a00c25', '#5a2a16')}<path d="M1318 258l22 48q4 18 18 14t10-22" stroke="#f0b93c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M1360 292q8-6 18-3l-7 15z" fill="#f0b93c"/>
<g transform="rotate(8 1402 280)"><rect x="1399" y="196" width="8" height="74" fill="#3a0a1c"/><path d="M1403 262c20 0 24 16 19 30-3 9-5 12 0 20 12 20 4 50-19 50s-31-30-19-50c5-8 3-11 0-20-5-14-1-30 19-30z" fill="#b4562b"/><path d="M1403 262c20 0 24 16 19 30-3 9-5 12 0 20 12 20 4 50-19 50z" fill="#93401d"/></g></g>
</svg>\n`);
