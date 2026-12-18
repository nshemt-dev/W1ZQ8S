(function () {
var HWC = '#hwBox{position:relative;width:100%;max-width:340px;height:470px;margin:6px auto;background:var(--bg);border:1px solid var(--line);border-radius:22px;overflow:hidden;font-size:13px}' +
'#hwBox .hr{position:absolute;left:0;right:0;top:0;height:28px;text-align:center;line-height:28px;font-weight:700;font-size:12px;background:var(--acc);color:var(--accTxt)}#hwBox .hr.ai{background:#a78bfa;color:#120b2a}' +
'#hwBox .hn{position:absolute;right:10px;top:36px;width:32px;height:32px;border-radius:50%;background:var(--acc);color:var(--accTxt);font-weight:800;text-align:center;line-height:32px;z-index:5}#hwBox .hn.ai{background:#a78bfa;color:#120b2a}' +
'#hwBox .hs{position:absolute;left:0;right:0;top:28px;bottom:84px;padding:10px 12px;opacity:0;pointer-events:none;transition:opacity .35s}#hwBox .hs.on{opacity:1}#hwBox .hs.ai1{background:#10131c}' +
'#hwBox .hb{height:42px;border:2px solid var(--acc);border-radius:24px;background:var(--card2);display:flex;align-items:center;padding:0 14px;color:var(--txt);margin-right:40px}#hwBox .hg{margin-left:auto;width:28px;height:28px;border-radius:50%;background:var(--acc);color:var(--accTxt);text-align:center;line-height:28px;font-weight:700}' +
'#hwBox .hd{display:flex;gap:6px;margin:9px 0}#hwBox .hd div{flex:1;text-align:center;border:1px solid var(--line);border-radius:18px;padding:6px 0;font-size:12px;background:var(--card);color:var(--mut)}#hwBox .hd .on{background:var(--acc);color:var(--accTxt);font-weight:700;border-color:var(--acc)}#hwBox .hd .on.ai{background:#a78bfa;border-color:#a78bfa;color:#120b2a}' +
'#hwBox .hc{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:8px 78px 8px 10px;margin:7px 0;position:relative;animation:hwp .5s both}#hwBox .hc i{display:block;font-style:normal;color:var(--mut);font-size:11px;margin-top:3px}@keyframes hwp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
'#hwBox .hu{position:absolute;right:8px;top:7px;font-size:10px;border:1px solid #f59e0b;color:#f59e0b;border-radius:9px;padding:0 6px}#hwBox .hp{position:absolute;right:8px;bottom:6px;width:22px;height:22px;border:1px solid var(--acc);border-radius:50%;color:var(--acc);text-align:center;line-height:20px;font-size:15px}#hwBox .hh{animation:hwh .8s infinite}@keyframes hwh{50%{transform:scale(1.3)}}' +
'#hwBox .hk{border:2px solid var(--acc);border-radius:12px;background:var(--card2);padding:9px;margin:9px 0}#hwBox .hk b{color:var(--acc)}#hwBox .hq{display:block;text-align:center;border:1px solid var(--acc);background:var(--card2);border-radius:22px;padding:12px;margin:9px 0}' +
'#hwBox .ht{border-radius:13px;padding:8px 10px;margin:7px 0;max-width:92%;font-size:12px}#hwBox .hm{background:#26324a;margin-left:auto}#hwBox .ho{background:#1a1f2e;border:1px solid #2a3144}#hwBox .hy{display:inline-block;margin-top:5px;border:1px solid #a78bfa;border-radius:8px;padding:2px 8px;color:#a78bfa}' +
'#hwBox .hi{position:absolute;left:10px;right:10px;bottom:10px;border:1px solid #2a3144;border-radius:20px;padding:9px 13px;color:var(--mut);background:#1a1f2e}' +
'#hwBox .hp2{position:absolute;left:0;right:0;top:215px;text-align:center;font-size:40px;opacity:0;transition:opacity .3s;z-index:4;color:var(--txt)}#hwBox .hp2.on{opacity:1}#hwBox .hp2 small{display:block;font-size:13px;color:var(--mut)}' +
'#hwBox .hx{position:absolute;left:10px;right:10px;bottom:10px;background:var(--card2);border:1px solid var(--line);border-radius:13px;padding:9px 11px;height:72px;overflow:hidden;font-size:13px}#hwBox .hx b{color:var(--acc)}#hwBox .hx.ai b{color:#a78bfa}' +
'#hwDots{display:flex;gap:6px;justify-content:center;margin:8px 0}#hwDots span{width:8px;height:8px;border-radius:50%;background:#334155}#hwDots span.on{background:var(--acc)}.hwl{margin:6px 0;padding:8px 10px;border:1px solid var(--line);border-radius:12px}.hwl b{display:block}';
var HWF = [
{ s: 0, n: '1', r: 'In Subtext', d: 4000, c: '<b>My quotes.</b> Your own library. Instant, private, works offline.' },
{ s: 1, n: '2', r: 'In Subtext', d: 4500, c: '<b>Web.</b> Quotes from the internet. Needs a connection. Not checked: tap + only on the ones you like.' },
{ s: 2, n: '3', r: 'In Subtext', d: 3000, c: '<b>AI, step 1.</b> Pick AI, type what you want, press the arrow.' },
{ s: 3, n: '4', r: 'In Subtext', d: 3000, hop: 'Go to your AI app', c: '<b>AI, step 2.</b> The question is copied for you. Now open your AI app (ChatGPT, Gemini...).' },
{ s: 4, n: '5', r: 'In your AI app', ai: 1, d: 3200, c: '<b>AI, step 3.</b> In your AI app: paste the question and send it.' },
{ s: 5, n: '6', r: 'In your AI app', ai: 1, d: 3200, hop: 'Come back to Subtext', c: '<b>AI, step 4.</b> When it answers, tap the Copy icon under the answer.' },
{ s: 6, n: '7', r: 'In Subtext', d: 3000, c: '<b>AI, step 5.</b> Back in Subtext: press Paste the answer.' },
{ s: 7, n: '8', r: 'In Subtext', d: 3500, c: '<b>AI, step 6.</b> The quotes appear. Tap + to keep one in My quotes.' },
{ s: 8, n: '9', r: 'In Subtext', d: 4500, sw: 1, c: '<b>Switch any time</b> with the three buttons under the search bar. Each keeps its own results.' }
];
function hwBadges(on, id) { return '<div class="hd"' + (id ? ' id="' + id + '"' : '') + '><div class="' + (on === 0 ? 'on' : '') + '">My quotes</div><div class="' + (on === 1 ? 'on' : '') + '">Web</div><div class="ai' + (on === 2 ? ' on' : '') + '">AI</div></div>'; }
function hwCard(t, a, tag, plus, hit) { return '<div class="hc">' + t + (tag ? '<span class="hu">' + tag + '</span>' : '') + '<i>' + a + '</i>' + (plus ? '<span class="hp' + (hit ? ' hh' : '') + '">+</span>' : '') + '</div>'; }
function hwBar(t) { return '<div class="hb">' + t + '<span class="hg">&rarr;</span></div>'; }
function hwScreens() {
var q = 'cheer me up after a bad day';
return [
hwBar('funny quotes') + hwBadges(0) + hwCard('Laughter is the best medicine.', 'from your library') + hwCard('A day without laughter is wasted.', 'from your library'),
hwBar('funny quotes') + hwBadges(1) + hwCard('I can resist everything except temptation.', 'Wikiquote', 'unverified', 1, 1) + hwCard('Always forgive your enemies.', 'Wikiquote', 'unverified', 1),
hwBar(q) + hwBadges(2) + '<div class="hk" style="opacity:.5">Type what you want, then press the arrow.</div>',
hwBar(q) + hwBadges(2) + '<div class="hk"><b>&#10003; Question copied.</b> Ask your AI, copy its answer, then come back and press Paste the answer.</div>',
'<div class="ht hm">Suggest 6 real quotes: &quot;' + q + '&quot;... Reply with a JSON array only.</div><div class="ht ho" style="opacity:.5">...</div><div class="hi">Paste (long press), then send</div>',
'<div class="ht hm">Suggest 6 real quotes: &quot;cheer me up...&quot;</div><div class="ht ho">[ {&quot;text&quot;:&quot;The darkest hour has only sixty minutes.&quot;,&quot;author&quot;:&quot;Morris Mandel&quot;}, ... ]<br><span class="hy">Copy</span></div>',
hwBar(q) + hwBadges(2) + '<div class="hk"><b>&#10003; Question copied.</b></div><div class="hq">Paste the answer</div>',
hwBar(q) + hwBadges(2) + hwCard('The darkest hour has only sixty minutes.', 'Morris Mandel', 'from AI', 1, 1) + hwCard('This too shall pass.', 'Persian proverb', 'from AI', 1),
hwBar('funny quotes') + hwBadges(0, 'hwSw') + hwCard('Each mode keeps its own results.', 'switch back and forth, nothing is lost')
];
}
function hwStatic() {
var t = [['1. My quotes', 'Your own library. Instant, private, works offline.'], ['2. Web', 'Quotes from the internet. Needs a connection. Not checked: tap + only on the ones you like.'], ['3. AI', 'Pick AI, type what you want, press the arrow. The question is copied for you. Open your AI app, paste it, send it. Tap Copy under the answer. Back in Subtext press Paste the answer, then tap + to keep a quote.'], ['4. Switch', 'Use the three buttons under the search bar any time. Each keeps its own results.']];
return t.map(function (x) { return '<div class="hwl"><b>' + x[0] + '</b>' + x[1] + '</div>'; }).join('');
}
function hwOpen(h0) { var go0 = typeof h0 === 'number' ? h0 : 0;
if (!$('#hwCss')) { var st = document.createElement('style'); st.id = 'hwCss'; st.textContent = HWC; document.head.appendChild(st); }
S.set.hwSeen = 1; save(); var still = false; try { still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) {}
var h = '<h3>Where quotes come from</h3>';
if (still) h += hwStatic() + '<p class="mut">Gemini with a saved key does the AI steps in one tap (More > AI search).</p>';
else h += '<div id="hwBox"><div class="hr" id="hwR">In Subtext</div><div class="hn" id="hwN">1</div>' + hwScreens().map(function (x, i) { return '<div class="hs' + (i === 4 || i === 5 ? ' ai1' : '') + '" id="hwS' + i + '">' + x + '</div>'; }).join('') + '<div class="hp2" id="hwH"></div><div class="hx" id="hwX"></div></div><div id="hwDots">' + HWF.map(function () { return '<span></span>'; }).join('') + '</div><p class="mut" style="font-size:12px">Gemini with a saved key does the AI steps in one tap (More > AI search).</p><div class="row" style="justify-content:center"><button class="btn" id="hwBk" type="button" aria-label="Back">&#8249;</button><button class="btn" id="hwPP" type="button">Pause</button><button class="btn" id="hwNx" type="button" aria-label="Next">&#8250;</button><button class="btn" id="hwRP" type="button">Replay</button></div>';
sheet(h, function (sh) {
if (still) return; var i = 0, t = null, paused = false, dots = $$('#hwDots span');
function show(k) {
if (!$('#hwBox')) return; i = k; var f = HWF[k];
$$('#hwBox .hs').forEach(function (e) { e.classList.remove('on'); }); var el = $('#hwS' + f.s); void el.offsetWidth; el.classList.add('on');
$$('.hc', el).forEach(function (c) { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; });
var ai = f.s >= 2 && f.s <= 7; $('#hwR').textContent = f.r; $('#hwR').className = 'hr' + (f.ai ? ' ai' : ''); $('#hwN').textContent = f.n; $('#hwN').className = 'hn' + (ai ? ' ai' : '');
$('#hwX').innerHTML = f.c; $('#hwX').className = 'hx' + (ai ? ' ai' : ''); var hp = $('#hwH'); hp.innerHTML = f.hop ? '&#8644;<small>' + f.hop + '</small>' : ''; hp.classList.toggle('on', !!f.hop);
dots.forEach(function (d, j) { d.classList.toggle('on', j === k); });
if (f.sw) [0, 1, 2].forEach(function (b) { setTimeout(function () { var sw = $('#hwSw'); if (sw) Array.prototype.forEach.call(sw.children, function (e, x) { e.classList.toggle('on', x === b); }); }, b * 1300); });
clearTimeout(t); if (!paused) t = setTimeout(function () { show((k + 1) % HWF.length); }, f.d);
}
$('#hwPP').onclick = function () { paused = !paused; this.textContent = paused ? 'Play' : 'Pause'; if (paused) clearTimeout(t); else show((i + 1) % HWF.length); };
function nav(d) { var k = Math.max(0, Math.min(HWF.length - 1, i + d)); paused = true; $('#hwPP').textContent = 'Play'; show(k); }
$('#hwBk').onclick = function () { nav(-1); }; $('#hwNx').onclick = function () { nav(1); };
$('#hwRP').onclick = function () { paused = false; $('#hwPP').textContent = 'Pause'; show(go0); };
show(go0);
});
}
return { hwOpen: hwOpen };
})
