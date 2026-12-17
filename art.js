// «Уговори меня» — пиксельная графика. Всё рисуется кодом на холсте 96×72 без сглаживания.
(function(){
const OL = '#1a1028';
const W = 96, H = 72;

function painter(){
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
  const t = tmp.getContext('2d', { willReadFrequently: true });
  // фигура рисуется во временный слой, края без сглаживания — чистый пиксель
  function crisp(col, path){
    t.clearRect(0, 0, W, H); t.fillStyle = col; t.beginPath(); path(t); t.fill();
    const d = t.getImageData(0, 0, W, H), a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] >= 128 ? 255 : 0;
    t.putImageData(d, 0, 0); x.drawImage(tmp, 0, 0);
  }
  const P = {
    c, x,
    R(a, b, w, h, col){ x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); },
    E(cx, cy, rx, ry, col){ crisp(col, t => t.ellipse(cx, cy, Math.max(.6, rx), Math.max(.6, ry), 0, 0, Math.PI * 2)); },
    Q(a, b, w, h, r, col){ crisp(col, t => { if (t.roundRect) t.roundRect(a, b, w, h, r); else t.rect(a, b, w, h); }); },
    G(pts, col){ crisp(col, t => { t.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) t.lineTo(pts[i][0], pts[i][1]); t.closePath(); }); },
    L(x1, y1, x2, y2, col){
      x1 = Math.round(x1); y1 = Math.round(y1); x2 = Math.round(x2); y2 = Math.round(y2);
      const dx = Math.abs(x2 - x1), dy = -Math.abs(y2 - y1), sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
      let e = dx + dy; x.fillStyle = col;
      for (let n = 0; n < 400; n++) { x.fillRect(x1, y1, 1, 1); if (x1 === x2 && y1 === y2) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x1 += sx; } if (e2 <= dx) { e += dx; y1 += sy; } }
    },
    A(a, fn){ x.globalAlpha = a; fn(); x.globalAlpha = 1; },
    // объём: обводка, тень справа-снизу, основной цвет, блик
    ball(cx, cy, rx, ry, col, sh, hl){
      P.E(cx, cy, rx + 1, ry + 1, OL); P.E(cx, cy, rx, ry, sh);
      P.E(cx - rx * .12, cy - ry * .14, rx * .86, ry * .84, col);
      if (hl) P.E(cx - rx * .4, cy - ry * .45, Math.max(1, rx * .25), Math.max(1, ry * .18), hl);
    },
    box(a, b, w, h, r, col, sh){ P.Q(a - 1, b - 1, w + 2, h + 2, r + 1, OL); P.Q(a, b, w, h, r, sh); P.Q(a, b, w - 2, h - 2, r, col); }
  };
  return P;
}

const DIG = { 0: ['111', '101', '101', '101', '111'], 3: ['111', '001', '011', '001', '111'] };
function digits(P, str, x0, y0, col){ [...str].forEach((d, i) => DIG[d].forEach((row, y) => [...row].forEach((b, xx) => b === '1' && P.R(x0 + i * 4 + xx, y0 + y, 1, 1, col)))); }

