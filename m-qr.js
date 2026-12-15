(function () {
var QRT = [[19, 7, 1], [34, 10, 1], [55, 15, 1], [80, 20, 1], [108, 26, 1], [136, 18, 2]], QRAP = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
var QRE = [], QRL = [];
(function () { var x = 1; for (var i = 0; i < 255; i++) { QRE[i] = x; QRL[x] = i; x <<= 1; if (x > 255) x ^= 285; } })();
function qrMul(a, b) { return a && b ? QRE[(QRL[a] + QRL[b]) % 255] : 0; }
function qrRs(data, n) {
var g = [1], i, j;
for (i = 0; i < n; i++) { var ng = []; for (j = 0; j <= g.length; j++) ng[j] = (g[j] || 0) ^ (j > 0 ? qrMul(g[j - 1], QRE[i]) : 0); g = ng; }
var r = data.concat(new Array(n).fill(0));
for (i = 0; i < data.length; i++) { var c = r[i]; if (c) for (j = 0; j < g.length; j++) r[i + j] ^= qrMul(g[j], c); }
return r.slice(data.length);
}
function qrMask(m, i, j) { return [(i + j) % 2, i % 2, j % 3, (i + j) % 3, (Math.floor(i / 2) + Math.floor(j / 3)) % 2, (i * j) % 2 + (i * j) % 3, ((i * j) % 2 + (i * j) % 3) % 2, ((i * j) % 3 + (i + j) % 2) % 2][m] === 0; }
function qrMake(text) {
var by = unescape(encodeURIComponent(text)).split('').map(function (c) { return c.charCodeAt(0); }), v = -1, i, j, k;
for (i = 0; i < 6; i++) if (QRT[i][0] >= by.length + 2) { v = i; break; }
if (v < 0) return null;
var T = QRT[v], bits = [];
function put(n, len) { for (var b = len - 1; b >= 0; b--) bits.push((n >> b) & 1); }
put(4, 4); put(by.length, 8); by.forEach(function (c) { put(c, 8); });
for (i = 0; i < 4 && bits.length < T[0] * 8; i++) bits.push(0);
while (bits.length % 8) bits.push(0);
var cw = []; for (i = 0; i < bits.length; i += 8) { var n = 0; for (j = 0; j < 8; j++) n = n * 2 + bits[i + j]; cw.push(n); }
for (i = 0; cw.length < T[0]; i++) cw.push(i % 2 ? 17 : 236);
var per = T[0] / T[2], blocks = [], ecs = [];
for (i = 0; i < T[2]; i++) { var d = cw.slice(i * per, (i + 1) * per); blocks.push(d); ecs.push(qrRs(d, T[1])); }
var out = []; for (i = 0; i < per; i++) blocks.forEach(function (b) { out.push(b[i]); }); for (i = 0; i < T[1]; i++) ecs.forEach(function (e) { out.push(e[i]); });
var size = 17 + 4 * (v + 1), best = null, bp = 1e9;
for (var mk = 0; mk < 8; mk++) {
var m = []; for (i = 0; i < size; i++) m.push(new Array(size).fill(null));
var fp = function (r0, c0) { for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) { var rr = r0 + r, cc = c0 + c; if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue; m[rr][cc] = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4); } };
fp(0, 0); fp(size - 7, 0); fp(0, size - 7);
var ap = QRAP[v]; ap.forEach(function (r) { ap.forEach(function (c) { if (m[r][c] !== null) return; for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) m[r + a][c + b] = Math.max(Math.abs(a), Math.abs(b)) !== 1; }); });
for (i = 8; i < size - 8; i++) { if (m[6][i] === null) m[6][i] = i % 2 === 0; if (m[i][6] === null) m[i][6] = i % 2 === 0; }
var f = (1 << 3) | mk, fb = f << 10; for (i = 14; i >= 10; i--) if ((fb >> i) & 1) fb ^= 0x537 << (i - 10); fb = ((f << 10) | fb) ^ 0x5412;
for (i = 0; i < 15; i++) { var bt = ((fb >> i) & 1) === 1; if (i < 6) m[i][8] = bt; else if (i < 8) m[i + 1][8] = bt; else m[size - 15 + i][8] = bt; if (i < 8) m[8][size - i - 1] = bt; else if (i < 9) m[8][15 - i] = bt; else m[8][15 - i - 1] = bt; }
m[size - 8][8] = true;
var inc = -1, row = size - 1, bi = 7, by2 = 0;
for (var col = size - 1; col > 0; col -= 2) { if (col === 6) col--; for (;;) { for (var c2 = 0; c2 < 2; c2++) if (m[row][col - c2] === null) { var dk = by2 < out.length ? ((out[by2] >>> bi) & 1) === 1 : false; if (qrMask(mk, row, col - c2)) dk = !dk; m[row][col - c2] = dk; bi--; if (bi < 0) { by2++; bi = 7; } } row += inc; if (row < 0 || row >= size) { row -= inc; inc = -inc; break; } } }
var pen = 0, dark = 0;
for (i = 0; i < size; i++) for (k = 0; k < 2; k++) { var run = 1; for (j = 1; j < size; j++) { var a1 = k ? m[j][i] : m[i][j], b1 = k ? m[j - 1][i] : m[i][j - 1]; if (a1 === b1) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; } else run = 1; } }
for (i = 0; i < size; i++) for (j = 0; j < size; j++) { if (m[i][j]) dark++; if (i && j && m[i][j] === m[i - 1][j] && m[i][j] === m[i][j - 1] && m[i][j] === m[i - 1][j - 1]) pen += 3; }
pen += 10 * Math.floor(Math.abs(dark * 100 / (size * size) - 50) / 5);
if (pen < bp) { bp = pen; best = m; }
}
return best;
}
function qrSvg(text) {
var m = qrMake(text); if (!m) return '';
var n = m.length, d = ''; m.forEach(function (r, y) { var x = 0; while (x < n) { if (r[x]) { var s = x; while (x < n && r[x]) x++; d += 'M' + (s + 4) + ' ' + (y + 4) + 'h' + (x - s) + 'v1h-' + (x - s) + 'z'; } else x++; } });
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
}
return { qrMake: qrMake, qrSvg: qrSvg };
})
