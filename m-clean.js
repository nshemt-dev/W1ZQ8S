(function () {
var CL = { scope: '', kind: 'long', max: 100, sel: {} };
function clScoped() { return S.quotes.filter(function (q) { return !CL.scope || (q.attribution || 'Unknown') === CL.scope; }); }
function clInc(a) {
var g = {}, out = []; a.forEach(function (q) { var k = q.attribution || 'Unknown'; (g[k] = g[k] || []).push({ q: q, n: norm(q.text) }); });
Object.keys(g).forEach(function (k) {
var l = g[k].sort(function (x, y) { return x.n.length - y.n.length; });
for (var i = 0; i < l.length; i++) { if (l[i].n.length < 20) continue; for (var j = i + 1; j < l.length; j++) { if (l[j].n.length > l[i].n.length && l[j].n.indexOf(l[i].n) >= 0) { out.push({ q: l[i].q, why: 'Inside: ' + clip(l[j].q.text, 70) }); break; } } }
});
return out;
}
function clFind(kind) {
var a = clScoped();
if (kind === 'inc') return clInc(a);
if (kind === 'short') return a.filter(function (q) { return wordsOf(q.text) < 5; }).map(function (q) { return { q: q, why: wordsOf(q.text) + ' words' }; });
return a.filter(function (q) { return wordsOf(q.text) > CL.max; }).map(function (q) { return { q: q, why: wordsOf(q.text) + ' words' }; }).sort(function (x, y) { return wordsOf(y.q.text) - wordsOf(x.q.text); });
}
function cleanSheet() {
var rows = clFind(CL.kind), N = {}; ['long', 'inc', 'short'].forEach(function (k) { N[k] = k === CL.kind ? rows.length : clFind(k).length; });
var h = '<h3>Clean up your library</h3><div class="mut" style="margin:-6px 0 8px">You choose what to remove. Nothing is removed until you tick it and confirm, and you can undo right after.</div>';
h += '<select id="clAu" aria-label="Author"><option value="">All authors</option>' + authors().map(function (x) { return '<option value="' + esc(x[0]) + '"' + (CL.scope === x[0] ? ' selected' : '') + '>' + esc(x[0]) + ' (' + x[1] + ')</option>'; }).join('') + '</select>';
h += '<div class="chips clk">' + [['long', 'Long passages'], ['inc', 'Inside a longer one'], ['short', 'Very short']].map(function (c) { return '<button class="chip" type="button" data-k="' + c[0] + '" aria-pressed="' + (CL.kind === c[0]) + '">' + c[1] + ' ' + N[c[0]] + '</button>'; }).join('') + '</div>';
if (CL.kind === 'long') h += '<div class="clm"><span class="mut">Longer than</span><input id="clMax" type="number" inputmode="numeric" min="5" max="2000" value="' + CL.max + '" aria-label="Words"><span class="mut">words</span>' + [60, 100, 150].map(function (m) { return '<button class="chip" type="button" data-m="' + m + '" aria-pressed="' + (CL.max === m) + '">' + m + '</button>'; }).join('') + '</div>';
h += '<div class="mut" style="margin:4px 0">' + (CL.kind === 'inc' ? 'A quote whose whole text is already inside a longer quote by the same author. For near-identical copies use Find duplicates.' : CL.kind === 'short' ? 'Lines under 5 words. Some are fine (Know thyself), so look before you tick.' : 'Passages that are paragraphs rather than quotes.') + '</div>';
var shown = rows.slice(0, 150); h += '<div id="clList">';
shown.forEach(function (r) { h += '<label class="clr"><input type="checkbox" data-id="' + esc(r.q.id) + '"' + (CL.sel[r.q.id] ? ' checked' : '') + '><span class="clt" dir="auto">' + esc(clip(r.q.text, 160)) + '<span class="mut cls">' + esc(r.q.attribution || 'Unknown') + ' | ' + esc(r.why) + '</span></span></label>'; });
if (!rows.length) h += '<p class="mut" style="padding:12px 0">Nothing found here.</p>'; if (rows.length > 150) h += '<p class="mut">Showing the first 150 of ' + rows.length + '. Remove some and run it again.</p>';
var nSel = Object.keys(CL.sel).filter(function (k) { return CL.sel[k] && byId(k); }).length;
h += '</div><div class="row" style="margin-top:10px"><button class="btn" id="clAll" type="button">Tick all shown</button><button class="btn go grow" id="clDel" type="button"' + (nSel ? '' : ' disabled') + '>Remove ' + nSel + '</button></div>';
sheet(h, function (sh) {
$('#clAu').onchange = function () { CL.scope = this.value; CL.sel = {}; cleanSheet(); };
$$('[data-k]', sh).forEach(function (b) { b.onclick = function () { CL.kind = b.dataset.k; CL.sel = {}; cleanSheet(); }; });
var mx = $('#clMax'); if (mx) mx.onchange = function () { var v = Math.max(5, Math.min(2000, parseInt(this.value, 10) || 100)); CL.max = v; CL.sel = {}; cleanSheet(); };
$$('[data-m]', sh).forEach(function (b) { b.onclick = function () { CL.max = +b.dataset.m; CL.sel = {}; cleanSheet(); }; });
$$('#clList input', sh).forEach(function (c) { c.onchange = function () { CL.sel[c.dataset.id] = c.checked; var n = Object.keys(CL.sel).filter(function (k) { return CL.sel[k]; }).length; $('#clDel').textContent = 'Remove ' + n; $('#clDel').disabled = !n; }; });
$('#clAll').onclick = function () { shown.forEach(function (r) { CL.sel[r.q.id] = true; }); cleanSheet(); };
$('#clDel').onclick = function () {
var ids = Object.keys(CL.sel).filter(function (k) { return CL.sel[k] && byId(k); }); if (!ids.length) return;
if (!confirm('Remove ' + ids.length + ' quote' + (ids.length === 1 ? '' : 's') + ' from your library? You can undo right after.')) return;
var hs = {}; ids.forEach(function (i) { hs[i] = 1; }); CL.sel = {}; closeSheet();
act('Removed ' + ids.length + ' quote' + (ids.length === 1 ? '' : 's'), function () { S.quotes = S.quotes.filter(function (q) { return !hs[q.id]; }); S.lists.forEach(function (l) { l.ids = l.ids.filter(function (i) { return !hs[i]; }); }); touch(ids.length); });
};
});
}
return { cleanSheet: cleanSheet };
})