// Голова: лицо, уши, шея и мимика. face: '' | 'win' | 'lose'
function head(P, o, face){
  const cx = o.cx || 48, cy = o.cy || 30, rx = o.rx || 13, ry = o.ry || 15, sk = o.skin, sh = o.sh;
  P.Q(cx - 7, cy + ry - 6, 14, 11, 3, OL); P.Q(cx - 6, cy + ry - 6, 12, 11, 2, sh);
  P.ball(cx - rx, cy + 2, 3, 4, sk, sh); P.ball(cx + rx, cy + 2, 3, 4, sk, sh);
  P.E(cx - rx, cy + 2, 1.1, 2, sh); P.E(cx + rx, cy + 2, 1.1, 2, sh);
  P.ball(cx, cy, rx, ry, sk, sh, o.hl);
  const ey = cy + 1, ex = [cx - 5.5, cx + 5.5];
  P.E(cx - 8, cy + 6, 2.8, 1.6, o.blush); P.E(cx + 8, cy + 6, 2.8, 1.6, o.blush);
  if (o.stubble) P.A(.4, () => P.E(cx, cy + 10, rx - 3, 5.5, o.stubble));
  if (o.glasses) {
    for (const e of ex) { P.E(e, ey, 4.4, 3.8, o.glasses); P.E(e, ey, 3.3, 2.7, o.lens); }
    P.R(cx - 2, ey - 1, 4, 1, o.glasses); P.R(cx - rx + 1, ey - 1, 3, 1, o.glasses); P.R(cx + rx - 3, ey - 1, 3, 1, o.glasses);
  }
  for (const e of ex) {
    const ix = Math.round(e);
    if (face === 'win') { P.R(ix - 2, ey, 1, 1, OL); P.R(ix - 1, ey - 1, 3, 1, OL); P.R(ix + 2, ey, 1, 1, OL); }
    else if (!o.shades) { P.E(e, ey, 2.6, 2.1, '#ffffff'); P.R(ix - 1, ey - 1, 2, 3, OL); P.R(ix, ey - 1, 1, 1, '#ffffff'); }
    if (o.lashes && !o.shades) { const out = e < cx ? ix - 3 : ix + 3; P.R(out, ey - 2, 1, 1, OL); P.R(e < cx ? out - 1 : out + 1, ey - 3, 1, 1, OL); }
    const by = ey - (o.glasses ? 6 : 5) - (o.shades ? 1 : 0);
    if (face === 'lose') { const inner = e < cx ? ix + 3 : ix - 3, outer = e < cx ? ix - 3 : ix + 3; P.L(outer, by - 1, inner, by + 1, o.brow); P.L(outer, by, inner, by + 2, o.brow); }
    else P.R(ix - 3, by - (face === 'win' ? 1 : 0), 6, 2, o.brow);
  }
  if (o.shades) {
    for (const e of ex) { P.Q(e - 5, ey - 3, 10, 6, 2, '#0d0b12'); P.R(e - 3, ey - 2, 3, 1, '#6a6488'); }
    P.R(cx - 1, ey - 2, 2, 1, '#0d0b12'); P.R(cx - rx, ey - 2, 3, 1, '#0d0b12'); P.R(cx + rx - 3, ey - 2, 3, 1, '#0d0b12');
  }
  P.R(cx - 1, cy + 3, 2, 3, sh); P.R(cx - 2, cy + 6, 4, 1, sh);
  const my = Math.round(cy + 9.5);
  if (face === 'win') {
    P.E(cx, my + 1, 4.6, 3, '#4a1020'); P.R(cx - 3, my - 1, 6, 2, '#ffffff');
    if (o.gold) P.R(cx + 1, my - 1, 2, 2, '#ffd23f');
    P.E(cx, my + 2.6, 2.4, 1.1, '#e06070');
  } else if (face === 'lose') {
    P.R(cx - 3, my + 1, 6, 1, '#5a1a28'); P.R(cx - 4, my + 2, 1, 1, '#5a1a28'); P.R(cx + 3, my + 2, 1, 1, '#5a1a28');
  } else { P.R(cx - 3, my, 6, 1, o.lips || '#a8404e'); P.R(cx - 2, my + 1, 4, 1, sh); }
  if (o.wrinkles) { P.R(cx - 9, ey + 3, 3, 1, sh); P.R(cx + 6, ey + 3, 3, 1, sh); P.R(cx - 7, my - 1, 1, 2, sh); P.R(cx + 6, my - 1, 1, 2, sh); }
}

function jacket(P, x0, y0, c, s){
  P.R(x0 + 7, y0, 2, 3, '#9aa0bd');
  P.box(x0 - 2, y0 + 5, 4, 16, 2, c, s); P.box(x0 + 14, y0 + 5, 4, 16, 2, c, s);
  P.box(x0 + 1, y0 + 3, 14, 22, 3, c, s);
  P.G([[x0 + 4, y0 + 3], [x0 + 8, y0 + 8], [x0 + 12, y0 + 3]], s); P.R(x0 + 8, y0 + 8, 1, 17, s);
}

