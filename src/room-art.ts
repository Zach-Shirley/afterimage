/**
 * Backgrounds for the kitchen and the bedroom. Like the living room, wall and floor run
 * past the 1000×800 frame so tall phones see more of them.
 */
import type { Ambience } from './render';

const INK = '#4a3426';

/** Gradients every room needs: the sky, and the lamp glow the lighting layer uses. */
function defs(amb: Ambience, extra = ''): string {
  return `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${amb.sky[0]}"/><stop offset="1" stop-color="${amb.sky[1]}"/></linearGradient>
  <radialGradient id="lampglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  ${extra}
</defs>`;
}

/** What shows through a window at (x, y, w, h): clouds by day, stars and a moon at night. */
function sky(amb: Ambience, x: number, y: number, w: number, h: number): string {
  const at = (fx: number, fy: number) => [x + fx * w, y + fy * h].map((n) => n.toFixed(0));
  if (amb.dark > 0.2) {
    const stars = [[0.12, 0.15], [0.35, 0.3], [0.6, 0.1], [0.8, 0.4], [0.25, 0.6], [0.55, 0.55]]
      .map(([fx, fy]) => { const [cx, cy] = at(fx, fy); return `<circle cx="${cx}" cy="${cy}" r="1.3" fill="#fff8dc"/>`; }).join('');
    const [mx, my] = at(0.75, 0.2);
    return `${stars}<circle cx="${mx}" cy="${my}" r="11" fill="#fbf1cf"/><circle cx="${+mx + 6}" cy="${+my - 4}" r="10" fill="${amb.sky[0]}"/>`;
  }
  const [a, b] = at(0.3, 0.25), [c, d] = at(0.7, 0.55);
  return `<g fill="#ffffff" fill-opacity="0.75"><ellipse cx="${a}" cy="${b}" rx="30" ry="9"/><ellipse cx="${+a + 18}" cy="${+b - 7}" rx="18" ry="9"/><ellipse cx="${c}" cy="${d}" rx="24" ry="7"/></g>`;
}

/** Ceiling, picture rail and a pendant lamp above the frame (seen only on tall screens). */
function ceiling(x: number, shade: string): string {
  return `<rect y="-800" width="1000" height="600" fill="#e6d4b6"/>
<rect y="-212" width="1000" height="22" fill="#f7ecd8" stroke="${INK}" stroke-width="1.5"/>
<rect y="-190" width="1000" height="9" fill="#e2c9a4" stroke="${INK}" stroke-width="1.2"/>
<g class="pendant"><path d="M${x} -190 V-110" stroke="${INK}" stroke-width="3"/><path d="M${x - 30} -110 h60 l12 50 h-84z" fill="${shade}" stroke="${INK}" stroke-width="1.5"/><circle cx="${x}" cy="-56" r="7" fill="#fff3c4" stroke="${INK}" stroke-width="1.2"/></g>`;
}

