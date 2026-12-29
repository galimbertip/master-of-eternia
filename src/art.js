/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: art.js — illustrazioni originali in SVG (carte, simboli,
 *  bustina, dorso e paesaggi). Nessuna risorsa esterna.
 *  Ogni disegno diventa UNA classe CSS: il browser lo prepara una
 *  volta sola e la partita resta leggera anche con tante carte.
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const INK = '#160a24';
  const P = (d, f, x) => '<path d="' + d + '" fill="' + (f || 'none') + '" ' + (x || '') + '/>';
  const L = (d, c, w, x) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" ' + (x || '') + '/>';
  const E = (x, y, rx, ry, f, o) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry == null ? rx : ry) + '" fill="' + f + '" ' + (o || '') + '/>';
  const N = 'stroke="none"';
  const both24 = (s) => s + '<g transform="matrix(-1 0 0 1 24 0)">' + s + '</g>';
  const flip = (s) => '<g transform="matrix(-1 0 0 1 120 0)">' + s + '</g>';
  const both = (s) => s + flip(s);
  const at = (x, y, k, r, s) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + k + ')">' + s + '</g>';

  // ---------------------------------------------------------
  // sfondi: il cielo dice la Via, il profilo all'orizzonte la fazione
  // ---------------------------------------------------------
  const SKY = {
    G: ['#fff0a8', '#e39a2e', '#7d3b1c'], A: ['#bfe9ff', '#3f7fd6', '#1b2a72'], B: ['#dcf59a', '#4fa84c', '#164a34'],
    T: ['#ffd9a0', '#dd6a3a', '#5e2330'], O: ['#e3a6ff', '#7c3fc0', '#26104f'], N: ['#e6edf5', '#8096b4', '#38425f']
  };
  const LAND = {
    eroi: 'M0 84V60h8v-8h5v-6h5v6h5v8h10l10 6h34l12-8h6v-12l5-7 5 7v10h15v26z',
    malvagi: 'M0 84V56l10-22 8 16 7-9 10 21 12 6h28l9-14 8 6 10-28 9 20 9-9v41z',
    neutrale: 'M0 84V62q18-14 36-4t40-2 44-4v32z'
  };
  function backdrop(via, faction) {
    const s = SKY[via || 'N'];
    let rays = '';
    for (let i = 0; i < 12; i++) rays += '<path d="M60 34L' + (60 + 110 * Math.cos(i * Math.PI / 6)).toFixed(0) + ' ' + (34 + 110 * Math.sin(i * Math.PI / 6)).toFixed(0) +
      'L' + (60 + 110 * Math.cos(i * Math.PI / 6 + 0.2)).toFixed(0) + ' ' + (34 + 110 * Math.sin(i * Math.PI / 6 + 0.2)).toFixed(0) + 'z"/>';
    return '<defs><radialGradient id="k" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="' + s[0] + '"/><stop offset=".45" stop-color="' + s[1] +
      '"/><stop offset="1" stop-color="' + s[2] + '"/></radialGradient></defs><rect width="120" height="84" fill="url(#k)"/>' +
      '<g fill="#fff" opacity=".13">' + rays + '</g>' + P(LAND[faction] || LAND.neutrale, s[2], 'opacity=".75"');
  }

  // ---------------------------------------------------------
  // pezzi in comune dei personaggi
  // ---------------------------------------------------------
  const HEAD = 'M45 27C45 11 75 11 75 27L74 41C73 50 66 56 60 56C54 56 47 50 46 41Z';
  const BODY = 'M10 86C9 68 22 60 46 57V48H74V57C98 60 111 68 110 86Z';
  const head = (c) => P(HEAD, c) + P('M64 15C75 16 75 24 75 27L74 41C73 50 66 56 60 56C68 46 69 30 64 15Z', '#000', N + ' opacity=".17"');
  const body = (c, chest) => P(BODY, c) + P('M46 54Q60 66 74 54V58Q60 70 46 58Z', '#000', N + ' opacity=".25"') +
    P('M82 59C101 62 111 69 110 86H88Q94 70 82 59Z', '#000', N + ' opacity=".2"') + (chest ? L('M60 68V84M34 78Q48 84 60 76Q72 84 86 78', '#0005', 2) : '');
  const eyes = (iris, o) => {
    o = o || {}; const y = o.y || 34, w = o.white || '#fff';
    return both(P('M48 ' + y + 'Q53 ' + (y - 4) + ' 58 ' + (y + 1) + 'Q53 ' + (y + 4) + ' 48 ' + y + 'Z', w, 'stroke-width="1.2"') + E(54, y, 2, 2.2, iris, N) +
      L('M46 ' + (y - (o.calm ? 5 : 6)) + 'L58 ' + (y - (o.calm ? 6 : 2.5)), o.brow || INK, 2.6));
  };
  const mouth = (t) => L(t === 'ghigno' ? 'M52 47Q61 52 68 44' : t === 'urlo' ? 'M54 46h12' : 'M55 47Q60 49 65 47', INK, 2);
  const nose = L('M61 36L63 41L59 42', '#0006', 1.6);
  const pads = (c, hi) => both(P('M6 78C6 62 18 57 34 58C38 66 34 76 24 80Z', c) + L('M12 72Q15 63 27 62', hi || '#fff8', 2));
  const blade = (k) => P('M0-44L6-34V8H-6V-34Z', k || '#e6eef7') + P('M0-44L6-34V8H0Z', '#8fa3bd', N) + L('M0-34V4', '#fff', 1.4) +
    P('M-14 8H14L10 14H-10Z', '#f0c23f') + P('M-3 14H3V26H-3Z', '#7a4a22') + E(0, 28, 4, 4, '#f0c23f');
  const bolt = (d, c) => L(d, c || '#fff36b', 7, 'opacity=".55"') + L(d, '#fffbe0', 3);

  const bob = (c, d) => P('M42 46C37 20 44 7 60 7C76 7 83 20 78 46L73 47C74 36 73 28 71 24Q60 28 49 24C47 28 46 36 47 47Z', c) + L('M50 12Q58 8 66 11M44 40Q42 28 46 20', d, 2);
  const harness = (c, m) => L('M34 60L60 76L86 60M60 76V86', INK, 9) + L('M34 60L60 76L86 60M60 76V86', c, 5) + E(60, 74, 9, 8, m) + L('M60 69V79M55 74H65', '#f7e6b0', 2.6);

  function cat(base, stripe, belly, o) {
    let s = P('M18 86C18 58 34 50 60 50S102 58 102 86Z', base) + both(P('M34 30L26 8L48 16Z', base) + P('M35 24L31 14L42 18Z', belly, N));
    s += P('M28 40C28 18 44 12 60 12S92 18 92 40C92 58 78 66 60 66S28 58 28 40Z', base) + both(E(51, 52, 11, 9, belly, N));
    if (stripe) s += both(P('M28 34L40 37L29 41ZM30 47L41 46L33 53ZM45 13L50 25L52 12Z', stripe, N) + P('M22 72L36 74L20 79Z', stripe, N)) + P('M57 12L60 26L63 12Z', stripe, N);
    if (o.armor) s += P('M34 28C36 10 84 10 86 28L80 34L66 30L60 44L54 30L40 34Z', o.armor) + L('M42 22Q60 12 78 22', '#fff9', 2) + both(P('M36 26L22 24L36 16Z', '#f0c23f'));
    s += both(o.scared ? E(48, 37, 8, 9, '#fff') + E(50, 38, 2.4, 2.8, INK, N) + L('M38 25L52 21', INK, 2.4)
      : P('M38 34L55 41Q46 47 38 34Z', o.eye, 'stroke-width="1.6"') + P('M48 38L50 43L46 41Z', INK, N));
    s += P('M54 47H66L60 53Z', o.nose || '#3a1d2e');
    s += o.scared ? L('M50 60Q53 56 56 60T62 60T68 60T72 59', INK, 2.2) + P('M90 14Q96 22 91 25Q86 23 90 14Z', '#bfe9ff')
      : o.roar ? P('M44 54Q60 60 76 54Q74 72 60 72T44 54Z', '#5c1024') + P('M47 56L53 57L51 66ZM73 56L67 57L69 66Z', '#fff', 'stroke-width="1.2"')
        : L('M60 53V57M48 58Q54 62 60 57Q66 62 72 58', INK, 2) + both(P('M50 60L54 61L52 66Z', '#fff', 'stroke-width="1"'));
    return s + both(L('M40 53L22 50M40 57L24 60', '#fff7', 1.2));
  }

  // ---------------------------------------------------------
  // illustrazioni: guerrieri
  // ---------------------------------------------------------
  const SKIN = '#f0b985', TAN = '#d99a63';
  const A = {
    adam: () => body('#f7f3ea') + both(P('M16 86C16 68 28 61 46 58L52 86Z', '#d8568c') + L('M44 62L49 84', '#ffd6e6', 2)) + P('M46 56L60 70L74 56L70 52H50Z', SKIN) + head(SKIN) + bob('#f7d560', '#fff3b0') + eyes('#3b82d6', { calm: 1, brow: '#a87420' }) + nose + mouth(),
    adam_b: () => bolt('M104 0L96 14L106 18L98 34') + at(97, 44, 1, 14, blade()) + body(TAN, 1) + harness('#b9c2cf', '#c8352e') + P('M84 62Q92 44 100 60L108 82H90Z', TAN) + P('M92 56H104V66H92Z', '#c8352e') + head(TAN) + bob('#ffd94a', '#fff6b8') + eyes('#2f7fd6', { brow: '#94601a' }) + nose + mouth(),
    cringer: () => cat('#5fb552', '#f3cf3e', '#d8f0a6', { scared: 1 }),
    cringer_b: () => cat('#3f9c42', '#f3b92e', '#cfe88f', { armor: '#c4372f', eye: '#fff27a', roar: 1 }),
    panthor: () => cat('#7a4bb0', null, '#a67ad6', { eye: '#e9ff6a' }),
    panthor_b: () => cat('#5b2d92', null, '#8f5fc6', { armor: '#5a6577', eye: '#ff5b4a', roar: 1 }),
    orko: () => at(22, 48, 1, 0, E(0, 0, 9, 9, '#7fe0ff', 'opacity=".5" ' + N) + P('M0-9L3-3L9 0L3 3L0 9L-3 3L-9 0L-3-3Z', '#fff', N)) + P('M30 86Q34 56 60 56T90 86Z', '#d23b34') + P('M52 66H68V82H52Z', '#fff', 'opacity="0"') + E(60, 74, 9, 8, 'none', 'stroke="#ffe27a" stroke-width="4"') + P('M34 58Q60 46 86 58Q88 68 60 66T34 58Z', '#8c5bd0') + E(60, 42, 21, 16, '#1c1740') + both(E(51, 42, 5, 6.5, '#ffe34d') + E(52, 43, 1.8, 3, INK, N)) + P('M22 35Q40 26 48 28L58 2Q76 6 72 26Q88 28 98 36Q60 46 22 35Z', '#d23b34') + L('M42 32Q60 37 80 31', '#ffe27a', 3) + both(P('M37 40L20 34L36 50Z', '#6c8fe0')),
    teela: () => L('M100 86V10', INK, 7) + L('M100 86V10', '#d9a53a', 3.6) + P('M100 16Q84 8 92 0Q94 8 100 6Q106 8 108 0Q116 8 100 16Z', '#f0c23f') + body(SKIN) + P('M30 62Q46 58 48 64Q60 74 72 64Q74 58 90 62L84 86H36Z', '#fbf7ec') + P('M44 68Q60 80 76 68L72 86H48Z', '#e4a92f') + E(60, 76, 4, 4, '#d23b34') + pads('#e4a92f') + P('M40 44C34 20 42 6 60 4C78 6 86 20 80 44L84 56Q76 56 74 46H46Q44 56 36 56Z', '#b3441f') + head(SKIN) + P('M44 30Q46 12 60 12T76 30Q68 24 60 24T44 30Z', '#c95526') + P('M44 27L60 21L76 27V31L60 26L44 31Z', '#ffd75a') + E(60, 23, 3, 3, '#3fb0e8') + eyes('#3a8f4b', { calm: 1, y: 36, brow: '#7a2b12' }) + nose + P('M55 47Q60 45 65 47Q60 52 55 47Z', '#c0413f', 'stroke-width="1"'),
    buzzoff: () => both(P('M36 58Q-6 40 2 8Q30 6 46 54Z', '#dff6ff', 'opacity=".8"') + L('M10 16Q22 34 40 54M6 30L24 38', '#8fc3e0', 1.6)) + body('#e8b92e') + P('M20 70Q60 84 100 70V76Q60 90 20 76Z', '#2b1c14', N) + L('M34 62Q60 74 86 62', '#2b1c14', 5) + both(L('M52 14Q46 2 36 4', INK, 3) + E(35, 4, 3.5, 3.5, '#e8b92e')) + head('#e8b92e') + both(E(48, 30, 11, 13, '#c0302c') + E(45, 25, 3.5, 4, '#ff9f92', N) + L('M41 34L56 28M43 24L55 38', '#0003', 1)) + P('M52 46L60 43L68 46L64 54L60 50L56 54Z', '#6b3d14'),
    manatarms: () => P('M88 28L112 12L118 20L96 40Z', '#9aa7b8') + E(114, 15, 4, 5, '#ff8a3d') + body('#3f8a4a') + P('M34 60Q60 72 86 60L80 86H40Z', '#d8772c') + L('M60 68V86M42 76H78', '#7d3a12', 2) + E(48, 70, 1.6, 1.6, '#ffe2b0', N) + E(72, 70, 1.6, 1.6, '#ffe2b0', N) + pads('#d8772c') + head(SKIN) + P('M42 40C40 8 80 8 78 40L72 42V28H48V42Z', '#3f8a4a') + P('M42 27H78V21Q60 14 42 21Z', '#d8772c') + E(60, 21, 4, 3.5, '#ffd75a') + eyes('#5a3a1c', { y: 36, calm: 1 }) + nose + P('M50 47Q56 41 60 45Q64 41 70 47Q65 50 60 48Q55 50 50 47Z', '#6b3f1d'),
    stratos: () => both(P('M36 60L30 24L22 36L20 12L12 30L6 10L2 40Q8 70 34 80Z', '#d23f36') + L('M12 30L22 62M22 36L30 64', '#ffb49a', 2)) + body('#7f93ad', 1) + P('M44 58L60 66L76 58L70 74H50Z', '#d23f36') + E(60, 67, 4, 4, '#ffd75a') + P('M42 48Q40 10 60 6Q80 10 78 48L70 44H50Z', '#6d829e') + head('#e2b68e') + P('M46 40L50 56L60 62L70 56L74 40Q60 48 46 40Z', '#94a8c0') + P('M44 26Q60 8 76 26V30H44Z', '#6d829e') + both(E(52, 34, 8, 6.5, '#ffb02e') + E(50, 32, 2.6, 2, '#fff3c4', N)) + L('M43 33H36M77 33H84', INK, 3) + L('M56 47H64', INK, 2),
    manefaces: () => body('#3f7fc4') + P('M36 60Q60 72 84 60L78 86H42Z', '#e07a34') + pads('#e07a34') + E(26, 34, 13, 17, '#4f9e4a') + P('M17 30L30 34L20 38Z', '#ffe34d') + P('M16 42L28 46L18 48Z', '#fff') + E(94, 34, 13, 17, '#a9b6c6') + P('M90 28H104V34H90Z', '#ff4d3d') + L('M92 42H102M95 39V45M99 39V45', INK, 1.6) + P('M34 52V20Q36 4 60 4T86 20V52L76 58H44Z', '#c03a30') + P('M42 48V24Q44 14 60 14T78 24V48L70 54H50Z', INK) + '<g transform="translate(7 6) scale(.88)">' + head(SKIN) + eyes('#3a6fc0') + nose + mouth('urlo') + '</g>' + L('M42 9Q60 2 78 9', '#ff9d8a', 2.4) + L('M30 20A20 24 0 0 0 28 50', '#fff5', 2),
    ramman: () => body('#a8322c') + L('M36 62L60 80L84 62', '#f0c23f', 4) + both(P('M2 86C0 62 14 54 34 58Q42 70 32 86Z', '#7f8ea3') + E(15, 68, 3, 3, '#dbe5f0', 'stroke-width="1.2"') + E(26, 66, 3, 3, '#dbe5f0', 'stroke-width="1.2"')) + P('M36 56V34H84V56Q60 66 36 56Z', SKIN) + P('M32 40C28 4 46 0 60 0S92 4 88 40Q60 30 32 40Z', '#93a3b8') + P('M66 0C92 4 92 24 88 40Q80 36 74 35Q80 14 66 0Z', '#5d6c82', N) + L('M42 12Q48 5 58 5', '#fff', 3) + L('M33 34Q60 25 87 34', INK, 2) + both(E(41, 33, 1.6, 1.6, INK, N) + E(53, 30, 1.6, 1.6, INK, N)) + eyes('#5a3a1c', { y: 43 }) + L('M50 54Q60 50 70 54', INK, 2.6),
    maga: () => both(P('M40 56L0 8L8 34L-2 30L10 50L0 50L22 76L44 80Z', '#f4f1fa') + L('M6 16L36 58M8 38L34 64', '#7fa6e6', 2.4) + P('M0 8L8 34L-2 30Z', '#e07a34', N)) + body(SKIN) + P('M26 62Q44 58 60 74Q76 58 94 62L88 86H32Z', '#eef2fb') + P('M52 68H68L60 86Z', '#3f7fd6') + E(60, 66, 5, 5, '#ffd75a') + P('M38 54Q34 6 60 4T82 54L74 44H46Z', '#f4f1fa') + head(SKIN) + P('M42 32Q42 6 60 4T78 32L68 25L60 34L52 25Z', '#f4f1fa') + P('M54 12L60 2L66 12L60 28Z', '#f0a52e') + both(E(51, 18, 2.6, 2.6, '#3f7fd6') + L('M44 26L40 10', '#e07a34', 3)) + eyes('#2f9ec8', { y: 37, calm: 1, brow: '#7d5a3a' }) + P('M55 48Q60 46 65 48Q60 53 55 48Z', '#c0413f', 'stroke-width="1"'),
    randor: () => body('#4a3aa8') + P('M12 86Q12 62 44 57L60 74L76 57Q108 62 108 86H92Q90 72 74 68L60 84L46 68Q30 72 28 86Z', '#fbf5e4') + both(L('M24 70L22 74M38 64L37 68M20 80L19 83', INK, 2.4)) + E(60, 76, 6, 6, '#f0c23f') + P('M42 44Q38 14 60 12T78 44Z', '#7c4a24') + head(SKIN) + P('M45 34Q46 46 52 45L60 43L68 45Q74 46 75 34L76 46Q74 64 60 66T44 46Z', '#8a5429') + L('M52 52L54 60M60 54V63M68 52L66 60', '#c48a52', 1.8) + L('M55 49H65', INK, 2) + eyes('#4b6a2f', { calm: 1, brow: '#5c3416' }) + nose + P('M42 25L38 2L50 12L60-2L70 12L82 2L78 25Q60 19 42 25Z', '#ffd24a') + L('M44 21Q60 15 76 21', '#fff5c0', 2) + E(60, 14, 3.4, 4, '#d23b34') + E(47, 16, 2.4, 2.4, '#3f9ce0') + E(73, 16, 2.4, 2.4, '#3f9ce0'),
    clawful: () => both(L('M30 80L10 84', INK, 2)) + body('#c43a2a') + L('M36 66Q60 78 84 66M40 76Q60 88 80 76', '#ff9a78', 2.4) + P('M86 70Q84 48 92 42Q76 30 84 10Q92 2 100 8Q94 20 98 28Q104 16 116 10Q124 34 108 46Q108 62 100 76Z', '#d9452f') + L('M88 14Q84 26 92 36M112 20Q114 32 106 40', '#ffb59a', 2.4) + P('M38 40C36 16 50 14 60 14S84 16 82 40Q80 58 60 58T38 40Z', '#d9452f') + both(L('M50 18L46 8', INK, 5) + L('M50 18L46 8', '#d9452f', 2.4) + E(46, 8, 6, 6, '#fff27a') + E(47, 9, 2, 3, INK, N) + P('M40 30L30 24L38 40Z', '#b22c1e')) + P('M44 40Q60 34 76 40Q72 54 60 54T44 40Z', '#4a0f14') + P('M47 40L51 47L55 39L59 46L63 39L67 47L72 40Q60 35 47 40Z', '#fff', 'stroke-width="1"') + L('M46 24Q60 18 74 24', '#ffb59a', 2),
    beastman: () => body('#d2622a', 1) + L('M34 60L60 74L86 60', INK, 8) + L('M34 60L60 74L86 60', '#4a5fae', 4.6) + E(60, 73, 6, 6, '#c8352e') + P('M60 0L68 6L78 4L82 13L92 18L90 28L98 38L90 44L92 56L80 58L74 68L60 62L46 68L40 58L28 56L30 44L22 38L30 28L28 18L38 13L42 4L52 6Z', '#d2622a') + L('M34 22L40 28M86 22L80 28M32 48L40 46M88 48L80 46', '#ffb06a', 2.4) + E(60, 38, 20, 20, '#f0b06e') + both(P('M40 32Q48 24 58 31L56 38Q46 40 40 32Z', '#3f63b8') + P('M46 32L56 35Q50 39 46 32Z', '#fff36b', 'stroke-width="1"') + E(52, 34.5, 1.5, 2, INK, N)) + P('M55 39H65L60 44Z', '#7a3418') + P('M46 47Q60 44 74 47Q70 57 60 57T46 47Z', '#4a0f14') + P('M48 48L53 47L51 40ZM72 48L67 47L69 40Z', '#fff', 'stroke-width="1.2"'),
    triklops: () => at(20, 48, .9, -18, blade('#d3f2c4')) + body(TAN) + P('M32 60Q60 72 88 60L82 86H38Z', '#3f8f5c') + L('M42 70L60 80L78 70', '#c4f0b4', 2.4) + pads('#3f8f5c') + head(TAN) + P('M40 44V20Q42 4 60 4T80 20V44L74 42H46Z', '#2f6d78') + P('M34 22H86V42H34Z', '#4fa5a8') + L('M36 25H84', '#c9f5f0', 2) + E(60, 32, 9, 9, '#fff') + E(60, 32, 5, 5, '#e0412f') + E(60, 32, 2, 2, INK, N) + E(39, 32, 4.5, 8, '#7fe06a') + E(37.5, 32, 1.6, 3, INK, N) + E(81, 32, 4.5, 8, '#5cc4ff') + E(82.5, 32, 1.6, 3, INK, N) + L('M52 50Q60 47 68 50', INK, 2.4),
    evillyn: () => L('M22 86V30', INK, 7) + L('M22 86V30', '#8d7ab8', 3.6) + E(22, 20, 17, 17, '#d05bff', N + ' opacity=".35"') + E(22, 20, 11, 11, '#e09bff') + E(18, 16, 3.4, 3.4, '#fff', N) + P('M20 86Q12 58 40 46H80Q108 58 100 86Z', '#4a1f86') + body('#f3e2a6') + P('M30 62Q46 58 49 66Q60 76 71 66Q74 58 90 62L84 86H36Z', '#6a37b0') + L('M49 66Q60 76 71 66', '#e8b9ff', 2.4) + E(60, 78, 4, 4, '#7fe0c4') + pads('#6a37b0') + P('M42 48Q30 20 40 0L50 12L60-2L70 12L80 0Q90 20 78 48L72 44H48Z', '#6a37b0') + head('#f3e2a6') + P('M43 34Q42 16 60 12T77 34L66 24L60 32L54 24Z', '#6a37b0') + E(60, 18, 3.4, 4.4, '#7fe0c4') + L('M46 18L43 8M74 18L77 8', '#c79af0', 2.4) + eyes('#8a35c0', { y: 37, brow: '#fff' }) + P('M54 47Q60 45 67 46Q61 52 54 47Z', '#8a1f5e', 'stroke-width="1"'),
    trapjaw: () => body('#58a894', 1) + L('M34 60L60 74L86 60', '#8a2320', 5) + P('M86 62L106 58L114 74L96 84Z', '#66758a') + L('M106 60L106 38', INK, 8) + L('M106 60L106 38', '#aebaca', 4.6) + L('M106 38Q106 20 116 24Q122 32 112 36', INK, 7) + L('M106 38Q106 20 116 24Q122 32 112 36', '#dfe8f2', 3.4) + head('#58a894') + P('M42 28Q40 4 60 2T78 28L74 32H46Z', '#a52c26') + L('M46 14Q52 6 62 6', '#ff9d8a', 2.4) + P('M42 24H78V30H42Z', '#66758a') + both(P('M46 34L58 37Q50 42 46 34Z', '#ff5140', 'stroke-width="1.4"') + E(43, 42, 4, 4, '#dfe8f2')) + P('M40 42H80L76 60Q60 68 44 60Z', '#8a98ab') + P('M44 44L48 52L52 44L56 52L60 44L64 52L68 44L72 52L76 44Z', '#eef4fa', 'stroke-width="1.4"') + L('M48 59Q60 63 72 59', '#dfe8f2', 2),
    merman: () => body('#4fa552') + P('M30 60Q60 74 90 60L84 86H36Z', '#e0a52e') + L('M40 70Q46 76 52 70T64 70T76 70M42 80Q48 86 54 80T66 80T78 80', '#8a5a10', 2.2) + pads('#e0a52e') + both(P('M44 40L18 24L26 40L16 46L28 52L24 62L46 54Z', '#8fd0a0') + L('M42 42L26 34M42 48L28 50', '#2c6e4a', 1.8)) + P('M50 14L54 0L60 8L66 0L70 14Z', '#8fd0a0') + P('M40 32Q42 10 60 10T80 32Q82 60 60 60T40 32Z', '#57b85a') + both(E(49, 29, 8, 9, '#ffe94d') + E(50, 30, 2.6, 5, INK, N) + E(47, 25, 2, 2, '#fff', N)) + E(57, 40, 1.2, 1.6, INK, N) + E(63, 40, 1.2, 1.6, INK, N) + P('M42 48Q60 40 78 48Q72 56 60 56T42 48Z', '#6e1530') + P('M46 48L49 52L52 46L55 51L58 45L61 51L65 45L68 51L72 47Q60 42 46 48Z', '#fff', 'stroke-width=".9"') + L('M50 16Q60 12 70 16', '#c4f0a8', 2),
    faker: () => body('#4e92d8', 1) + harness('#5a6577', '#e07a34') + P('M80 68H98V82H80Z', '#2b3346') + E(86, 75, 3, 3, '#ffd24a', 'stroke-width="1.2"') + L('M92 71V79M95 71V79', '#7fe06a', 1.6) + head('#4e92d8') + P('M62 16C75 16 75 24 75 27L74 41Q72 50 66 53L64 40L67 34L62 28Z', '#aebaca') + L('M68 44L72 45M67 48L70 49', INK, 1.4) + bob('#e8702a', '#ffc08a') + eyes('#2f55a0', { brow: '#8a3410' }) + E(66, 34, 5, 5, '#2b1020') + E(66, 34, 2.6, 2.6, '#ff4d3d', N) + mouth('urlo') + both(E(43, 40, 3, 3, '#aebaca')),
    whiplash: () => P('M92 86Q122 70 112 40Q108 20 90 18Q104 28 100 44Q98 60 78 70Z', '#5f9a3c') + L('M96 74Q112 62 106 40', '#c8e58a', 2.4) + body('#78b548', 1) + P('M34 60L60 76L86 60L80 56L60 68L40 56Z', '#7a4a9a') + both(P('M42 34L24 20L30 34L18 34L30 44L22 52L44 52Z', '#5f9a3c')) + P('M40 28Q42 10 60 10T80 28Q86 46 74 56Q60 66 46 56Q34 46 40 28Z', '#78b548') + P('M54 12L60 4L66 12L62 26H58Z', '#5f9a3c') + both(P('M42 28L56 33Q48 41 42 28Z', '#ffd22e') + P('M49 31L51 36L48 35Z', INK, N) + E(56, 42, 1.4, 1.8, INK, N)) + L('M40 48Q60 58 80 48', INK, 2.4) + both(P('M46 50L50 52L47 57ZM54 53L58 54L56 59Z', '#fff', 'stroke-width="1"')) + both(E(46, 20, 2, 1.6, '#c8e58a', N) + E(52, 17, 1.6, 1.4, '#c8e58a', N)),
    skeletor: () => L('M14 86V28', INK, 7) + L('M14 86V28', '#8d7ab8', 3.6) + at(14, 22, .42, 0, '<g transform="translate(-60 -30)">' + ramSkull() + '</g>') + P('M28 86Q18 34 40 14Q60-8 80 14Q102 34 92 86Z', '#4b2391') + body('#4a86cf', 1) + P('M32 60L60 78L88 60L84 54L60 66L36 54Z', '#6b34b8') + E(60, 72, 6.5, 6.5, '#e8dcae') + E(57.8, 71, 1.4, 1.8, INK, N) + E(62.2, 71, 1.4, 1.8, INK, N) + pads('#6b34b8', '#d9b0ff') + P('M36 58Q26 22 42 10Q60-6 78 10Q94 22 84 58L72 60H48Z', '#5a2aa8') + L('M40 22Q48 4 62 4', '#b98aff', 2.4) + P('M42 28C42 10 78 10 78 28Q79 38 73 43L71 56Q60 62 49 56L47 43Q41 38 42 28Z', '#f4e27a') + P('M66 15C78 17 78 24 78 28Q79 38 73 43L71 56Q66 59 62 59Q70 40 66 15Z', '#c79a2e', N + ' opacity=".6"') + both(P('M45 30Q50 25 58 33Q57 41 50 41T45 30Z', '#1c0b2e') + E(52, 35, 2.4, 2.4, '#ff4d3d', N)) + P('M60 39L56 45H64Z', '#1c0b2e') + P('M49 48H71L70 55Q60 60 50 55Z', '#1c0b2e') + P('M51 48V55L55 57V48ZM56.500 48V57H60V48ZM61.500 48V57H65V48ZM66.500 48V56L70 54V48Z', '#fff3bd', N),
    guardia: () => L('M100 86V8', INK, 6) + L('M100 86V8', '#a9743a', 3) + P('M100-2L107 14L100 20L93 14Z', '#e6eef7') + body('#3d5f9e') + P('M34 60Q60 72 86 60L80 86H40Z', '#b8c5d6') + L('M60 67V86', '#6b7c94', 2) + pads('#b8c5d6') + head(SKIN) + eyes('#4a3422', { y: 37, calm: 1 }) + nose + mouth() + P('M42 48V22Q44 6 60 6T78 22V48L72 44V30H63V40H57V30H48V44Z', '#c9d5e3') + L('M46 24Q48 12 58 10', '#fff', 2.4) + P('M56 8Q58-8 80-2Q70 0 66 10Z', '#d23f36') + P('M4 52Q20 48 34 52Q36 74 19 86Q2 74 4 52Z', '#3d6fc0') + P('M19 56V80M10 66H28', 'none', 'stroke="#ffd75a" stroke-width="4"'),
    mercenario: () => at(24, 40, .9, -28, blade()) + at(96, 40, .9, 28, blade()) + body('#6d5138') + P('M36 60Q60 74 84 60L78 86H42Z', '#8a6a48') + L('M34 64L82 84', INK, 7) + L('M34 64L82 84', '#c79a5a', 4) + P('M36 60Q28 14 60 6Q92 14 84 60Q72 66 60 64T36 60Z', '#59657c') + head('#b9774a') + P('M44 34Q42 10 60 10T76 34Q70 20 60 20T44 34Z', '#3d475c') + eyes('#2f2f2f') + nose + L('M66 26L70 42', '#ffd9c0', 2) + P('M46 42Q60 50 74 42L73 52Q66 60 60 60T47 52Z', '#8f3230') + L('M50 49Q60 55 70 49', '#d97a6a', 1.8),

    // ------------------------ armi, mezzi, magie ------------------------
    spada: () => glow('#fff6b0') + bolt('M20 4L30 22L20 26L34 46') + bolt('M100 4L90 22L100 26L86 46') + at(60, 48, 1.12, 0, P('M0-44L8-32L6 8H-6L-8-32Z', '#eef4fb') + P('M0-44L8-32L6 8H0Z', '#93a8c4', N) + L('M0-32V4', '#fff', 2) + P('M-24 2Q-14 8 0 6T24 2L18 14Q8 12 0 16T-18 14Z', '#f3c53f') + E(0, 9, 5, 5, '#d23b34') + P('M-4 15H4V28H-4Z', '#7a4a22') + L('M-4 19H4M-4 23H4', '#d9a86a', 1.6) + E(0, 31, 5, 4, '#f3c53f')),
    havoc: () => glow('#d9a0ff') + L('M60 86V46', INK, 11) + L('M60 86V46', '#6a5a94', 7) + L('M58 86V50', '#b9a6e6', 1.8) + ramSkull(),
    windraider: () => clouds() + both(P('M50 44L4 30L2 40L46 58Z', '#e8a32e') + L('M8 34L44 48', '#fff0b4', 2)) + P('M44 40Q60 20 76 40L72 66Q60 74 48 66Z', '#3f8fc8') + P('M50 40Q60 28 70 40Q60 46 50 40Z', '#cdf3ff') + P('M54 32L60 8L66 32Z', '#d23f36') + both(E(38, 58, 8, 8, '#5b6a80') + E(38, 58, 4, 4, '#ffb33d')) + P('M52 58H68V66H52Z', '#e8a32e') + L('M20 74H36M84 74H100', '#fff9', 2),
    battleram: () => P('M0 72H120V84H0Z', '#4a2a24', N) + P('M10 62L22 40H76L100 52L112 66L96 74H20Z', '#4e8a5c') + L('M24 46H74L96 56', '#bfe8b4', 2) + P('M34 40L42 24H60L66 40Z', '#cdeaf5') + P('M86 44Q116 38 116 58Q114 70 98 66Q108 62 104 54Q98 48 88 56Z', '#c9d3df') + P('M76 48L88 42L92 60L80 62Z', '#8fa0b5') + P('M8 48L24 50V56H8Z', '#d23f36') + [28, 54, 80].map((x) => E(x, 70, 11, 11, '#2d2a3c') + E(x, 70, 5, 5, '#e8a32e')).join('') + P('M4 54L-2 58L4 62Z', '#ffd24a', N),
    roton: () => { let t = ''; for (let i = 0; i < 12; i++) t += '<path transform="rotate(' + i * 30 + ' 60 46)" d="M52 14L60 0L68 14Z" fill="#dfe8f2"/>'; return P('M0 76H120V84H0Z', '#3a1c2a', N) + t + E(60, 46, 33, 33, '#8c2a34') + E(60, 46, 26, 26, '#4a2f78') + L('M36 36Q44 22 60 22', '#c9a0ff', 2.6) + P('M42 46Q60 26 78 46V58H42Z', '#c23a34') + P('M48 44Q60 32 72 44Z', '#ffe27a') + both(P('M40 56H50V66H40Z', '#66758a') + E(45, 61, 2.6, 2.6, '#ffd24a')) + L('M50 62H70', '#ffd24a', 2.4); },
    potere: () => bolt('M22 0L34 18L24 24L44 44') + bolt('M98 0L86 18L96 24L76 44') + bolt('M60 0L56 6') + glow('#fff6b0') + at(60, 38, .86, 0, blade('#fffbe6')) + P('M48 86L50 62Q48 52 54 50H68Q74 54 70 64L74 86Z', TAN) + L('M52 56H69M52 61H70', '#8a5429', 1.8) + P('M46 74H76V86H45Z', '#c8352e') + L('M48 79H74', '#ffd75a', 2.4),
    incanto: () => E(60, 42, 34, 34, 'none', 'stroke="#dff6ff" stroke-width="5"') + E(60, 42, 34, 34, '#5cc4ff', 'opacity=".45" ' + N) + E(60, 42, 25, 25, 'none', 'stroke="#fff" stroke-width="1.8" stroke-dasharray="5 4"') + L('M60 21V63M46 30L60 42L74 30M46 54L60 42L74 54', '#fff', 3) + bolt('M0 6L16 14L12 22L28 28', '#d05bff') + P('M28 28L20 38L34 36L36 46L42 32L38 20L30 22Z', '#ffe34d') + E(60, 42, 5, 5, '#ffe27a'),
    ombre: () => P('M0 84V60L24 40L40 52L60 20L82 50L98 38L120 62V84Z', '#1b0a36') + [[24, 46, 1], [94, 42, 1.05], [59, 30, 1.35]].map((v) => at(v[0], v[1], v[2], 0, P('M-16 42Q-18-2 0-14Q18-2 16 42L10 32L5 42L0 32L-5 42L-10 32Z', '#3a1a6a') + P('M0-14Q18-2 16 42L10 32L5 42Q12 10 0-14Z', '#1b0a36', N + ' opacity=".6"') + P('M-9 2L-1 6Q-7 11-9 2ZM9 2L1 6Q7 11 9 2Z', '#ff5bd0', 'stroke-width="1"'))).join(''),
    fulmine: () => P('M10 22Q6 8 24 10Q34-2 50 8Q66-6 80 8Q100 0 106 16Q118 26 104 32H18Q6 32 10 22Z', '#3a1f6a') + L('M22 16Q32 8 42 14M74 14Q84 8 94 14', '#a57be0', 2.4) + P('M66 22L42 50H58L46 84L86 42H68L80 22Z', '#ffe34d') + P('M66 24L48 48H56L70 24Z', '#fffbe0', N) + bolt('M28 32L22 46L30 48L24 62', '#d05bff') + bolt('M98 32L104 44L96 48L102 60', '#d05bff'),

    // ------------------------ luoghi ------------------------
    castello: () => P('M0 84V66Q30 56 60 58T120 66V84Z', '#3c4a2c') + both(P('M10 74V22L6 22V10H12V15H18V10H24V15H30V10H34V22L32 74Z', '#5d8a5a') + P('M18 32H24V42H18Z', INK) + L('M13 26V66', '#a8d19a', 2)) + P('M30 74V30L36 16Q46 6 60 6T84 16L90 30V74Z', '#6f9e68') + P('M72 9Q82 12 84 16L90 30V74H76Q84 40 72 9Z', '#000', N + ' opacity=".22"') + L('M38 24Q46 12 58 11', '#c9ecb4', 2.6) + both(P('M38 30Q46 24 57 32Q57 44 48 44T38 30Z', '#1a2418') + E(49, 36, 3, 3, '#ffd24a', N)) + P('M60 40L55 50H65Z', '#1a2418') + P('M44 54H76V76H44Z', '#1a2418') + P('M46 54L49 61L52 54L55 61L58 54L61 61L64 54L67 61L70 54L73 61L75 54Z', '#dcefc6', 'stroke-width="1"') + P('M50 76V66Q60 58 70 66V76Z', '#8a5429') + P('M44 76L30 84H90L76 76Z', '#a8763e'),
    snakemtn: () => P('M0 84L18 54L30 62L48 14L60 2L72 18L88 58L102 48L120 84Z', '#4a2a7a') + P('M60 2L72 18L88 58L102 48L120 84H76Q84 44 60 2Z', '#26104a', N) + L('M34 76Q90 74 82 58Q74 48 48 54Q32 46 48 36Q66 34 70 24', INK, 14) + L('M34 76Q90 74 82 58Q74 48 48 54Q32 46 48 36Q66 34 70 24', '#5fae4a', 10) + L('M34 74Q86 72 79 59Q72 52 48 56Q36 47 49 38Q64 36 69 26', '#c4ea8a', 2.4, 'stroke-dasharray="4 5"') + P('M60 22Q62 6 80 8L98 16L84 20L96 26Q80 34 68 30Z', '#5fae4a') + E(76, 15, 3, 3, '#ffe34d') + E(77, 15, 1, 2, INK, N) + L('M90 20L104 20M104 20L110 16M104 20L110 24', '#e0412f', 2) + P('M12 84Q20 68 16 60L22 60Q28 70 24 84Z', '#d0453a', N),
    palazzo: () => P('M0 84V68H120V84Z', '#5f9a5a') + both(P('M12 72V30H26V72Z', '#e8edf7') + P('M10 30Q19 6 28 30Z', '#3f7fd6') + L('M19 12V2', INK, 2) + P('M19 2L30 5L19 9Z', '#d23f36') + P('M16 40H22V50H16Z', '#38507a')) + P('M30 74V40H90V74Z', '#f7f3e6') + P('M34 40Q60-2 86 40Z', '#f0c23f') + L('M44 34Q50 20 60 18', '#fff6c4', 3) + L('M60 18V6', INK, 2.4) + P('M60 4L74 8L60 13Z', '#3f7fd6') + [38, 50, 66, 78].map((x) => P('M' + x + ' 46h5v26h-5z', '#c9d3e6')).join('') + P('M54 74V56Q60 48 66 56V74Z', '#38507a') + P('M26 74H94L102 82H18Z', '#d3d9e6'),
    palude: () => P('M0 58H120V84H0Z', '#2c6a5a') + L('M8 68H40M62 74H112M30 80H58', '#8fe0b4', 2) + both(P('M8 62Q18 40 6 0H26Q24 40 34 62L24 58L20 66L16 58Z', '#5a3f2c') + L('M14 6Q22 30 16 52', '#a07c54', 2)) + P('M0 0H120V12Q108 22 98 12Q88 26 78 12Q64 24 54 12Q42 26 32 12Q18 24 0 12Z', '#2f7a3c') + L('M42 16V40M66 14V48M80 16V34', '#4fae4a', 3) + both(E(42, 32, 3, 4, '#8fe07a')) + P('M48 66Q60 60 72 66Q60 72 48 66Z', '#7fd06a') + E(66, 60, 5, 4, '#ff8ac0') + both(E(53, 55, 2.6, 2.6, '#ffe34d')),
    lago: () => P('M0 48L22 22L38 38L60 10L84 40L100 24L120 48Z', '#5470a8') + P('M60 10L70 23L62 28L56 22L50 23ZM22 22L29 29L22 32L16 29Z', '#fff', N) + P('M0 46H120V84H0Z', '#2f93cf') + E(60, 62, 44, 13, '#6fd0f0', N) + E(60, 62, 27, 7, '#c4f5ff', N) + L('M8 56H30M88 56H112M14 74H44M76 78H108', '#d8f8ff', 2) + P('M60 34L66 44L60 58L54 44Z', '#fff') + E(60, 46, 15, 15, '#fff', N + ' opacity=".28"') + both(P('M2 84Q6 66 4 58M12 84Q14 70 18 62', 'none', 'stroke="#256b4a" stroke-width="4"')),
    foresta: () => { const t = (x, y, k, c, d) => at(x, y, k, 0, P('M-4 0H4V14H-4Z', '#6b4527') + P('M0-46L16-22H9L21-4H-21L-9-22H-16Z', c) + P('M0-46L16-22H9L21-4H4Z', d, N)); return P('M0 70Q60 58 120 70V84H0Z', '#4a7a3a') + t(16, 62, .95, '#2c7a4a', '#1a5236') + t(104, 62, .95, '#2c7a4a', '#1a5236') + t(38, 66, 1.1, '#3a9850', '#23683c') + t(84, 66, 1.1, '#3a9850', '#23683c') + t(61, 70, 1.4, '#55b85a', '#2f7f44') + E(24, 76, 5, 3, '#d23f36') + E(98, 77, 5, 3, '#ffd24a'); },
    pointdread: () => P('M0 84V72L30 62L46 34H74L90 62L120 72V84Z', '#5a5272') + P('M74 34L90 62L120 72V84H80Z', '#342c50', N) + P('M50 40V14H70V40Z', '#8d86a8') + P('M62 14H70V40H64Z', '#5a5272', N) + P('M42 14L46 4H74L78 14Z', '#c23a34') + P('M56 22H64V32H56Z', '#ffe27a') + L('M60 4V-4', INK, 3) + P('M76 24L112 12L104 24L114 30L78 34Z', '#3f8fb0') + P('M96 16L108 8L104 18Z', '#ffd24a') + E(86, 26, 3, 3, '#ffe34d') + clouds(),
    valle: () => P('M0 84V60L16 50L30 60L46 24H74L92 58L106 48L120 60V84Z', '#4a2236') + P('M74 24L92 58L106 48L120 60V84H86Z', '#2b1026', N) + P('M46 24Q60 32 74 24L70 40L66 36L62 60L56 44L52 50Z', '#ff8a2e') + L('M60 30L60 48', '#ffe27a', 3) + P('M44 20Q30 10 44 4Q52-8 64 0Q82-6 82 8Q92 18 74 20Q60 14 44 20Z', '#6a5566') + bolt('M20 0L26 14L18 18L26 34') + bolt('M102 0L96 16L104 20L98 34') + P('M0 76Q20 68 40 76T80 76T120 74V84H0Z', '#ff6a2e') + E(92, 68, 8, 7, '#f0e6c8') + E(89, 68, 2, 2.4, INK, N) + E(95, 68, 2, 2.4, INK, N) + L('M89 75V77M92 75V78M95 75V77', INK, 1.4)
  };

  function glow(c) { return E(60, 40, 40, 36, c, N + ' opacity=".28"') + E(60, 40, 26, 26, c, N + ' opacity=".35"'); }
  function clouds() { return '<g fill="#fff" stroke="none" opacity=".6"><path d="M4 66q0-8 10-8q4-8 14-3q10 1 8 11zM84 20q0-6 8-6q6-6 12 0q8 0 8 6zM90 74q2-7 10-6q6-6 12 0q8 0 8 6z"/></g>'; }
  function ramSkull() {
    return both(P('M50 22Q30 0 16 14Q6 30 22 42Q34 46 36 34Q26 36 24 28Q24 18 36 24L46 34Z', '#d8c48c') + L('M20 18L27 23M15 28L23 29M22 40L27 34', '#8a7440', 2)) +
      P('M42 24Q44 8 60 8T78 24Q78 36 72 42L68 60Q60 66 52 60L48 42Q42 36 42 24Z', '#f3ead0') + P('M68 10Q78 14 78 24Q78 36 72 42L68 60Q64 63 61 63Q70 40 68 10Z', '#b9a670', N + ' opacity=".6"') +
      both(P('M46 28Q54 24 57 34Q52 42 47 36Z', INK) + E(52, 33, 2.6, 2.6, '#d05bff', N)) + P('M57 50L59 44V52ZM63 50L61 44V52Z', INK);
  }

  // ---------------------------------------------------------
  // simboli dell'interfaccia (24×24)
  // ---------------------------------------------------------
  const G = {
    cuore: P('M12 21C2 14 2 9 3 6.500C5 2 10 3 12 7C14 3 19 2 21 6.500C22 9 22 14 12 21Z', '#ee4a4f') + L('M6 10Q6 6.500 9 6.500', '#ffc2bd', 1.8),
    mano: P('M3 7L10 4L15 18L8 21Z', '#8f6fd0') + P('M9 4L16 4L16 20L9 20Z', '#b79bea') + P('M14 4L21 7L16 21L10 18Z', '#efe6ff'),
    mazzo: P('M4 8L8 3H20V17L16 21H4Z', '#5f3aa0') + P('M4 8H16V21H4Z', '#a27fe0') + P('M10 11L13 14.500L10 18L7 14.500Z', '#ffd75a', 'stroke-width="1"'),
    tomba: P('M5 21V10Q5 3 12 3T19 10V21Z', '#a4aebf') + L('M12 7V15M9 10H15', '#4a5266', 2) + L('M3 21H21', '#5f9a5a', 2.6),
    grido: P('M3 9H8L18 3V19L8 14H3Z', '#ffd24a') + P('M6 14H10L11 21H7Z', '#c98a1e') + L('M20.500 8Q22.500 11 20.500 14', '#fff', 2),
    spade: L('M4 4L18 18M20 4L6 18', INK, 5) + L('M4 4L18 18M20 4L6 18', '#eef4fb', 2.4) + L('M14 19L19 14M10 19L5 14', INK, 4.4) + L('M14 19L19 14M10 19L5 14', '#d99a2a', 2.4),
    coppa: P('M7 3H17V9Q17 15 12 15T7 9Z', '#ffd24a') + L('M7 5H3Q3 11 8 11M17 5H21Q21 11 16 11', '#ffd24a', 1.8) + P('M10.500 15H13.500V18H17V21H7V18H10.500Z', '#c98a1e'),
    polvere: P('M10 3L12.500 10L19 12.500L12.500 15L10 22L7.500 15L1 12.500L7.500 10Z', '#ffe27a', 'stroke-width="1.200"') + P('M19 2L20 5L23 6L20 7L19 10L18 7L15 6L18 5Z', '#fff', 'stroke-width="1"'),
    dono: P('M3 11H21V21H3Z', '#c23a5a') + P('M2 7H22V12H2Z', '#e85a78') + P('M10 7H14V21H10Z', '#ffd75a') + P('M12 7Q4 6 6 3Q9 1 12 7Q15 1 18 3Q20 6 12 7Z', '#ffd75a'),
    scudo: P('M12 2L21 5V12Q20 19 12 22Q4 19 3 12V5Z', '#5a9ae8') + P('M12 2L21 5V12Q20 19 12 22Z', '#2f62b0', N) + L('M12 6V17M7.500 10H16.500', '#fff', 2),
    fulmine: P('M14 1L4 13H11L8 23L20 9H13Z', '#ffe34d'),
    volo: P('M2 6Q14 2 22 5Q20 9 16 10Q19 11 17 14Q14 15 12 14Q13 17 10 18Q3 16 2 6Z', '#bfe9ff'),
    travolgere: P('M2 9H11V4L22 12L11 20V15H2Z', '#ff9a4a'),
    carica: P('M14 1L4 13H11L8 23L20 9H13Z', '#ffe34d'),
    vigilanza: P('M1 12Q12 1 23 12Q12 23 1 12Z', '#fff') + E(12, 12, 4.4, 4.4, '#3f9ce0') + E(12, 12, 1.6, 1.6, INK, N),
    squadra: both24(P('M1 21Q1 12 7 12T13 21Z', '#7fd06a') + E(7, 7.500, 4, 4, '#f0b985')),
    regole: P('M5 3H18V18Q18 21 21 21H8Q5 21 5 18Z', '#f3e3b8') + L('M8 8H15M8 11.500H15M8 15H13', '#8a6a3a', 1.6),
    bandiera: L('M5 22V3', '#e6dcc4', 2.4) + P('M6 3Q11 6 19 3V13Q11 16 6 13Z', '#fff')
  };
  // simboli di tipo: scudetto in alto a sinistra sulla carta
  const T = {
    guerriero: P('M5 20V9Q5 3 12 3T19 9V20L15 17V11H13V15H11V11H9V17Z', '#fff', N),
    arma: L('M6 18L18 6M5 13L11 19', '#fff', 3.4),
    mezzo: E(12, 12, 6, 6, 'none', 'stroke="#fff" stroke-width="3.600"') + L('M12 2V6M12 18V22M2 12H6M18 12H22M5 5L7.500 7.500M16.500 16.500L19 19M19 5L16.500 7.500M7.500 16.500L5 19', '#fff', 3),
    magia: P('M12 1L14.800 9.200L23 12L14.800 14.800L12 23L9.200 14.800L1 12L9.200 9.200Z', '#fff', N),
    rapida: P('M14 1L4 13H11L8 23L20 9H13Z', '#fff', N),
    luogo: P('M1 20L9 6L13 13L16 9L23 20Z', '#fff', N)
  };
  // gemma di rarità: cambia sia la forma sia il colore
  const R = {
    'comune': E(12, 12, 6, 6, '#cfd6e2') + E(10, 10, 2, 2, '#fff', N),
    'non comune': P('M12 3L21 12L12 21L3 12Z', '#e08a4a') + P('M12 3L12 12L3 12Z', '#ffc99a', N),
    'rara': P('M12 1.500L15 8.500L22.500 9.200L16.800 14.200L18.600 21.500L12 17.600L5.400 21.500L7.200 14.200L1.500 9.200L9 8.500Z', '#5cb4ff') + P('M12 4L13.800 9L9 10Z', '#d8f0ff', N),
    'leggendaria': P('M2 19L1 6L7 11L12 3L17 11L23 6L22 19Z', '#ffd24a') + L('M4 16H20', '#fff3b0', 2) + E(12, 11.500, 2, 2.4, '#e0412f', 'stroke-width="1"')
  };

  // ---------------------------------------------------------
  // dorso, bustina, paesaggi
  // ---------------------------------------------------------
  const DEF = '<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#b07c14"/></linearGradient>' +
    '<radialGradient id="v" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#7a45c8"/><stop offset=".6" stop-color="#3a1a72"/><stop offset="1" stop-color="#170a2c"/></radialGradient>' +
    '<linearGradient id="f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1a72"/><stop offset=".2" stop-color="#8a55d8"/><stop offset=".34" stop-color="#5a2aa8"/><stop offset=".75" stop-color="#4a2090"/><stop offset=".9" stop-color="#7a48c8"/><stop offset="1" stop-color="#240e4a"/></linearGradient></defs>';
  const longSword = P('M0-60L7-48V22H-7V-48Z', '#cfdcec') + P('M0-60L7-48V22H0Z', '#8196b4', N) + P('M-24 20Q0 28 24 20L18 32Q0 26-18 32Z', 'url(#o)') + P('M-4 30H4V48H-4Z', '#7a4a22') + E(0, 52, 6, 6, 'url(#o)');
  function back() {
    let r = '';
    for (let i = 0; i < 16; i++) r += '<path transform="rotate(' + i * 22.5 + ' 50 66)" d="M50 66L46-20H54Z"/>';
    const corner = P('M8 26V8H24Q22 20 8 26Z', 'url(#o)', 'stroke-width="1.200"') + E(14, 14, 2.4, 2.4, '#d23b34', 'stroke-width="1"');
    return '<rect width="100" height="142" fill="url(#v)" stroke="none"/><g fill="#fff" stroke="none" opacity=".07">' + r + '</g>' +
      '<rect x="6" y="6" width="88" height="130" rx="6" fill="none" stroke="url(#o)" stroke-width="2"/><rect x="10" y="10" width="80" height="122" rx="4" fill="none" stroke="#e8c54766" stroke-width="1"/>' +
      corner + '<g transform="matrix(-1 0 0 1 100 0)">' + corner + '</g><g transform="matrix(1 0 0 -1 0 142)">' + corner + '</g><g transform="matrix(-1 0 0 -1 100 142)">' + corner + '</g>' +
      at(50, 72, .92, 0, longSword);
  }
  function pack() {
    let z1 = 'M4 14', z2 = '';
    for (let i = 0; i < 16; i++) { z1 += 'L' + (4 + i * 8.25 + 4.1) + ' 6L' + (4 + (i + 1) * 8.25) + ' 14'; z2 = 'L' + (4 + i * 8.25 + 4.1) + ' 204L' + (4 + i * 8.25) + ' 196' + z2; }
    let r = '';
    for (let i = 0; i < 16; i++) r += '<path transform="rotate(' + i * 22.5 + ' 70 96)" d="M70 96L62-30H78Z"/>';
    let ridge = '';
    for (let x = 10; x < 134; x += 5) ridge += 'M' + x + ' 16V28M' + x + ' 182V194';
    return P(z1 + 'L134 28Q138 105 136 196' + z2 + 'Q2 105 4 28Z', 'url(#f)') + '<clipPath id="c"><path d="M6 32H134V178H6Z"/></clipPath><g clip-path="url(#c)"><g fill="#ffe9a0" stroke="none" opacity=".16">' + r + '</g></g>' +
      L(ridge, '#ffffff30', 1.5) + L('M5 31H135M5 179H135', '#ffe9a0', 1.5) + at(70, 92, 1.15, 0, longSword) +
      P('M14 34L30 34L20 176H12Z', '#fff', N + ' opacity=".18"') + P('M108 34H112L104 176H101Z', '#fff', N + ' opacity=".16"');
  }
  /** paesaggio di Eternia al crepuscolo: a sinistra la rocca del teschio, a destra il monte del serpente */
  function scene() {
    let st = '';
    for (let i = 0; i < 70; i++) { const x = (i * 137.5) % 1200, y = (i * i * 7.3) % 300; st += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (i % 5 ? 1 : 1.9) + '"/>'; }
    return '<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#160a2c"/><stop offset=".55" stop-color="#46207a"/><stop offset=".82" stop-color="#a0427e"/><stop offset="1" stop-color="#e88a4a"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#n)"/><g fill="#fff" opacity=".7">' + st + '</g>' +
      '<circle cx="770" cy="130" r="50" fill="#f6dcff" opacity=".9"/><circle cx="752" cy="118" r="9" fill="#d9b4ea"/><circle cx="786" cy="146" r="13" fill="#d9b4ea"/><circle cx="860" cy="70" r="17" fill="#ffc59a" opacity=".85"/>' +
      P('M0 470L120 400L240 450L380 370L520 440L660 380L800 440L900 330L960 380L1080 300L1200 420V600H0Z', '#5a2a78') +
      // rocca
      P('M250 540V330H238V296H252V308H266V296H282V308H296V296H312V330L306 400H326L340 340Q372 306 420 306T500 340L514 400H534L528 330V296H544V308H558V296H574V308H588V296H602V330H590V540Z', '#2c1450') +
      P('M368 372Q392 352 412 378Q410 408 388 408T368 372ZM472 372Q448 352 428 378Q430 408 452 408T472 372ZM420 402L408 428H432Z', '#ffb347') + P('M374 540V446H466V540Z', '#ff9a3d', 'opacity=".85"') + P('M374 446L386 472L397 446L409 472L420 446L431 472L443 446L454 472L466 446Z', '#2c1450') +
      // monte del serpente
      P('M700 560L770 420L800 440L860 250L890 210L930 262L980 420L1010 400L1100 560Z', '#24103f') +
      '<path d="M800 540Q990 520 968 450Q930 410 850 420Q800 380 860 330Q920 320 920 262" fill="none" stroke="#4a7a4a" stroke-width="22" stroke-linecap="round"/>' +
      P('M896 268Q890 214 944 216L1000 240L956 250L996 270Q944 296 908 288Z', '#4a7a4a') + '<circle cx="944" cy="238" r="7" fill="#ffe34d"/>' +
      P('M0 540Q200 500 420 536T800 536T1200 520V600H0Z', '#1a0b30');
  }
  /** lastricato dell'arena visto in prospettiva: pietre sfalsate, tinte leggermente diverse */
  function field(a, b, dark, light) {
    const ys = [0, 26, 60, 104, 160, 230, 300], X = (k, y) => (300 + k * (46 + y * 0.2)).toFixed(0);
    let s = '<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="600" height="300" fill="url(#t)"/>';
    for (let r = 0; r < ys.length - 1; r++) {
      const y0 = ys[r], y1 = ys[r + 1];
      for (let i = -8; i < 8; i++) {
        const k = i + (r % 2 ? 0.5 : 0), n = (i * 7 + r * 13 + 200) % 5;
        s += '<path d="M' + X(k, y0) + ' ' + y0 + 'L' + X(k + 1, y0) + ' ' + y0 + 'L' + X(k + 1, y1) + ' ' + y1 + 'L' + X(k, y1) + ' ' + y1 + 'Z" fill="' + (n > 2 ? light : dark) + '" fill-opacity="' + [0.16, 0.06, 0, 0.05, 0.1][n] +
          '" stroke="' + dark + '" stroke-opacity=".55" stroke-width="2.4"/><path d="M' + (+X(k, y0) + 4) + ' ' + (y0 + 3) + 'H' + (+X(k + 1, y0) - 4) + '" stroke="' + light + '" stroke-opacity=".16" stroke-width="1.6"/>';
      }
    }
    return s;
  }

  // ---------------------------------------------------------
  // foglio di stile generato una volta sola
  // ---------------------------------------------------------
  const svg = (vb, inner, extra) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" ' + (extra || '') + '>' + inner + '</svg>').replace(/'/g, '%27') + '")';
  const inked = (w, s) => '<g stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round">' + s + '</g>';
  const slug = (s) => s.replace(/ /g, '');

  function buildCSS() {
    let css = '';
    for (const id in A) {
      const c = MOE.CARDS[id.replace(/_b$/, '')];
      css += '.art-' + id + '{background-image:' + svg('0 0 120 84', backdrop(c.mainVia, c.faction) + inked(2, A[id]()), 'preserveAspectRatio="xMidYMin slice"') + '}';
    }
    for (const k in G) css += '.ic-' + k + '{background-image:' + svg('0 0 24 24', inked(1.6, G[k])) + '}';
    for (const k in T) css += '.ty-' + k + '{background-image:' + svg('-3 -3 30 30', inked(1.6, T[k])) + '}';
    for (const k in R) css += '.ra-' + slug(k) + '{background-image:' + svg('0 0 24 24', inked(1.8, R[k])) + '}';
    css += ':root{--dorso:' + svg('0 0 100 142', DEF + inked(1.6, back()), 'preserveAspectRatio="xMidYMid slice"') + ';--busta:' + svg('0 0 140 210', DEF + inked(2, pack())) +
      ';--scena:' + svg('0 0 1200 600', scene(), 'preserveAspectRatio="xMidYMax slice"') +
      ';--campo-eroi:' + svg('0 0 600 300', field('#5b6f8e', '#39476a', '#0e1630', '#dbe8ff'), 'preserveAspectRatio="none"') +
      ';--campo-malvagi:' + svg('0 0 600 300', field('#4a2a5c', '#5c3050', '#1a0826', '#f0c8ff'), 'preserveAspectRatio="none"') + '}';
    return css;
  }

  // ---------------------------------------------------------
  // funzioni usate dalle schermate
  // ---------------------------------------------------------
  MOE.art = (id, cls) => '<div class="art art-' + (A[id] ? id : id.replace(/_b$/, '')) + (cls ? ' ' + cls : '') + '"></div>';
  MOE.icon = (name) => '<i class="ic ic-' + name + '" aria-hidden="true"></i>';
  /** simboli di tipo e rarità, da mettere sopra l'illustrazione */
  MOE.typeMark = (c) => '<i class="ty ty-' + c.type + '" aria-hidden="true"></i>';
  MOE.rarityMark = (c) => '<i class="ra ra-' + slug(c.rarity) + '" title="' + c.rarity + '"></i>';
  /** classi che danno alla cornice i colori di fazione e rarità */
  MOE.frameClass = (c) => 'f-' + c.faction + ' q-' + slug(c.rarity) + ' t-' + c.type;

  if (typeof document !== 'undefined') {
    const st = document.createElement('style');
    st.textContent = buildCSS();
    document.head.appendChild(st);
  }
})(globalThis.MOE = globalThis.MOE || {});
