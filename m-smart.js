(function () {
var SMF = 'smart-en-v1.bin', SMC = 'subtext-smart', SMD = 100, SM = { n: 0, w: {}, v: null, c: {} };
function smHave() { return window.__smData ? Promise.resolve(true) : (window.caches ? caches.open(SMC).then(function (c) { return c.match(SMF); }).then(function (r) { return !!r; }) : Promise.resolve(false)); }
function smParse(buf) {
var dv = new DataView(buf), n = dv.getUint32(4, true), d = dv.getUint32(8, true), vb = dv.getUint32(12, true);
if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'SMV1' || d !== SMD) throw new Error('bad file');
var words = new TextDecoder().decode(new Uint8Array(buf, 16, vb)).split('\n'), q = new Int8Array(buf, 16 + vb, n * d), v = new Float32Array(n * d), mu = new Float32Array(d), i, j, s;
for (i = 0; i < n; i++) for (j = 0; j < d; j++) mu[j] += q[i * d + j] / 127 / n;
for (i = 0; i < n; i++) { s = 0; for (j = 0; j < d; j++) { v[i * d + j] = q[i * d + j] / 127 - mu[j]; s += v[i * d + j] * v[i * d + j]; } s = Math.sqrt(s) || 1; for (j = 0; j < d; j++) v[i * d + j] /= s; }
SM = { n: n, w: {}, v: v, c: {} }; words.forEach(function (w, k) { SM.w[w] = k; });
}
function smLoad() {
if (SM.v) return Promise.resolve(true);
if (window.__smData) { smParse(window.__smData); return Promise.resolve(true); }
return caches.open(SMC).then(function (c) { return c.match(SMF); }).then(function (r) { if (!r) return false; return r.arrayBuffer().then(function (b) { smParse(b); return true; }); });
}
function smDownload(prog) {
return fetch(SMF).then(function (r) {
if (!r.ok) throw new Error('HTTP ' + r.status); var tot = +r.headers.get('content-length') || 3244088, got = 0, parts = [];
if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { return b; });
var rd = r.body.getReader();
return (function step() { return rd.read().then(function (x) { if (x.done) return new Blob(parts).arrayBuffer(); parts.push(x.value); got += x.value.length; if (prog) prog(Math.min(1, got / tot)); return step(); }); })();
}).then(function (b) { smParse(b); return caches.open(SMC).then(function (c) { return c.put(SMF, new Response(b)); }); }).then(function () { return true; });
}
function smRemove() { SM = { n: 0, w: {}, v: null, c: {} }; return window.caches ? caches.delete(SMC) : Promise.resolve(); }
function smEmbed(t) {
var ws = String(t || '').toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g), v = new Float32Array(SMD), k = 0, i, j, w, s = 0;
if (!ws) return null;
ws.forEach(function (x) { i = SM.w[x]; if (i === undefined || i < 60) return; w = Math.pow(Math.log(i + 30), 1.5); k++; for (j = 0; j < SMD; j++) v[j] += w * SM.v[i * SMD + j]; });
if (!k) return null; for (j = 0; j < SMD; j++) s += v[j] * v[j]; s = Math.sqrt(s) || 1; for (j = 0; j < SMD; j++) v[j] /= s; return v;
}
function smRank(q) {
var qv = SM.v && smEmbed(q); if (!qv) return []; var sc = [], sum = 0, sq = 0, n = 0;
S.quotes.forEach(function (x) {
var c = SM.c[x.id]; if (!c || c.t !== x.text) c = SM.c[x.id] = { t: x.text, v: smEmbed(x.text) }; if (!c.v) return;
var d = 0, j; for (j = 0; j < SMD; j++) d += qv[j] * c.v[j]; sc.push({ id: x.id, s: d }); sum += d; sq += d * d; n++;
});
if (n < 5) return []; var mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean)), min = mean + 2 * sd;
return sc.filter(function (h) { return h.s >= min; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
}
return { smLoad: smLoad, smDownload: smDownload, smRemove: smRemove, smRank: smRank };
})
