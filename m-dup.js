(function () {
var DUPMODE = { exact: 1, close: 0.85, loose: 0.65 };
function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
function dupSig(q) { var w = norm(q.text).split(' ').filter(Boolean), u = {}, a = []; w.forEach(function (x) { if (!u[x]) { u[x] = 1; a.push(x); } }); return { id: q.id, n: norm(q.text), w: a, set: u }; }
function jaccard(a, b) { var i = 0; a.w.forEach(function (x) { if (b.set[x]) i++; }); var un = a.w.length + b.w.length - i; return un ? i / un : 0; }
function dupJob(mode) {
var thr = DUPMODE[mode] || DUPMODE.close, sigs = S.quotes.map(dupSig), skip = {}, parent = {};
(S.set.notDup || []).forEach(function (k) { skip[k] = 1; }); sigs.forEach(function (s) { parent[s.id] = s.id; });
function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
function join(a, b) { if (skip[pairKey(a, b)]) return; var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }
var byNorm = {}; sigs.forEach(function (s) { if (s.n) (byNorm[s.n] = byNorm[s.n] || []).push(s.id); });
Object.keys(byNorm).forEach(function (k) { var g = byNorm[k]; for (var i = 1; i < g.length; i++) join(g[0], g[i]); });
var post = {}; sigs.forEach(function (s, i) { s.w.forEach(function (w) { if (w.length >= 3) (post[w] = post[w] || []).push(i); }); });
var cap = Math.max(40, sigs.length * 0.08), pos = 0, total = sigs.length;
function work(budget) {
var end = Math.min(total, pos + budget);
for (; pos < end; pos++) {
if (thr >= 1) continue;
var a = sigs[pos], seen = {};
a.w.forEach(function (w) {
var p = post[w]; if (!p || p.length > cap) return;
for (var k = 0; k < p.length; k++) {
var j = p[k]; if (j <= pos || seen[j]) continue; seen[j] = 1;
var b = sigs[j], lo = Math.min(a.w.length, b.w.length), hi = Math.max(a.w.length, b.w.length);
if (hi && lo / hi < thr) continue;
if (jaccard(a, b) >= thr) join(a.id, b.id);
}
});
}
return pos >= total;
}
function groups() {
var g = {}; sigs.forEach(function (s) { var r = find(s.id); (g[r] = g[r] || []).push(s.id); });
return Object.keys(g).map(function (k) { return g[k]; }).filter(function (x) { return x.length > 1; });
}
return { work: work, groups: groups, total: total, done: function () { return pos; } };
}
function findDupGroups(mode) { var j = dupJob(mode); j.work(1e9); return j.groups(); }
function listCount(id) { var n = 0; S.lists.forEach(function (l) { if (l.ids.indexOf(id) >= 0) n++; }); return n; }
function dupScore(q) { return (q.favorite ? 100 : 0) + listCount(q.id) * 10 + trList(q).length * 3 + (q.addedByMe ? 1 : 0) + Math.min(5, String(q.text).length / 100); }
function dupBest(ids) { var best = null, bs = -1; ids.forEach(function (id) { var q = byId(id); if (q && dupScore(q) > bs) { bs = dupScore(q); best = id; } }); return best; }
function dupMerge(ids, keepId) {
var keep = byId(keepId); if (!keep) return false;
ids.forEach(function (id) {
if (id === keepId) return; var o = byId(id); if (!o) return;
if (o.favorite) keep.favorite = true;
keep.tags = (keep.tags || []).concat((o.tags || []).filter(function (t) { return (keep.tags || []).indexOf(t) < 0; }));
trList(o).forEach(function (t) { if (!trList(keep).some(function (x) { return x.lang === t.lang; })) keep.translations = trList(keep).concat([t]); });
['sourceName', 'sourceUrl', 'contextNote'].forEach(function (f) { if (!keep[f] && o[f]) keep[f] = o[f]; });
S.lists.forEach(function (l) { var i = l.ids.indexOf(id); if (i >= 0) { l.ids.splice(i, 1); if (l.ids.indexOf(keepId) < 0) l.ids.push(keepId); } });
S.quotes = S.quotes.filter(function (q) { return q.id !== id; });
});
touch(ids.length); return true;
}
var DS = { mode: 'close', groups: [], i: 0, merged: 0, marked: 0, later: 0, keep: '', token: 0 };
function dupSheet() {
DS.token++;
var h = '<h3>Find duplicates</h3><div class="mut">Strictness</div><div class="chips">' + [['exact', 'Exact'], ['close', 'Close'], ['loose', 'Loose']].map(function (p) { return '<button class="chip" type="button" data-m="' + p[0] + '" aria-pressed="' + (DS.mode === p[0]) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
'<p class="mut">Exact: the same words. Close: a few words or the punctuation differ. Loose: also finds quotes that are only similar, so check each one.</p>' +
'<div class="row"><button class="btn go grow" id="dsScan" type="button">Scan ' + S.quotes.length + ' quotes</button><button class="btn" id="dsClose" type="button">Close</button></div>';
sheet(h, function (sh) {
$$('[data-m]', sh).forEach(function (b) { b.onclick = function () { DS.mode = b.dataset.m; dupSheet(); }; });
$('#dsScan').onclick = dupScan; $('#dsClose').onclick = closeSheet;
});
}
function dupScan() {
var tok = ++DS.token, job = dupJob(DS.mode);
sheet('<h3>Scanning...</h3><div class="prog"><i id="dsBar"></i></div><div class="mut" id="dsPct" style="margin-top:6px">0%</div>');
(function step() {
if (tok !== DS.token || !$('#dsBar')) return;
var done = job.work(250), pct = job.total ? Math.round(job.done() / job.total * 100) : 100;
$('#dsBar').style.width = pct + '%'; $('#dsPct').textContent = pct + '%';
if (done) { DS.groups = job.groups(); DS.i = 0; DS.merged = 0; DS.marked = 0; DS.later = 0; dupGroup(); } else setTimeout(step, 0);
})();
}
function dupGroup() {
while (DS.i < DS.groups.length && DS.groups[DS.i].filter(byId).length < 2) DS.i++;
if (DS.i >= DS.groups.length) return dupDone();
var ids = DS.groups[DS.i].filter(byId); if (ids.indexOf(DS.keep) < 0) DS.keep = dupBest(ids);
var h = '<h3>Group ' + (DS.i + 1) + ' of ' + DS.groups.length + '</h3><div class="mut" style="margin-bottom:6px">Tap the quote you want to keep.</div>';
ids.forEach(function (id) {
var q = byId(id), n = listCount(id), bits = [q.attribution || 'Unknown'];
if (n) bits.push('in ' + n + ' list' + (n > 1 ? 's' : '')); if (q.favorite) bits.push('favorite'); if (trList(q).length) bits.push(trList(q).length + ' translation' + (trList(q).length > 1 ? 's' : ''));
h += '<button class="gcard" type="button" data-k="' + esc(id) + '" aria-pressed="' + (id === DS.keep) + '" style="width:100%;background:var(--card2)"><div style="font-weight:700" dir="auto">' + esc(q.text) + '</div><div class="mut">' + esc(bits.join(' · ')) + (id === DS.keep ? ' · KEEP' : '') + '</div></button>';
});
h += '<div class="mut">Merging keeps favorites, list places, topics and translations of all of them.</div><div class="row" style="margin-top:10px"><button class="btn go" id="dgMerge" type="button">Merge</button><button class="btn" id="dgNot" type="button">Not duplicates</button><button class="btn" id="dgLater" type="button">Later</button></div>';
sheet(h, function (sh) {
$$('[data-k]', sh).forEach(function (b) { b.onclick = function () { DS.keep = b.dataset.k; dupGroup(); }; });
$('#dgMerge').onclick = function () {
var keep = DS.keep, snap = JSON.stringify([S.quotes, S.lists, S.set.changes]);
dupMerge(ids, keep); save(); renderAll(); DS.merged++; DS.i++;
toast('Duplicates merged', function () { var r = JSON.parse(snap); S.quotes = r[0]; S.lists = r[1]; S.set.changes = r[2]; DS.merged = Math.max(0, DS.merged - 1); save(); renderAll(); });
dupGroup();
};
$('#dgNot').onclick = function () {
S.set.notDup = S.set.notDup || []; for (var a = 0; a < ids.length; a++) for (var b = a + 1; b < ids.length; b++) { var k = pairKey(ids[a], ids[b]); if (S.set.notDup.indexOf(k) < 0) S.set.notDup.push(k); }
save(); DS.marked++; DS.i++; dupGroup();
};
$('#dgLater').onclick = function () { DS.later++; DS.i++; dupGroup(); };
});
}
function dupDone() {
var left = DS.later;
sheet('<h3>Done</h3><div class="card"><b>' + DS.merged + ' merged, ' + DS.marked + ' marked "not duplicates", ' + left + ' left.</b><div class="mut" style="margin-top:6px">Your library now has ' + S.quotes.length + ' quotes.</div></div><div class="row" style="margin-top:10px"><button class="btn" id="ddAgain" type="button">Scan again</button><button class="btn go" id="ddOk" type="button">Close</button></div>', function () {
$('#ddOk').onclick = closeSheet; $('#ddAgain').onclick = dupSheet;
});
}
$('#dupBtn').onclick = dupSheet;
return { findDupGroups: findDupGroups, dupJob: dupJob, dupMerge: dupMerge, dupSheet: dupSheet, DS: DS };
})