const ART = {
  valya: {
    bg(P){
      P.R(0, 0, 96, 72, '#241c52');
      for (let y = 0; y < 72; y += 6) for (let x = (y / 6 % 2) * 4; x < 96; x += 8) P.R(x, y, 1, 1, '#33297a');
      P.box(4, 4, 88, 70, 3, '#a7adc8', '#7b809e');
      P.R(8, 8, 80, 66, '#3d3482'); P.R(8, 8, 80, 3, '#2e2766');
      P.box(36, 0, 24, 7, 2, '#ffd23f', '#b8901a'); P.R(40, 3, 16, 1, '#7a5a00');
      // полка и телевизор с сериалом
      P.R(9, 37, 24, 2, '#8a5a3a'); P.R(9, 39, 24, 1, '#5a3d30');
      P.L(17, 23, 14, 16, '#26222f'); P.L(25, 23, 28, 16, '#26222f');
      P.box(12, 23, 18, 14, 2, '#3a3550', '#26222f'); P.R(14, 25, 13, 9, '#5ee7ff'); P.A(.45, () => P.R(14, 25, 13, 3, '#dffbff'));
      P.ball(18, 30, 2.2, 2.6, '#f08a9a', '#c45a6e'); P.ball(23, 30, 2.2, 2.6, '#ffd23f', '#b8901a'); P.R(20, 26, 1, 1, '#ff5a6e');
      // лампа и свет
      P.R(47, 8, 2, 6, OL); P.G([[41, 18], [55, 18], [51, 12], [45, 12]], '#ffd23f'); P.R(41, 18, 14, 1, '#b8901a');
      P.A(.10, () => P.G([[41, 19], [55, 19], [78, 72], [18, 72]], '#fff3b0'));
      // календарь
      P.box(65, 13, 9, 10, 1, '#f4f0ff', '#c9c3dd'); P.R(65, 13, 9, 3, '#c43b4b'); for (let i = 0; i < 3; i++) P.R(66, 17 + i * 2, 6, 1, '#b8b0d0');
      // фикус
      P.R(80, 24, 1, 24, '#2f7a44');
      for (const [a, b, r] of [[81, 20, 4], [76, 26, 5], [86, 27, 5], [78, 34, 5], [86, 36, 4], [74, 40, 4], [83, 42, 4]]) P.ball(a, b, r, r * .75, '#58b86e', '#2f7a44', '#8ee09c');
      P.box(74, 47, 13, 12, 2, '#c0602e', '#8f4220'); P.R(74, 47, 13, 2, '#d97a45');
    },
    char(P, f){
      const Hc = '#d6d2e6', Hs = '#9f99bb';
      P.ball(48, 25, 18, 15, Hc, Hs);
      for (const [a, b, r] of [[31, 31, 5], [65, 31, 5], [32, 21, 5], [64, 21, 5], [40, 12, 6], [56, 12, 6]]) P.ball(a, b, r, r, Hc, Hs);
      P.ball(48, 6, 7, 5, Hc, Hs, '#f4f2fa');
      P.box(16, 48, 64, 30, 14, '#5f9a57', '#447140');
      P.L(31, 52, 35, 72, '#447140'); P.L(65, 52, 61, 72, '#447140');
      P.G([[37, 47], [48, 59], [59, 47]], '#f4f0ff'); P.G([[41, 47], [48, 55], [55, 47]], '#dcd6ee');
      P.R(47, 61, 2, 2, '#e8e2f4'); P.R(47, 67, 2, 2, '#e8e2f4');
      P.ball(61, 55, 1.8, 1.8, '#ffd23f', '#b8901a');
      head(P, { skin: '#f1b48c', sh: '#cf8a68', blush: '#f39aa6', brow: '#8f8aa6', glasses: '#3a3550', lens: '#cfeaff', wrinkles: 1, lips: '#b0485a' }, f);
      for (const [a, b] of [[38, 16], [45, 14], [52, 14], [59, 16]]) P.ball(a, b, 4.5, 3.5, Hc, Hs);
    },
    fg(P){
      P.box(-2, 59, 100, 15, 1, '#8a5a3e', '#5e3d2b'); P.R(0, 59, 96, 2, '#b07a55'); P.R(0, 66, 96, 1, '#6e4732');
      P.box(10, 53, 22, 6, 1, '#f4f0ff', '#c9c3dd'); for (let i = 0; i < 3; i++) P.R(12, 54 + i * 1.6, 18, 1, '#9c96b8'); P.R(21, 52, 1, 7, '#c43b4b');
      P.E(78.5, 54.5, 2.4, 2.6, '#c9c3dd'); P.E(78.5, 54.5, 1, 1.2, '#8a5a3e');
      P.box(68, 50, 9, 9, 2, '#f4f0ff', '#c9c3dd'); P.R(70, 53, 5, 2, '#c43b4b');
      P.A(.4, () => { P.L(71, 48, 70, 43, '#ffffff'); P.L(74, 48, 75, 42, '#ffffff'); });
      P.A(.08, () => { P.G([[10, 58], [18, 58], [40, 10], [32, 10]], '#ffffff'); P.G([[62, 58], [66, 58], [88, 10], [84, 10]], '#ffffff'); });
    }
  },

  lyuba: {
    bg(P){
      P.R(0, 0, 96, 72, '#361c4a'); P.R(0, 44, 96, 28, '#2a1540');
      for (let i = 0; i < 96; i += 12) { P.R(i, 0, 6, 11, '#d8404f'); P.R(i + 6, 0, 6, 11, '#f6ead8'); P.E(i + 3, 11, 3, 2.5, '#d8404f'); P.E(i + 9, 11, 3, 2.5, '#f6ead8'); }
      P.R(0, 0, 96, 2, '#8e2533');
      P.L(0, 17, 96, 17, OL);
      for (let i = 5; i < 96; i += 10) { P.A(.18, () => P.E(i, 19, 4, 4, '#ffd23f')); P.ball(i, 19, 1.4, 1.7, '#ffe27a', '#b8901a'); }
      P.R(2, 23, 92, 2, '#9aa0bd'); P.R(2, 25, 92, 1, '#5d6180');
      jacket(P, 4, 24, '#2f9a9a', '#1f6f6f'); jacket(P, 76, 24, '#d9a23a', '#a8771f');
      P.L(84, 34, 84, 40, OL); P.box(76, 40, 18, 9, 1, '#ffd23f', '#b8901a'); digits(P, '3000', 78, 42, OL);
    },
    char(P, f){
      const S = '#ef7b3a', Ss = '#b8542a';
      P.ball(48, 27, 19, 17, S, Ss);
      P.G([[30, 40], [66, 40], [72, 52], [24, 52]], Ss);
      P.box(14, 48, 68, 30, 14, '#c8394a', '#8e2533');
      P.G([[16, 53], [38, 49], [40, 72], [14, 72]], '#2f3f7a'); P.G([[80, 53], [58, 49], [56, 72], [82, 72]], '#2f3f7a');
      for (const y of [57, 63, 69]) { P.L(17, y, 38, y - 1, '#22305e'); P.L(79, y, 58, y - 1, '#22305e'); }
      head(P, { skin: '#f2b38a', sh: '#cf8566', blush: '#ef7f90', brow: '#6b3a22', lips: '#c43b4b', gold: 1, lashes: 1, wrinkles: 1 }, f);
      // платок обрамляет лицо и завязан под подбородком
      P.G([[30, 14], [38, 15], [36, 30], [38, 41], [45, 47], [40, 50], [31, 41], [29, 28]], OL);
      P.G([[31, 15], [37, 16], [35, 30], [37, 41], [44, 47], [40, 49], [32, 40], [30, 28]], S);
      P.G([[66, 14], [58, 15], [60, 30], [58, 41], [51, 47], [56, 50], [65, 41], [67, 28]], OL);
      P.G([[65, 15], [59, 16], [61, 30], [59, 41], [52, 47], [56, 49], [64, 40], [66, 28]], Ss);
      P.ball(48, 13, 17, 6, S, Ss);
      for (const [a, b, col] of [[37, 12, '#ffd23f'], [48, 10, '#f4f0ff'], [59, 12, '#ffd23f'], [42, 15, '#ff5a8a'], [54, 15, '#ff5a8a'], [33, 26, '#ffd23f'], [63, 26, '#ffd23f'], [34, 36, '#ff5a8a'], [62, 36, '#ff5a8a']]) P.E(a, b, 1.5, 1.5, col);
      P.G([[38, 19], [58, 19], [56, 22], [40, 22]], '#7a3f22'); P.L(43, 20, 41, 22, '#5a2c16'); P.L(53, 20, 55, 22, '#5a2c16');
      P.ball(48, 47, 4, 3, S, Ss); P.G([[46, 48], [39, 57], [43, 58], [48, 49]], S); P.G([[50, 48], [57, 57], [53, 58], [48, 49]], Ss);
    },
    fg(P){
      P.box(-2, 60, 100, 14, 1, '#a06a42', '#6e4429'); P.R(0, 60, 96, 2, '#c8925e'); for (let i = 8; i < 96; i += 16) P.R(i, 62, 1, 10, '#7e5131');
      P.box(6, 55, 18, 3, 1, '#ff7aa8', '#c0507a'); P.box(6, 52, 18, 3, 1, '#5ee7ff', '#2f9aa8'); P.box(7, 49, 16, 3, 1, '#ffd23f', '#b8901a');
      P.box(72, 52, 12, 8, 1, '#4a4560', '#2e2a3d'); P.R(74, 53, 8, 2, '#bfe6a8'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P.R(74 + i * 3, 56 + j * 2, 2, 1, '#9aa0bd');
      P.E(60, 59, 5, 1.5, '#c9c3dd'); P.R(58, 57, 2, 1, '#ffd23f'); P.R(61, 58, 2, 1, '#ffd23f');
    }
  },

  mama: {
    bg(P){
      P.R(0, 0, 96, 72, '#2a4d5f');
      P.R(0, 42, 96, 30, '#d9e4e8'); for (let x = 0; x < 96; x += 6) P.R(x, 42, 1, 30, '#b3c4cc'); for (let y = 42; y < 72; y += 6) P.R(0, y, 96, 1, '#b3c4cc');
      P.box(7, 6, 28, 27, 2, '#13204a', '#0d1636');
      P.ball(27, 13, 3.2, 3.2, '#fff3b0', '#e0c870'); P.R(26, 12, 2, 2, '#13204a');
      for (const [a, b] of [[11, 10], [15, 22], [22, 26], [30, 24], [12, 16]]) P.R(a, b, 1, 1, '#ffffff');
      P.R(20, 6, 1, 27, '#e8e2f4'); P.R(7, 19, 28, 1, '#e8e2f4');
      P.G([[4, 4], [13, 4], [10, 36], [3, 36]], '#f08a9a'); P.G([[38, 4], [29, 4], [32, 36], [39, 36]], '#f08a9a');
      P.R(3, 3, 37, 2, '#8a5a3a');
      P.ball(57, 11, 6, 6, '#f4f0ff', '#c9c3dd'); P.L(57, 11, 54, 7, OL); P.L(57, 11, 57, 6, OL);
      P.box(72, 8, 22, 66, 3, '#f4f0ff', '#c9c3dd'); P.R(72, 32, 21, 1, '#9c96b8'); P.R(75, 20, 1, 8, '#9c96b8'); P.R(75, 36, 1, 10, '#9c96b8');
      P.ball(84, 15, 2, 2, '#ff5a6e', '#b83a4a'); P.box(86, 21, 4, 5, 1, '#5ee7ff', '#2f9aa8'); P.ball(82, 40, 2, 2, '#ffd23f', '#b8901a'); P.box(79, 24, 5, 6, 1, '#ffffff', '#c9c3dd');
    },
    char(P, f){
      const Hc = '#7a4a30', Hs = '#53301f';
      P.ball(48, 25, 18, 14, Hc, Hs); P.ball(33, 33, 5, 10, Hc, Hs); P.ball(63, 33, 5, 10, Hc, Hs);
      P.box(14, 48, 68, 30, 14, '#e886ac', '#b9587f');
      for (const [a, b] of [[22, 56], [28, 66], [70, 58], [64, 68], [18, 68], [76, 70]]) P.R(a, b, 2, 2, '#fbd3e2');
      P.G([[35, 47], [48, 63], [61, 47]], '#fbd3e2'); P.G([[40, 47], [48, 57], [56, 47]], '#f0b896');
      head(P, { skin: '#f0b896', sh: '#c98a6a', blush: '#f39aa6', brow: '#53301f', lips: '#c25a6a', lashes: 1 }, f);
      P.G([[33, 24], [35, 14], [48, 10], [62, 13], [64, 21], [50, 17], [40, 23]], Hc); P.L(40, 21, 51, 15, Hs);
      for (const [a, b, c, s] of [[37, 9, '#ff7aa8', '#c0507a'], [48, 6, '#5ee7ff', '#2f9aa8'], [59, 9, '#ffd23f', '#b8901a']]) { P.box(a - 4, b - 2.5, 8, 5, 2, c, s); P.R(a - 1, b - 2, 1, 4, s); }
      P.L(38, 50, 42, 72, '#b9587f'); P.L(58, 50, 54, 72, '#b9587f');
    },
    fg(P){
      P.box(-2, 66, 100, 8, 1, '#c79a6a', '#8f6a44'); P.R(0, 66, 96, 1, '#e2b888');
      P.box(6, 58, 9, 9, 2, '#5ee7ff', '#2f9aa8'); P.E(16, 62, 2, 2.4, '#2f9aa8');
      P.box(80, 62, 12, 5, 1, '#26222f', '#111018'); P.R(81, 63, 10, 3, '#5ee7ff');
    }
  },

  prof: {
    bg(P){
      P.R(0, 0, 96, 72, '#4a4458'); P.R(0, 48, 96, 24, '#3d3849');
      P.box(3, 4, 90, 42, 1, '#8a5a3a', '#5e3d2b'); P.R(5, 6, 86, 38, '#2f5d48'); P.A(.15, () => P.R(5, 6, 86, 10, '#4b8a6c'));
      const ch = '#e8f0ea';
      P.A(.85, () => {
        P.L(10, 10, 10, 20, ch); P.L(10, 10, 12, 9, ch); P.L(10, 20, 8, 21, ch);
        P.L(14, 14, 18, 14, ch); P.L(20, 12, 20, 16, ch); P.L(22, 14, 26, 14, ch); P.L(28, 13, 28, 16, ch); P.L(30, 13, 30, 16, ch);
        P.L(9, 27, 13, 27, ch); P.L(15, 25, 18, 29, ch); P.L(18, 25, 15, 29, ch); P.L(20, 27, 24, 27, ch); P.L(26, 25, 26, 29, ch); P.L(28, 27, 31, 27, ch);
        P.L(9, 35, 30, 35, ch); P.L(11, 32, 14, 32, ch); P.L(18, 38, 22, 38, ch);
        P.L(68, 40, 68, 10, ch); P.L(66, 38, 90, 38, ch);
        for (let i = 0; i < 20; i++) P.R(70 + i, Math.round(14 + ((i - 10) ** 2) / 4.5), 1, 1, '#ffd23f');
      });
      P.R(4, 45, 88, 2, '#8a5a3a'); P.R(20, 44, 4, 1, '#ffffff'); P.R(60, 44, 3, 1, '#ffd23f');
    },
    char(P, f){
      P.box(12, 48, 72, 30, 14, '#8a6446', '#5e432d');
      for (let y = 52; y < 72; y += 3) for (let x = 16 + (y % 2) * 2; x < 82; x += 5) P.R(x, y, 1, 1, '#6e4f37');
      P.G([[37, 47], [48, 65], [59, 47]], '#f4f0ff');
      P.G([[46, 50], [50, 50], [52, 64], [48, 68], [44, 64]], '#7a2333'); P.R(46, 49, 4, 2, '#9a3040'); P.L(45, 56, 51, 54, '#c0505e'); P.L(45, 61, 51, 59, '#c0505e');
      P.G([[35, 47], [46, 66], [40, 72], [28, 50]], '#6e4f37'); P.G([[61, 47], [50, 66], [56, 72], [68, 50]], '#6e4f37');
      P.ball(34, 28, 4, 7, '#d9d5e6', '#9c96b8'); P.ball(62, 28, 4, 7, '#d9d5e6', '#9c96b8');
      head(P, { skin: '#eab08c', sh: '#c08463', blush: '#efa0a8', brow: '#c9c5d6', glasses: '#c9a227', lens: '#e3f3ff', wrinkles: 1, hl: '#fbd3b8' }, f);
    },
    fg(P){
      P.box(-2, 61, 100, 13, 1, '#7a5038', '#53351f'); P.R(0, 61, 96, 2, '#9a6a4a');
      for (let i = 0; i < 3; i++) P.box(8 + i, 56 - i * 3, 22, 3, 1, '#f4f0ff', '#c9c3dd');
      P.box(64, 55, 14, 6, 1, '#3b5bb0', '#283f80'); P.R(70, 56, 2, 4, '#ffd23f');
      P.L(82, 59, 90, 56, '#c43b4b');
    }
  },

  tolik: {
    bg(P){
      P.R(0, 0, 96, 72, '#3a2030');
      for (let y = 0; y < 72; y += 5) { P.R(0, y, 96, 1, '#2a1622'); for (let x = ((y / 5) % 2) * 6; x < 96; x += 12) P.R(x, y, 1, 5, '#2a1622'); }
      P.A(.25, () => P.Q(12, 2, 72, 18, 7, '#ff4fa8'));
      P.Q(17, 5, 62, 12, 5, '#ff4fa8'); P.Q(19, 7, 58, 8, 3, '#2a1424');
      P.A(.9, () => { P.L(24, 11, 30, 11, '#5ee7ff'); P.L(33, 9, 33, 13, '#5ee7ff'); P.L(36, 9, 40, 13, '#5ee7ff'); P.L(40, 9, 36, 13, '#5ee7ff'); P.L(44, 11, 52, 11, '#ffd23f'); P.L(56, 9, 56, 13, '#5ee7ff'); P.L(59, 9, 63, 9, '#5ee7ff'); P.L(59, 13, 63, 13, '#5ee7ff'); P.L(66, 11, 72, 11, '#5ee7ff'); });
      P.box(78, 22, 16, 52, 1, '#1f1a28', '#141019'); P.R(80, 46, 2, 5, '#ffd23f'); P.R(78, 30, 16, 1, '#2e2840');
      P.A(.08, () => P.G([[38, 0], [58, 0], [84, 72], [12, 72]], '#fff3d0'));
    },
    char(P, f){
      P.box(6, 46, 84, 32, 16, '#2b2735', '#17141e');
      P.box(8, 52, 15, 11, 5, '#2b2735', '#17141e'); P.box(73, 52, 15, 11, 5, '#2b2735', '#17141e');
      head(P, { cx: 48, cy: 28, rx: 14, ry: 15, skin: '#e0a07a', sh: '#b77755', blush: '#e8907e', brow: '#3a2418', shades: 1, stubble: '#5a3a28', hl: '#f6cdab', lips: '#9a4a40' }, f);
      for (let i = 0; i < 10; i++) { const a = Math.PI * (.12 + .76 * i / 9); P.ball(48 + Math.cos(a) * 12, 45 + Math.sin(a) * 8, 1.2, 1.2, '#ffd23f', '#b8901a'); }
      P.R(63, 29, 2, 3, '#c9c3dd'); for (let i = 0; i < 8; i++) P.R(64 + (i % 2), 32 + i * 2, 1, 2, '#c9c3dd');
      P.L(30, 56, 32, 72, '#17141e'); P.L(66, 56, 64, 72, '#17141e');
    },
    fg(P){
      for (const x0 of [3, 88]) { P.box(x0, 50, 5, 24, 1, '#ffd23f', '#b8901a'); P.ball(x0 + 2.5, 49, 3.5, 3, '#ffe27a', '#b8901a'); }
      for (let i = 0; i <= 40; i++) { const tt = i / 40; P.E(8 + tt * 80, 53 + Math.sin(Math.PI * tt) * 9, 1.9, 1.9, '#c8202e'); }
    }
  },

  zina: {
    bg(P){ P.R(0, 0, 96, 72, '#2a2050'); for (let i = 0; i < 96; i += 24) P.box(i + 3, 6, 18, 14, 2, '#3d3378', '#2e2766'); },
    char(P){ P.ball(48, 30, 14, 16, '#120c26', '#120c26'); P.box(14, 48, 68, 30, 14, '#120c26', '#120c26'); P.ball(48, 13, 15, 5, '#120c26', '#120c26'); },
    fg(){}
  }
};

const cache = {};
function render(id, face, mode){
  const key = id + '|' + face + '|' + mode;
  if (cache[key]) return cache[key];
  const a = ART[id], P = painter();
  if (mode === 'scene') a.bg(P); else { P.R(0, 0, W, H, (window.CHARS.find(c => c.id === id) || {}).bg || '#2a2050'); }
  a.char(P, face);
  if (mode === 'scene') a.fg(P);
  let url;
  if (mode === 'portrait') {
    const c = document.createElement('canvas'); c.width = c.height = 56;
    c.getContext('2d').drawImage(P.c, 20, 4, 56, 56, 0, 0, 56, 56);
    url = c.toDataURL();
  } else url = P.c.toDataURL();
  return cache[key] = url;
}
window.ARTX = {
  portrait: (id, face = '') => render(id, face, 'portrait'),
  scene: (id, face = '') => render(id, face, 'scene')
};
})();
