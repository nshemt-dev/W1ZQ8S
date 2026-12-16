(function () {
var NNC = 'subtext-smart', NNB = new URL('smart/', document.baseURI).href, NND = 384;
var NNF = [['vocab.txt', 'text/plain', 231507], ['ort.wasm.min.mjs', 'text/javascript', 53725], ['ort-wasm-simd-threaded.mjs', 'text/javascript', 24738], ['ort-wasm-simd-threaded.wasm', 'application/wasm', 14848852], ['model.onnx', 'application/octet-stream', 22928619]];
var NN = { voc: null, ort: null, sess: null, idx: {}, qc: {}, chain: Promise.resolve(), syncing: false, again: false, stop: false };
function nnHave() { if (!window.caches) return Promise.resolve(false); return caches.open(NNC).then(function (c) { return Promise.all(NNF.map(function (f) { return c.match(NNB + f[0]); })); }).then(function (r) { return r.every(function (x) { return !!x; }); }); }
function nnGet(url, got0, tot, prog) {
return fetch(url).then(function (r) {
if (!r.ok) throw new Error('HTTP ' + r.status); var rd = r.body && r.body.getReader ? r.body.getReader() : null, parts = [], got = 0;
if (!rd) return r.arrayBuffer().then(function (b) { return new Uint8Array(b); });
return (function step() { return rd.read().then(function (x) { if (x.done) { var o = new Uint8Array(got), k = 0; parts.forEach(function (p) { o.set(p, k); k += p.length; }); return o; } if (NN.stop) throw new Error('cancelled'); parts.push(x.value); got += x.value.length; prog((got0 + got) / tot); return step(); }); })();
});
}
function nnDownload(prog) {
NN.stop = false; var tot = NNF.reduce(function (a, f) { return a + f[2]; }, 0), done = 0;
return caches.open(NNC).then(function (c) {
return NNF.reduce(function (p, f) { return p.then(function () { return c.match(NNB + f[0]).then(function (hit) { if (hit) { done += f[2]; prog(done / tot); return; } return nnGet(NNB + f[0], done, tot, prog).then(function (b) { done += f[2]; return c.put(NNB + f[0], new Response(b, { headers: { 'Content-Type': f[1] } })); }); }); }); }, Promise.resolve());
});
}
function nnCancel() { NN.stop = true; }
function nnVocab(text) { NN.voc = {}; text.split('\n').forEach(function (t, i) { NN.voc[t] = i; }); }
function nnBasic(t) {
t = t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); var o = [];
t.split(/\s+/).filter(Boolean).forEach(function (w) { var cur = ''; Array.from(w).forEach(function (ch) { if (/[\p{P}\p{S}]/u.test(ch) || /[一-鿿]/.test(ch)) { if (cur) o.push(cur); o.push(ch); cur = ''; } else cur += ch; }); if (cur) o.push(cur); });
return o;
}
function nnPiece(w) {
if (w.length > 100) return [100]; var ids = [], s = 0;
while (s < w.length) { var e = w.length, f = null; while (s < e) { var sub = w.slice(s, e); if (s > 0) sub = '##' + sub; if (NN.voc[sub] !== undefined) { f = NN.voc[sub]; break; } e--; } if (f === null) return [100]; ids.push(f); s = e; }
return ids;
}
function nnEnc(t) { var ids = [101]; nnBasic(String(t)).forEach(function (w) { nnPiece(w).forEach(function (x) { ids.push(x); }); }); ids = ids.slice(0, 127); ids.push(102); return ids; }
function nnLoad() {
if (NN.sess) return Promise.resolve(true);
return caches.open(NNC).then(function (c) { return c.match(NNB + 'vocab.txt').then(function (r) { if (!r) throw new Error('files missing'); return r.text(); }).then(function (t) { nnVocab(t); return c.match(NNB + 'model.onnx'); }); })
.then(function (r) { if (!r) throw new Error('files missing'); return r.arrayBuffer(); })
.then(function (b) { return import(NNB + 'ort.wasm.min.mjs').then(function (ort) { NN.ort = ort; ort.env.wasm.wasmPaths = NNB; ort.env.wasm.numThreads = 1; return ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ['wasm'] }); }); })
.then(function (s) { NN.sess = s; return nnIdbAll(); }).then(function (a) { NN.idx = a; return true; });
}
function nnBatch(texts) {
var encs = texts.map(nnEnc), L = Math.max.apply(null, encs.map(function (e) { return e.length; })), B = encs.length, ids = new BigInt64Array(B * L), am = new BigInt64Array(B * L), T = NN.ort.Tensor;
encs.forEach(function (e, i) { e.forEach(function (x, j) { ids[i * L + j] = BigInt(x); am[i * L + j] = BigInt(1); }); });
var feeds = { input_ids: new T('int64', ids, [B, L]), attention_mask: new T('int64', am, [B, L]) };
if (NN.sess.inputNames.indexOf('token_type_ids') >= 0) feeds.token_type_ids = new T('int64', new BigInt64Array(B * L), [B, L]);
return NN.sess.run(feeds).then(function (out) {
var o = out[NN.sess.outputNames[0]], d = o.dims, res = [];
for (var i = 0; i < B; i++) {
var v, k, j, s = 0;
if (d.length === 3) { var H = d[2], n = encs[i].length; v = new Float32Array(H); for (j = 0; j < n; j++) for (k = 0; k < H; k++) v[k] += o.data[(i * L + j) * H + k] / n; } else { var H2 = d[1]; v = Float32Array.from(o.data.slice(i * H2, (i + 1) * H2)); }
for (k = 0; k < v.length; k++) s += v[k] * v[k]; s = Math.sqrt(s) || 1; for (k = 0; k < v.length; k++) v[k] /= s; res.push(v);
}
return res;
});
}
function nnRun(f) { var p = NN.chain.then(f); NN.chain = p.then(function () {}, function () {}); return p; }
function nnQuery(q) { if (NN.qc[q]) return Promise.resolve(); return nnRun(function () { return nnBatch([q]); }).then(function (r) { var k = Object.keys(NN.qc); if (k.length > 30) delete NN.qc[k[0]]; NN.qc[q] = r[0]; }); }
function nnHash(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return h + ':' + t.length; }
function nnOk(t) { var he = (String(t).match(/[֐-׿]/g) || []).length; return /[A-Za-z]{3}/.test(t) && he < t.length * 0.2; }
function nnRank(q) {
var qv = NN.qc[q]; if (!qv) return null; var sc = [], sum = 0, sq = 0, n = 0, i, j;
S.quotes.forEach(function (x) { var e = NN.idx[x.id]; if (!e) return; var d = 0; for (j = 0; j < NND; j++) d += qv[j] * e.v[j]; d /= 127; sc.push({ id: x.id, s: d }); sum += d; sq += d * d; n++; });
if (n < 5) return []; var mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean)), min = mean + 2 * sd;
return sc.filter(function (h) { return h.s >= min; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
}
function nnSync(prog) {
if (!NN.sess) return Promise.resolve(); if (NN.syncing) { NN.again = true; return Promise.resolve(); } NN.syncing = true; NN.stop = false;
var want = {}, todo = []; S.quotes.forEach(function (x) { if (!nnOk(x.text)) return; var h = nnHash(x.text); want[x.id] = 1; if (!NN.idx[x.id] || NN.idx[x.id].h !== h) todo.push(x); });
var gone = Object.keys(NN.idx).filter(function (id) { return !want[id]; }); gone.forEach(function (id) { delete NN.idx[id]; });
var total = todo.length, done = 0, t0 = Date.now(); todo.sort(function (a, b) { return a.text.length - b.text.length; });
return nnIdbDel(gone).then(function () {
return (function step() {
if (NN.stop || done >= total) return;
var part = todo.slice(done, done + 8);
return nnRun(function () { return nnBatch(part.map(function (x) { return x.text; })); }).then(function (vs) {
var recs = part.map(function (x, i) { var q = new Int8Array(NND); for (var k = 0; k < NND; k++) q[k] = Math.max(-127, Math.min(127, Math.round(vs[i][k] * 127))); return { id: x.id, h: nnHash(x.text), v: q }; });
recs.forEach(function (r) { NN.idx[r.id] = r; done++; }); return nnIdbPut(recs);
}).then(function () { if (prog) prog(done, total, (Date.now() - t0) / Math.max(1, done) * (total - done) / 1000); return new Promise(function (r) { setTimeout(r, 0); }); }).then(step);
})();
}).then(function () { NN.syncing = false; var again = NN.again; NN.again = false; if (again && !NN.stop) return nnSync(prog); }, function (e) { NN.syncing = false; throw e; });
}
function nnCount() { return Object.keys(NN.idx).length; }
function nnDb() { return new Promise(function (ok, bad) { var r = indexedDB.open('subtext-smart', 1); r.onupgradeneeded = function () { r.result.createObjectStore('idx', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { bad(r.error); }; }); }
function nnTx(mode, f) { return nnDb().then(function (db) { return new Promise(function (ok, bad) { var t = db.transaction('idx', mode), st = t.objectStore('idx'), out = f(st); t.oncomplete = function () { db.close(); ok(out && out.result); }; t.onerror = t.onabort = function () { db.close(); bad(t.error); }; }); }); }
function nnIdbAll() { return nnTx('readonly', function (st) { var rq = st.getAll(); return rq; }).then(function (a) { var o = {}; (a || []).forEach(function (r) { o[r.id] = r; }); return o; }).catch(function () { return {}; }); }
function nnIdbPut(recs) { return nnTx('readwrite', function (st) { recs.forEach(function (r) { st.put(r); }); }).catch(function () {}); }
function nnIdbDel(ids) { if (!ids.length) return Promise.resolve(); return nnTx('readwrite', function (st) { ids.forEach(function (id) { st.delete(id); }); }).catch(function () {}); }
function nnUnload() { try { if (NN.sess && NN.sess.release) NN.sess.release(); } catch (_) {} NN.sess = null; NN.ort = null; NN.idx = {}; NN.qc = {}; }
function nnRemove() {
NN.stop = true; nnUnload();
return (window.caches ? caches.open(NNC).then(function (c) { return Promise.all(NNF.map(function (f) { return c.delete(NNB + f[0]); })); }) : Promise.resolve()).then(function () { try { indexedDB.deleteDatabase('subtext-smart'); } catch (_) {} });
}
return { nnHave: nnHave, nnDownload: nnDownload, nnCancel: nnCancel, nnVocab: nnVocab, nnEnc: nnEnc, nnLoad: nnLoad, nnQuery: nnQuery, nnRank: nnRank, nnSync: nnSync, nnCount: nnCount, nnUnload: nnUnload, nnRemove: nnRemove };
})
