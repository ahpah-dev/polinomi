/* Покретање и навигација */
(function (G) {
  const PM = G.PM; const S = PM.S;
  const NAV = [['learn', '🏠', 'Учи'], ['practice', '🎯', 'Вежбаоница'], ['formulas', '📘', 'Формуле'], ['profile', '👤', 'Профил']];
  PM.tab = 'learn';
  const $ = (id) => document.getElementById(id);

  PM.render = () => {
    PM.checkStreak();
    $('side').innerHTML = `<div class="logo">поли</div>` + NAV.map(([k, ic, t]) => `<button class="nav-item ${PM.tab === k ? 'on' : ''}" data-tab="${k}"><span class="ic">${ic}</span><span class="t">${t}</span></button>`).join('');
    $('tabs').innerHTML = NAV.map(([k, ic, t]) => `<button class="tab ${PM.tab === k ? 'on' : ''}" data-tab="${k}"><span class="ic">${ic}</span>${t}</button>`).join('');
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { PM.tab = b.dataset.tab; PM.sfx.tap(); PM.render(); scrollTo({ top: 0 }); });
    const app = $('app'); app.innerHTML = PM['s_' + PM.tab](); PM['b_' + PM.tab] && PM['b_' + PM.tab](app);
    if (PM.tab === 'learn') { const c = app.querySelector('.node.cur'); if (c && !PM._scrolled) { PM._scrolled = 1; setTimeout(() => c.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150); } }
    const tot = PM.totalLessons(), dn = PM.crowns();
    $('right').innerHTML = `<div class="right-card"><div class="topbar-d">${['🔥 ' + S.streak, '⚡ ' + S.xp, '👑 ' + dn].map(x => `<div class="stat">${x}</div>`).join('')}</div></div>
      <div class="right-card"><h4>Поли каже…</h4><div style="width:140px;margin:0 auto">${PM.mascot('happy')}</div><p style="text-align:center">${PM.tip()}</p></div>
      <div class="right-card"><h4>Укупан напредак</h4><div class="progress"><i style="width:${dn / tot * 100}%"></i></div><p style="margin:8px 0 0;color:var(--ink2)">${dn} / ${tot} лекција</p></div>`;
  };
  PM.tip = () => ['Квадрат бинома има три члана – не заборави 2ab!', 'Безу: остатак при дељењу са x − a је p(a).', 'Увек прво потражи заједнички чинилац.', 'Провери резултат заменом x = 1.', 'Минус испред заграде мења знакове у загради.'][new Date().getDate() % 5];

  document.addEventListener('DOMContentLoaded', () => { PM.render(); });
  if (document.readyState !== 'loading') PM.render();
})(globalThis);