export function renderKitchen(amb: Ambience): string {
  const tiles = [];
  for (let y = 400; y < 548; y += 28) tiles.push(`<path d="M0 ${y} H1000" stroke="#d9d3c3" stroke-width="1.2"/>`);
  for (let x = 0; x < 1000; x += 40) tiles.push(`<path d="M${x} 400 V548" stroke="#d9d3c3" stroke-width="1.2"/>`);
  const floorTiles = Array.from({ length: 34 }, (_, i) => `<path d="M${-800 + i * 60} 712 l${900} 900" stroke="#b9a07c" stroke-width="1.2" opacity="0.6"/><path d="M${1800 - i * 60} 712 l${-900} 900" stroke="#b9a07c" stroke-width="1.2" opacity="0.6"/>`).join('');
  const doors = [[10, 190], [200, 190], [640, 170], [820, 170]].map(([x, w]) =>
    `<rect x="${x + 8}" y="576" width="${w - 16}" height="116" rx="4" fill="#87a597" stroke="${INK}" stroke-width="1.4"/><circle cx="${x + w / 2}" cy="592" r="4" fill="#e8d6a8" stroke="${INK}" stroke-width="1"/>`).join('');
  return `${defs(amb, '<clipPath id="kfloor"><rect y="712" width="1000" height="1100"/></clipPath>')}
<rect y="-800" width="1000" height="1360" fill="#eef0e2"/>
${ceiling(520, '#e0a43c')}
<rect y="400" width="1000" height="148" fill="#f7f3e8"/>
${tiles.join('')}
<!-- window over the sink -->
<rect x="398" y="68" width="244" height="254" rx="4" fill="#f5eee0" stroke="${INK}" stroke-width="2"/>
<rect x="412" y="82" width="216" height="226" fill="url(#sky)"/>
${sky(amb, 412, 82, 216, 226)}
<path d="M520 82 v226 M412 196 h216" stroke="#f5eee0" stroke-width="8"/>
<rect x="412" y="82" width="216" height="226" fill="none" stroke="${INK}" stroke-width="1.5"/>
<path d="M392 66 h256 v30 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0z" fill="#d98c5f" stroke="${INK}" stroke-width="1.5"/>
<rect x="392" y="330" width="256" height="12" rx="3" fill="#efe5d2" stroke="${INK}" stroke-width="1.5"/>
<!-- open shelves and the utensil rail -->
${[150, 260].map((y) => `<path d="M50 ${y + 9} v16 l14 -16z M250 ${y + 9} v16 l-14 -16z" fill="#8a5a3c" stroke="${INK}" stroke-width="1.2"/><rect x="26" y="${y}" width="268" height="10" rx="2" fill="#9a6a45" stroke="${INK}" stroke-width="1.5"/>`).join('')}
<path d="M36 282 H300" stroke="#8b9096" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="282" r="5" fill="#6a6a72"/><circle cx="300" cy="282" r="5" fill="#6a6a72"/>
<!-- spice shelf -->
<rect x="700" y="330" width="260" height="9" rx="2" fill="#9a6a45" stroke="${INK}" stroke-width="1.5"/>
<path d="M716 339 v14 l12 -14z M944 339 v14 l-12 -14z" fill="#8a5a3c" stroke="${INK}" stroke-width="1.2"/>
<!-- floor -->
<rect y="712" width="1000" height="1100" fill="#e2cfab"/>
<g clip-path="url(#kfloor)">${floorTiles}</g>
<!-- cabinets, counter and sink -->
<rect y="564" width="1000" height="136" fill="#7e9c8f" stroke="${INK}" stroke-width="1.5"/>
${doors}
<rect y="700" width="1000" height="12" fill="#5e756b"/>
<path d="M520 548 v-62 q0 -14 -16 -14 h-14" fill="none" stroke="#8b9096" stroke-width="7" stroke-linecap="round"/>
<path d="M540 520 h-10" stroke="#8b9096" stroke-width="5" stroke-linecap="round"/>
<rect x="-4" y="548" width="1008" height="17" rx="3" fill="#e6dcc8" stroke="${INK}" stroke-width="1.6"/>
<path d="M420 552 h200 l-8 9 h-184z" fill="#b9bfc4" stroke="${INK}" stroke-width="1.4"/>
`;
}

