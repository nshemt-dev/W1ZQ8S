(function () {
var SHAPES = { sq: [1080, 1080, 'Square'], post: [1080, 1350, 'Post 4:5'], story: [1080, 1920, 'Story 9:16'] };
var SHSTYLES = [['stage', 'Match my Stage'], ['dark', 'Dark'], ['light', 'Light'], ['paper', 'Paper']];
var PAL = {
dark: { c0: '#f5f0e1', c1: '#2dd4bf', c2: '#818cf8', fg: '#f3f6fb', mu: '#b9c4d6', ac: '#2dd4bf', dot: 'rgba(255,255,255,.07)' },
light: { c0: '#2a2230', c1: '#0d9488', c2: '#5b4bb0', fg: '#2a2230', mu: '#5d5566', ac: '#0d9488', dot: 'rgba(0,0,0,.06)' }
};
var picImg = null, picImgFor = '';
function shOpts() {
var o = Object.assign({ style: 'stage', shape: 'sq', author: true, tag: true }, S.set.sh || {});
if (!SHAPES[o.shape]) o.shape = 'sq'; if (!SHSTYLES.some(function (p) { return p[0] === o.style; })) o.style = 'stage';
return o;
}
function themeLight() { var t = document.documentElement.dataset.theme; return t === 'light' || (t !== 'dark' && !!(window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches)); }
function shLook(o) {
if (o.style === 'dark') return { tone: 'dark', stops: ['#0b0f19'] };
if (o.style === 'light') return { tone: 'light', stops: ['#f4f6fb'] };
if (o.style === 'paper') return { tone: 'light', stops: ['#f5efe0'] };
var id = lastBg.id || 'default'; if (id === 'photo' && bgPic) return { tone: 'dark', photo: true, stops: ['#0b0f19'] };
var d = BGDEF[id] || {}; if (d.g) return { tone: d.d ? 'dark' : 'light', stops: String(d.g).match(/#[0-9a-fA-F]{6}/g) || ['#0b0f19'], pat: S.set.pat !== false };
return themeLight() ? { tone: 'light', stops: ['#f4f6fb'] } : { tone: 'dark', stops: ['#0b0f19'] };
}
function getPic(cb) {
if (picImg && picImgFor === bgPic) return cb(picImg);
var done = false, img = new Image(); function fin(v) { if (done) return; done = true; if (v) { picImg = v; picImgFor = bgPic; } cb(v); }
img.onload = function () { fin(img); }; img.onerror = function () { fin(null); }; setTimeout(function () { fin(null); }, 1500); img.src = bgPic;
}
function drawBackground(x, W, H, look, img) {
if (look.photo && img && x.drawImage) {
var k = Math.max(W / img.width, H / img.height), bl = [0, 6, 16][S.set.blur] || 0, a = Math.max(0, Math.min(80, +S.set.dim)); if (isNaN(a)) a = 45;
if (bl) {
var f = bl === 6 ? 6 : 14, sc = document.createElement('canvas'); sc.width = Math.max(8, Math.round(W / f)); sc.height = Math.max(8, Math.round(H / f)); var sx = sc.getContext && sc.getContext('2d');
if (sx && sx.drawImage) { var k2 = Math.max(sc.width / img.width, sc.height / img.height); sx.drawImage(img, (sc.width - img.width * k2) / 2, (sc.height - img.height * k2) / 2, img.width * k2, img.height * k2); x.drawImage(sc, 0, 0, W, H); }
} else x.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
x.fillStyle = 'rgba(0,0,0,' + (a / 100) + ')'; x.fillRect(0, 0, W, H); return;
}
var st = look.stops;
if (st.length > 1 && x.createLinearGradient) { var g = x.createLinearGradient(0, 0, W * 0.35, H); st.forEach(function (c, i) { g.addColorStop(i / (st.length - 1), c); }); x.fillStyle = g; } else x.fillStyle = st[0];
x.fillRect(0, 0, W, H);
if (look.pat) { x.fillStyle = PAL[look.tone].dot; for (var py = 18; py < H; py += 36) for (var px = 18; px < W; px += 36) x.fillRect(px, py, 4, 4); }
}
function drawQuote(x, q, o, look, W, H) {
var pal = PAL[look.tone], text = String(q.text), words = text.trim().split(/\s+/).filter(Boolean), n = words.length, rtl = hasRtl(text);
var mode = S.set.tcol === 'plain' ? 'plain' : (S.set.tcol === 'full' ? 'full' : 'aurora'), split = mode === 'full' ? 0 : Math.max(1, Math.min(5, Math.floor(n * 0.45)));
function isG(i) { return mode !== 'plain' && (mode === 'full' || (n > 1 && i >= split)); }
var maxW = W - 220, maxH = H - (o.author ? 520 : 380), size, lh, lines, sp;
for (size = (H > 1500 ? 120 : 96); size >= 34; size -= 4) {
lh = size * 1.3; var fR = '800 ' + size + 'px system-ui, sans-serif'; x.font = fR; sp = x.measureText(' ').width;
var ws = words.map(function (w, i) { x.font = (isG(i) ? 'italic ' : '') + fR; return { t: w, g: isG(i), w: x.measureText(w).width }; });
lines = []; var cur = [], cw = 0;
ws.forEach(function (wd) { var add = (cur.length ? sp : 0) + wd.w; if (cur.length && cw + add > maxW) { lines.push({ ws: cur, w: cw }); cur = [wd]; cw = wd.w; } else { cur.push(wd); cw += add; } });
if (cur.length) lines.push({ ws: cur, w: cw });
if (lines.length * lh <= maxH) break;
}
var y0 = (H - (lines.length * lh + (o.author ? 110 : 0))) / 2 + lh * 0.8;
x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
lines.forEach(function (ln, li) {
var cx = rtl ? (W + ln.w) / 2 : (W - ln.w) / 2, y = y0 + li * lh;
ln.ws.forEach(function (wd) {
x.font = (wd.g ? 'italic ' : '') + '800 ' + size + 'px system-ui, sans-serif'; var px = rtl ? cx - wd.w : cx;
if (wd.g) { var g = x.createLinearGradient ? x.createLinearGradient(px, 0, px + wd.w, 0) : null; if (g) { g.addColorStop(0, pal.c0); g.addColorStop(0.5, pal.c1); g.addColorStop(1, pal.c2); x.fillStyle = g; } else x.fillStyle = pal.c1; }
else x.fillStyle = mode === 'plain' ? pal.fg : pal.c0;
x.fillText(wd.t, px, y); cx += rtl ? -(wd.w + sp) : (wd.w + sp);
});
});
x.textAlign = 'center';
if (o.author) { x.direction = hasRtl(q.attribution) ? 'rtl' : 'ltr'; x.font = '600 46px system-ui, sans-serif'; x.fillStyle = pal.mu; x.fillText(q.attribution || 'Unknown', W / 2, y0 + (lines.length - 1) * lh + 100); }
if (o.tag) { x.direction = 'ltr'; x.font = '600 30px system-ui, sans-serif'; x.fillStyle = pal.ac; x.fillText('Subtext Lite', W / 2, H - 70); }
}
function makeImage(q, cb, opts) {
var o = Object.assign(shOpts(), opts || {}), sz = SHAPES[o.shape] || SHAPES.sq, W = sz[0], H = sz[1], c = (opts && opts.target) || document.createElement('canvas'); c.width = W; c.height = H;
var x = c.getContext && c.getContext('2d'); if (!x || (!c.toBlob && !(opts && opts.target))) { cb(null, c); return; }
var look = shLook(o);
function paint(img) { drawBackground(x, W, H, look, img); drawQuote(x, q, o, look, W, H); if (opts && opts.target) cb(null, c); else c.toBlob(function (b) { cb(b, c); }, 'image/png'); }
if (look.photo) getPic(paint); else paint(null);
}
function sharePicture(q, saveOnly) {
makeImage(q, function (b) {
if (!b) { toast('Pictures are not available here, sharing text'); return shareText(q); }
if (saveOnly) { download(b, 'quote.png'); toast('Picture saved'); return; }
var f; try { f = new File([b], 'quote.png', { type: 'image/png' }); } catch (_) { download(b, 'quote.png'); return; }
if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: plain(q) }).catch(function () {}); else { download(b, 'quote.png'); toast('Picture saved'); }
});
}
function pictureSheet(q) {
function pills(k, items, cur) { return '<div class="chips" style="flex-wrap:wrap">' + items.map(function (it) { return '<button class="chip" type="button" data-k="' + k + '" data-v="' + it[0] + '" aria-pressed="' + (String(cur) === String(it[0])) + '">' + it[1] + '</button>'; }).join('') + '</div>'; }
function draw() {
var o = shOpts();
var h = '<h3>Share a picture</h3><canvas id="spCanvas" width="360" height="360"></canvas><div class="mut">Style</div>' + pills('style', SHSTYLES, o.style) +
'<div class="mut">Shape</div>' + pills('shape', Object.keys(SHAPES).map(function (k) { return [k, SHAPES[k][2]]; }), o.shape) +
'<div class="mut">Author</div>' + pills('author', [[1, 'Show'], [0, 'Hide']], o.author ? 1 : 0) + '<div class="mut">Name tag "Subtext Lite"</div>' + pills('tag', [[1, 'On'], [0, 'Off']], o.tag ? 1 : 0) +
'<div class="row" style="margin-top:12px"><button class="btn go grow" id="spShare" type="button">Share picture</button><button class="btn" id="spSave" type="button">Save to phone</button></div>';
sheet(h, function (sh) {
$$('.chip', sh).forEach(function (b) { b.onclick = function () {
var k = b.dataset.k, v = b.dataset.v; S.set.sh = Object.assign(shOpts(), {}); S.set.sh[k] = (k === 'author' || k === 'tag') ? v === '1' : v; save(); draw();
}; });
$('#spShare').onclick = function () { closeSheet(); sharePicture(q, false); }; $('#spSave').onclick = function () { closeSheet(); sharePicture(q, true); };
makeImage(q, function () {}, { target: $('#spCanvas') });
});
}
draw();
}
return { SHAPES: SHAPES, shOpts: shOpts, pictureSheet: pictureSheet, makeImage: makeImage };
})
