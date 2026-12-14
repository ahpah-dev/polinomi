/* Лекција, теорија и резултат */
(function (G) {
  const PM = G.PM; const { shuffle, fmt } = PM; const S = PM.S;
  const ov = () => document.getElementById('overlay');
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  PM.openOv = () => { ov().classList.remove('hidden'); document.body.style.overflow = 'hidden'; };
  PM.closeOv = () => { ov().classList.add('hidden'); ov().innerHTML = ''; document.body.style.overflow = ''; PM.cleanup && PM.cleanup(); PM.cleanup = null; };
  PM.toast = (t) => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2200); };

  PM.makeSet = (uid, level, n = 10) => {
    const ids = uid === 'mix' ? PM.units.map(u => u.id) : [uid];
    let pool = []; ids.forEach(id => PM.gen[id].forEach(e => { if (e.l <= level && e.l >= Math.max(1, level - 1)) pool.push(e); }));
    let bag = shuffle(pool), out = [];
    while (out.length < n) { if (!bag.length) bag = shuffle(pool); out.push(bag.pop()); }
    if (uid !== 'mix') out.sort((a, b) => a.l - b.l);
    return out;
  };
  PM.inst = (e) => { for (let i = 0; i < 40; i++) { try { const x = e.f(); if (PM.valid(x)) return x; } catch (er) { } } return null; };

  /* ---------- Теорија ---------- */
  PM.showTheory = (unit, done) => {
    let i = 0; const o = ov(); PM.openOv();
    const draw = (dir) => {
      const s = unit.slides[i], last = i === unit.slides.length - 1;
      o.innerHTML = `<div class="lh"><button class="x" aria-label="Затвори">✕</button><div class="progress"><i style="width:${(i + 1) / unit.slides.length * 100}%"></i></div></div>
      <div class="lbody"><div class="tbody ${dir ? 'slideIn' : ''}"><div class="qtype">Јединица ${unit.n}</div><h2>${s.title}</h2><div class="tmascot">${PM.mascot(s.mood)}</div><div class="bubble">${s.html}</div></div></div>
      <div class="lfoot"><div class="in"><button class="btn white" id="bk" ${i === 0 ? 'disabled' : ''}>Назад</button><button class="btn blue" id="nx">${last ? 'Разумем!' : 'Даље'}</button></div></div>`;
      o.querySelector('.x').onclick = () => { PM.closeOv(); };
      o.querySelector('#bk').onclick = () => { i--; draw(-1); };
      o.querySelector('#nx').onclick = () => { PM.sfx.tap(); if (last) { S.theory[unit.id] = 1; PM.save(); PM.closeOv(); done && done(); } else { i++; draw(1); } };
    };
    draw(0);
    const key = (e) => { if (e.key === 'Enter' || e.key === 'ArrowRight') o.querySelector('#nx') && o.querySelector('#nx').click(); if (e.key === 'ArrowLeft') { const b = o.querySelector('#bk'); b && !b.disabled && b.click(); } };
    document.addEventListener('keydown', key); PM.cleanup = () => document.removeEventListener('keydown', key);
  };

  /* ---------- Лекција / вежба ---------- */
  // opts: {title, set:[entries], mode:'lesson'|'practice', onFinish(res), unit, lesson}
  PM.runSet = (opts) => {
    const o = ov(); PM.openOv();
    const total = opts.set.length; let queue = opts.set.map(e => ({ e })); let doneN = 0, hearts = opts.mode === 'lesson' ? 5 : 99, wrong = 0, right = 0, ctrl = null, cur = null, state = 'ask', t0 = Date.now();
    const keyH = (ev) => { if (ev.key === 'Enter') { const b = o.querySelector('#lmain'); if (b && !b.disabled) { ev.preventDefault(); b.click(); } } };
    document.addEventListener('keydown', keyH);
    PM.cleanup = () => { document.removeEventListener('keydown', keyH); ctrl && ctrl.destroy && ctrl.destroy(); };

    const shell = () => {
      o.innerHTML = `<div class="lh"><button class="x" aria-label="Затвори">✕</button><div class="progress"><i id="bar" style="width:${doneN / total * 100}%"></i></div>${opts.mode === 'lesson' ? `<div class="hearts" id="hrt">❤️ <span>${hearts}</span></div>` : ''}</div>
      <div class="lbody" id="lb"></div><div class="lfoot" id="ft"><div class="in"><div class="msg"></div><button class="btn white" id="skip">Прескочи</button><button class="btn" id="lmain" disabled>Провери</button></div></div>`;
      o.querySelector('.x').onclick = () => { if (confirm('Сигурно желиш да изађеш? Напредак ове лекције ће бити изгубљен.')) PM.closeOv(); };
    };
    const mood = (m, ms) => PM.setMood(o.querySelector('.mascot'), m, ms);
    const next = () => {
      if (!queue.length) return finish();
      state = 'ask'; cur = queue.shift();
      if (!cur.ex) cur.ex = PM.inst(cur.e) || PM.inst(opts.set[0]);
      const ex = cur.ex; const lb = o.querySelector('#lb');
      lb.innerHTML = `<div class="qtype">${PM.typeLabel[ex.type]}</div><div class="qrow fadeUp">${PM.mascot('think')}<div class="bubble">${ex.q}</div></div><div id="ex" class="slideIn"></div>`;
      lb.querySelector('.mascot').dataset.base = 'idle';
      const ft = o.querySelector('#ft'), main = o.querySelector('#lmain'), skip = o.querySelector('#skip');
      ft.className = 'lfoot'; ft.querySelector('.msg').innerHTML = ''; main.disabled = true; main.textContent = 'Провери'; main.className = 'btn'; skip.classList.remove('hidden');
      skip.onclick = () => { queue.push({ e: cur.e }); PM.sfx.tap(); next(); };
      main.onclick = () => (state === 'ask' ? check() : next());
      ctrl && ctrl.destroy && ctrl.destroy();
      ctrl = PM.renderEx(ex, lb.querySelector('#ex'), {
        onReady: (r) => { if (state === 'ask') main.disabled = !r; },
        onEnter: () => { if (!main.disabled) main.click(); },
        onMascot: (m, ms) => mood(m, ms),
        onMistake: () => loseHeart(),
        onComplete: () => { if (state === 'ask') check(); },
      });
      if (ex.type === 'match') skip.classList.add('hidden');
    };
    const loseHeart = () => { if (opts.mode !== 'lesson') { wrong++; return; } hearts--; wrong++; const h = o.querySelector('#hrt'); h.querySelector('span').textContent = Math.max(0, hearts); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); mood('sad', 1400); if (hearts <= 0) setTimeout(failed, 700); };
    const check = () => {
      if (state !== 'ask') return; state = 'fb';
      const r = ctrl.check(); const ft = o.querySelector('#ft'), main = o.querySelector('#lmain'); o.querySelector('#skip').classList.add('hidden');
      const ex = cur.ex;
      if (r.ok) {
        if (ex.type !== 'match' || r.perfect) { right++; S.ok++; } else S.bad++;
        PM.sfx.good(); mood(r.perfect === false ? 'happy' : 'cheer', 1600); ft.className = 'lfoot ok';
        const praise = ['Одлично!', 'Тачно!', 'Браво!', 'Сјајно!', 'Прецизно!', 'Мајсторски!'][Math.floor(Math.random() * 6)];
        ft.querySelector('.msg').innerHTML = `<b>${ex.type === 'match' ? (r.perfect ? 'Све повезано! 🎉' : 'Готово!') : praise}</b>${ex.explain && ex.type !== 'match' && opts.showExplain ? `<span>${ex.explain}</span>` : ''}`;
        main.className = 'btn'; doneN++; o.querySelector('#bar').style.width = doneN / total * 100 + '%';
        if (r.perfect === false) wrong += 0;
      } else {
        S.bad++; PM.sfx.bad(); PM.vibrate(120); mood('sad', 2200); ft.className = 'lfoot no';
        ft.querySelector('.msg').innerHTML = `<b>Није тачно</b><span>Тачан одговор: ${r.answer}${r.hint ? '<br>' + r.hint : ''}</span>${ex.explain ? `<span style="opacity:.85">${ex.explain}</span>` : ''}`;
        main.className = 'btn red'; if (!r.noHeart) loseHeart();
        if (opts.mode === 'lesson') queue.push({ e: cur.e }); else { doneN++; o.querySelector('#bar').style.width = doneN / total * 100 + '%'; }
      }
      PM.save(); main.disabled = false; main.textContent = 'Настави';
      if (hearts <= 0 && opts.mode === 'lesson') main.disabled = true;
    };
    const failed = () => {
      PM.sfx.lose(); ctrl && ctrl.destroy && ctrl.destroy();
      o.innerHTML = `<div class="lbody"><div class="result">${PM.mascot('sad')}<h1>Остао си без срца 💔</h1><p>Не брини – грешке су део учења. Прочитај теорију и покушај поново!</p></div></div>
      <div class="lfoot"><div class="in"><button class="btn white" id="th">Теорија</button><button class="btn" id="again">Покушај поново</button></div></div>`;
      o.querySelector('#again').onclick = () => { PM.closeOv(); opts.retry && opts.retry(); };
      o.querySelector('#th').onclick = () => { PM.closeOv(); opts.unit && PM.showTheory(opts.unit, () => opts.retry && opts.retry()); };
    };
    const finish = () => {
      ctrl && ctrl.destroy && ctrl.destroy();
      const acc = Math.round(right / Math.max(1, right + wrong) * 100); const secs = Math.round((Date.now() - t0) / 1000);
      let xp = opts.mode === 'lesson' ? 10 + (wrong === 0 ? 5 : 0) : Math.max(2, Math.round(right * 1.5));
      PM.addXp(xp); PM.touchStreak(); PM.sfx.win(); PM.confetti(120);
      if (opts.mode === 'lesson' && opts.unit) { const id = opts.unit.id; if ((S.done[id] || 0) <= opts.lesson) S.done[id] = opts.lesson + 1; }
      if (opts.mode === 'practice') { S.practiced++; const k = opts.key || 'mix'; if (acc > (S.best[k] || 0)) S.best[k] = acc; }
      PM.save();
      const msg = acc === 100 ? 'Савршено! Без иједне грешке!' : acc >= 70 ? 'Одлично урађено!' : 'Вежба чини мајстора – пробај опет!';
      o.innerHTML = `<div class="lbody"><div class="result">${PM.mascot(acc >= 70 ? 'cheer' : 'happy')}<h1>${opts.mode === 'lesson' ? 'Лекција завршена!' : 'Вежба завршена!'}</h1><p>${msg}</p>
      <div class="rstats"><div class="rbox x"><div class="t">Укупно XP</div><div class="v">⚡ ${xp}</div></div><div class="rbox a"><div class="t">Тачност</div><div class="v">🎯 ${acc}%</div></div><div class="rbox h"><div class="t">Време</div><div class="v">⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</div></div></div></div></div>
      <div class="lfoot"><div class="in"><button class="btn white" id="rp">Понови</button><button class="btn" id="go">Настави</button></div></div>`;
      o.querySelector('#go').onclick = () => { PM.closeOv(); PM.render && PM.render(); };
      o.querySelector('#rp').onclick = () => { PM.closeOv(); opts.retry && opts.retry(); };
      document.removeEventListener('keydown', keyH);
    };
    shell(); next();
  };

  PM.startLesson = (ui, li) => {
    const u = PM.units[ui]; const lv = li === 0 ? 1 : (li === u.lessons - 1 ? 3 : 2);
    const go = () => PM.runSet({ mode: 'lesson', unit: u, lesson: li, set: PM.makeSet(u.id, lv, 10), retry: () => PM.startLesson(ui, li), showExplain: lv < 3 });
    if (!S.theory[u.id]) PM.showTheory(u, go); else go();
  };
})(globalThis);
