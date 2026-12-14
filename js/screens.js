/* Екрани: учење, вежбаоница, формуле, профил */
(function (G) {
  const PM = G.PM; const S = PM.S; const { fmt } = PM;
  const shade = (hex, p) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + p)))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); };
  const offs = [0, -38, -58, -38, 0, 38, 58, 38];
  const F = (s) => `<span class="m">${fmt(s)}</span>`;

  const stats = () => `<div class="stat fire"><span class="ic">🔥</span>${S.streak}</div><div class="stat xp"><span class="ic">⚡</span>${S.xp}</div><div class="stat"><span class="ic">👑</span>${PM.crowns()}</div>`;

  PM.s_learn = () => {
    let cur = null;
    PM.units.forEach((u, ui) => { if (!cur && PM.unitOpen(ui) && PM.lessonsDone(u.id) < u.lessons) cur = [ui, PM.lessonsDone(u.id)]; });
    let h = `<div class="topbar">${stats()}</div>`;
    const tot = PM.totalLessons(), dn = PM.crowns();
    h += `<div class="card hero fadeUp"><div class="hm">${PM.mascot(dn === 0 ? 'wave' : dn >= tot ? 'cheer' : 'happy')}</div><div><h3>${dn === 0 ? 'Здраво, ја сам Поли! 👋' : dn >= tot ? 'Ти си мајстор полинома! 🏆' : 'Настави где си стао!'}</h3><p>${dn === 0 ? 'Научићемо полиноме корак по корак. Кликни на прву лекцију!' : `Завршено ${dn} од ${tot} лекција.`}</p><div class="progress" style="margin-top:8px"><i style="width:${dn / tot * 100}%"></i></div></div></div>`;
    PM.units.forEach((u, ui) => {
      const open = PM.unitOpen(ui), c = u.color, cd = shade(c, -.22);
      h += `<div class="unit-banner fadeUp" style="background:${open ? c : '#afafaf'};box-shadow:0 5px 0 ${open ? cd : '#8d8d8d'}"><div><h2>${u.n}. ${u.title}</h2><p>${u.sub}</p></div><button class="btn ghost" data-theory="${ui}">📖 Теорија</button></div>`;
      h += '<div class="path">';
      for (let li = 0; li < u.lessons; li++) {
        const done = li < PM.lessonsDone(u.id), lock = !PM.lessonOpen(ui, li), isCur = cur && cur[0] === ui && cur[1] === li, last = li === u.lessons - 1;
        const icon = lock ? '🔒' : done ? '✓' : last ? '🏆' : '★';
        h += `<div class="node-wrap" style="left:${offs[li % offs.length]}px">`;
        if (isCur) h += `<div class="start-bubble" style="color:${c}">ПОЧНИ</div>`;
        h += `<button class="node ${done ? 'done' : isCur ? 'cur' : lock ? 'lock' : 'done'}" style="--c:${c};--cd:${cd}" data-u="${ui}" data-l="${li}" aria-label="Лекција ${li + 1}">${isCur ? '<span class="node-ring"></span>' : ''}${icon}${done && last ? '<span class="crown">👑</span>' : ''}</button>`;
        if (isCur) h += `<div class="path-mascot">${PM.mascot('wave')}</div>`;
        h += '</div>';
      }
      h += '</div>';
    });
    return h;
  };
  PM.b_learn = (root) => {
    root.querySelectorAll('[data-theory]').forEach(b => b.onclick = () => { PM.sfx.tap(); PM.showTheory(PM.units[+b.dataset.theory]); });
    root.querySelectorAll('.node').forEach(b => b.onclick = () => {
      const ui = +b.dataset.u, li = +b.dataset.l;
      if (!PM.lessonOpen(ui, li)) { PM.sfx.bad(); PM.toast(PM.unitOpen(ui) ? 'Прво заврши претходну лекцију 🔒' : 'Прво заврши претходну јединицу 🔒'); return; }
      PM.sfx.tap(); PM.startLesson(ui, li);
    });
  };

  /* ---------- Вежбаоница ---------- */
  const matchOnly = (uid, n = 5) => {
    const ids = uid === 'mix' ? PM.units.map(u => u.id) : [uid]; const es = [];
    ids.forEach(id => PM.gen[id].forEach(e => { if (e._m === undefined) { const x = PM.inst(e); e._m = !!x && x.type === 'match'; } if (e._m) es.push(e); }));
    const out = []; let bag = PM.shuffle(es); while (out.length < n) { if (!bag.length) bag = PM.shuffle(es); out.push(bag.pop()); } return out;
  };
  PM.practice = (kind, uid) => {
    const title = kind;
    const mk = {
      match: () => matchOnly(uid, 5), mix2: () => PM.makeSet('mix', 2, 10), mix3: () => PM.makeSet('mix', 3, 10),
      unit: () => PM.makeSet(uid, 2, 10), unit3: () => PM.makeSet(uid, 3, 10),
    }[kind];
    PM.runSet({ mode: 'practice', set: mk(), key: kind + (uid || ''), retry: () => PM.practice(kind, uid), showExplain: true });
  };
  PM.s_practice = () => {
    let h = `<div class="topbar">${stats()}</div><h1 class="page-title">Вежбаоница 🎯</h1><p class="page-sub">Самосталне вежбе – без срца и без притиска. Рачунај, повезуј, понављај!</p>`;
    h += `<div class="section-label" style="text-align:left">Мешовито</div><div class="grid">
      <button class="pcard" style="--c:#58cc02" data-p="mix2"><span class="big">🎲</span><span><b>Мешовити задаци</b><small>10 задатака из свих јединица</small></span></button>
      <button class="pcard" style="--c:#ff4b4b" data-p="mix3"><span class="big">🔥</span><span><b>Изазов</b><small>10 тежих задатака</small></span></button>
      <button class="pcard" style="--c:#1cb0f6" data-p="match" data-u="mix"><span class="big">🔗</span><span><b>Повежи све</b><small>5 табли повезивања</small></span></button></div>`;
    h += `<div class="section-label" style="text-align:left">Задаци повезивања по јединицама</div><div class="grid">`;
    PM.units.forEach(u => { h += `<button class="pcard" style="--c:${u.color}" data-p="match" data-u="${u.id}"><span class="big">${u.icon}</span><span><b>${u.title}</b><small>Повезивање · најбоље: ${S.best['match' + u.id] || 0}%</small></span></button>`; });
    h += `</div><div class="section-label" style="text-align:left">Задаци по јединицама</div><div class="grid">`;
    PM.units.forEach(u => { h += `<button class="pcard" style="--c:${u.color}" data-p="unit" data-u="${u.id}"><span class="big">${u.icon}</span><span><b>${u.n}. ${u.title}</b><small>10 задатака · најбоље: ${S.best['unit' + u.id] || 0}%</small></span></button>`; });
    return h + '</div>';
  };
  PM.b_practice = (root) => root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { PM.sfx.tap(); PM.practice(b.dataset.p, b.dataset.u); });

  /* ---------- Формуле ---------- */
  const FORM = [
    ['Основно', ['p(x) = aₙxⁿ + … + a₁x + a₀', 'степен = највећи изложилац (aₙ ≠ 0)', 'p(0) = слободан члан, p(1) = збир коефицијената']],
    ['Множење', ['x^m · x^n = x^(m+n)', '(x^m)^n = x^(mn)', 'степен(A·B) = степен(A) + степен(B)']],
    ['Формуле скраћеног множења', ['(a + b)^2 = a^2 + 2ab + b^2', '(a - b)^2 = a^2 - 2ab + b^2', 'a^2 - b^2 = (a - b)(a + b)', '(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3', '(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3', 'a^3 + b^3 = (a + b)(a^2 - ab + b^2)', 'a^3 - b^3 = (a - b)(a^2 + ab + b^2)']],
    ['Растављање на чиниоце', ['1) извуци заједнички чинилац', '2) препознај формулу', '3) x^2 + (p+q)x + pq = (x + p)(x + q)', '4) груписање чланова']],
    ['Дељење', ['A = B · Q + R', 'степен(R) < степен(B)', 'степен(Q) = степен(A) − степен(B)']],
    ['Безу и нуле', ['Остатак при дељењу са (x − a) је p(a)', '(x − a) дели p(x) ⇔ p(a) = 0', 'целе нуле су делиоци слободног члана', 'Хорнер: b₀ = a₀, bₖ = aₖ + a·bₖ₋₁']],
  ];
  PM.s_formulas = () => {
    let h = `<div class="topbar">${stats()}</div><h1 class="page-title">Формуле 📘</h1><p class="page-sub">Све што треба да знаш на једном месту.</p>`;
    FORM.forEach(([t, items]) => { h += `<div class="card fcard"><h3>${t}</h3>${items.map(i => `<div class="formula">${fmt(i)}</div>`).join('')}</div>`; });
    h += `<h2 class="page-title" style="font-size:20px">Целокупна теорија</h2><div class="grid">`;
    PM.units.forEach((u, i) => { h += `<button class="pcard" style="--c:${u.color}" data-th="${i}"><span class="big">${u.icon}</span><span><b>${u.n}. ${u.title}</b><small>Отвори лекцију</small></span></button>`; });
    return h + '</div>';
  };
  PM.b_formulas = (root) => root.querySelectorAll('[data-th]').forEach(b => b.onclick = () => PM.showTheory(PM.units[+b.dataset.th]));

  /* ---------- Профил ---------- */
  PM.s_profile = () => {
    const acc = S.ok + S.bad ? Math.round(S.ok / (S.ok + S.bad) * 100) : 0;
    let h = `<div class="topbar">${stats()}</div><div style="display:flex;justify-content:center;margin-top:10px">${PM.mascot('happy')}</div><h1 class="page-title" style="text-align:center">Твој напредак</h1>`;
    h = h.replace('<div style="display:flex', '<div style="width:170px;margin:10px auto 0;display:flex');
    h += `<div class="stats-grid"><div class="sbox"><span class="ic">⚡</span><div><b>${S.xp}</b><small>XP бодова</small></div></div><div class="sbox"><span class="ic">🔥</span><div><b>${S.streak}</b><small>дана заредом</small></div></div><div class="sbox"><span class="ic">🎯</span><div><b>${acc}%</b><small>тачност</small></div></div><div class="sbox"><span class="ic">👑</span><div><b>${PM.crowns()}/${PM.totalLessons()}</b><small>лекција</small></div></div></div>`;
    h += `<div class="card" style="margin-top:16px"><h3>Подешавања</h3><label class="set"><span>🔊 Звук</span><input type="checkbox" id="snd" ${PM.soundOn ? 'checked' : ''}></label><label class="set"><span>🔓 Отвори све лекције</span><input type="checkbox" id="unl" ${S.unlockAll ? 'checked' : ''}></label><button class="btn red sm" id="rst" style="margin-top:10px">Обриши напредак</button></div>`;
    return h;
  };
  PM.b_profile = (root) => {
    root.querySelector('#snd').onchange = (e) => { PM.soundOn = S.sound = e.target.checked; PM.save(); };
    root.querySelector('#unl').onchange = (e) => { S.unlockAll = e.target.checked; PM.save(); };
    root.querySelector('#rst').onclick = () => { if (confirm('Сигурно желиш да обришеш сав напредак?')) { PM.reset(); PM.render(); } };
  };
})(globalThis);