export function renderBedroom(amb: Ambience): string {
  const drawers = [578, 616, 654].map((y) => `<rect x="44" y="${y}" width="212" height="32" rx="3" fill="#c59a72" stroke="${INK}" stroke-width="1.3"/><path d="M134 ${y + 16} h32" stroke="#7a4e34" stroke-width="4" stroke-linecap="round"/>`).join('');
  const boards = Array.from({ length: 30 }, (_, i) => `<path d="M0 ${640 + i * 34} H1000" stroke="#a9805a" stroke-width="1.4" opacity="0.5"/>`).join('');
  return `${defs(amb, '<pattern id="bwall" patternUnits="userSpaceOnUse" width="48" height="48"><rect width="48" height="48" fill="#f1dfd4"/><path d="M24 18 l4 6 l-4 6 l-4 -6z" fill="#e3c3b6"/></pattern>')}
<rect y="-800" width="1000" height="1412" fill="url(#bwall)"/>
${ceiling(610, '#9bb2c9')}
<rect y="598" width="1000" height="14" fill="#efe2d0" stroke="${INK}" stroke-width="1.2"/>
<rect y="612" width="1000" height="1200" fill="#c79f78"/>
${boards}
<!-- window with sheer curtains -->
<rect x="44" y="66" width="212" height="236" rx="4" fill="#f5eee0" stroke="${INK}" stroke-width="2"/>
<rect x="58" y="80" width="184" height="208" fill="url(#sky)"/>
${sky(amb, 58, 80, 184, 208)}
<path d="M150 80 v208" stroke="#f5eee0" stroke-width="7"/>
<rect x="58" y="80" width="184" height="208" fill="none" stroke="${INK}" stroke-width="1.5"/>
<path d="M36 58 h228" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/>
<path d="M40 60 q16 110 2 238 h26 q-6 -120 6 -238z M260 60 q-16 110 -2 238 h-26 q6 -120 -6 -238z" fill="#f4ead8" fill-opacity="0.9" stroke="${INK}" stroke-width="1.3"/>
<rect x="36" y="310" width="228" height="10" rx="3" fill="#efe5d2" stroke="${INK}" stroke-width="1.5"/>
<!-- wall shelf -->
<rect x="40" y="420" width="220" height="8" rx="2" fill="#9a6a45" stroke="${INK}" stroke-width="1.5"/>
<path d="M60 428 v12 l10 -12z M240 428 v12 l-10 -12z" fill="#8a5a3c" stroke="${INK}" stroke-width="1.2"/>
<!-- dresser -->
<rect x="34" y="570" width="232" height="120" fill="#b5885f" stroke="${INK}" stroke-width="1.6"/>
${drawers}
<path d="M46 690 v12 M254 690 v12" stroke="#6b4a34" stroke-width="7" stroke-linecap="round"/>
<rect x="26" y="560" width="248" height="12" rx="3" fill="#c59a72" stroke="${INK}" stroke-width="1.6"/>
<!-- bed -->
<path d="M420 700 V400 q0 -70 190 -70 q190 0 190 70 V700z" fill="#7d5a7a" stroke="${INK}" stroke-width="2"/>
<path d="M440 540 V410 q0 -56 170 -56 q170 0 170 56 V540" fill="none" stroke="#6a4a68" stroke-width="3"/>
<rect x="408" y="540" width="404" height="38" rx="12" fill="#f6efe4" stroke="${INK}" stroke-width="1.8"/>
<path d="M404 576 h412 v108 q-206 18 -412 0z" fill="#8fa7c4" stroke="${INK}" stroke-width="1.8"/>
<path d="M404 598 h412" stroke="#e9eef5" stroke-width="8"/>
<path d="M420 690 v14 M800 690 v14" stroke="#4e3550" stroke-width="7" stroke-linecap="round"/>
<!-- nightstands -->
<rect x="300" y="540" width="90" height="10" rx="2" fill="#c59a72" stroke="${INK}" stroke-width="1.5"/>
<rect x="306" y="550" width="78" height="92" fill="#b5885f" stroke="${INK}" stroke-width="1.4"/>
<path d="M330 586 h30" stroke="#7a4e34" stroke-width="4" stroke-linecap="round"/>
<path d="M312 642 v52 M378 642 v52" stroke="#6b4a34" stroke-width="6" stroke-linecap="round"/>
<rect x="816" y="550" width="118" height="96" fill="#6e4a32" stroke="${INK}" stroke-width="1.4"/>
<rect x="822" y="622" width="106" height="8" fill="#b5885f" stroke="${INK}" stroke-width="1.2"/>
<rect x="810" y="540" width="130" height="10" rx="2" fill="#c59a72" stroke="${INK}" stroke-width="1.5"/>
<path d="M822 646 v48 M928 646 v48" stroke="#6b4a34" stroke-width="6" stroke-linecap="round"/>
<!-- rug -->
<rect x="360" y="716" width="460" height="74" rx="10" fill="#d7a28c" stroke="${INK}" stroke-width="1.5"/>
<rect x="374" y="726" width="432" height="54" rx="6" fill="none" stroke="#f3dccf" stroke-width="3" stroke-dasharray="10 6"/>
`;
}
