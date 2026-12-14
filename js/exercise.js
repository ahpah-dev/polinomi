/* Приказ и провера задатака */
(function (G) {
  const PM = G.PM; const { fmt, shuffle } = PM;
  const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  PM.typeLabel = { choice: 'Одабери тачан одговор', input: 'Упиши одговор', match: 'Повежи парове', build: 'Састави одговор' };

  const numVal = (s) => { const p = PM.tryParse(s); if (!p) return null; if (p.m.size === 0) return 0; if (p.m.size === 1 && p.m.has('')) return p.m.get(''); return null; };

  PM.renderEx = function (ex, host, ctl) {
    host.innerHTML = '';
    const R = PM['r_' + ex.type](ex, host, ctl);
    return R;
  };

  /* ----- избор ----- */
  PM.r_choice = (ex, host, ctl) => {
    const box = $('<div class="opts"></div>'); let sel = -1; let locked = false;
    const btns = ex.opts.map((o, i) => {
      const b = $(`<button class="opt"><span class="k">${i + 1}</span><span class="t">${o}</span></button>`);
      b.onclick = () => { if (locked) return; sel = i; btns.forEach((x, j) => x.classList.toggle('sel', j === i)); PM.sfx.tap(); ctl.onReady(true); };
      box.appendChild(b); return b;
    });
    host.appendChild(box);
    const key = (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) btns[n - 1].click(); };
    document.addEventListener('keydown', key);
    return {
      ready: () => sel >= 0,
      check() {
        locked = true; document.removeEventListener('keydown', key);
        const ok = sel === ex.ans;
        btns[sel].classList.remove('sel'); btns[sel].classList.add(ok ? 'right' : 'wrong');
        if (!ok) btns[ex.ans].classList.add('right');
        btns.forEach(b => b.disabled = true);
        return { ok, answer: ex.opts[ex.ans] };
      },
      destroy() { document.removeEventListener('keydown', key); },
    };
  };

  /* ----- унос ----- */
  const KEYS = {
    num: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', '⌫'],
    poly: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'x', 'y', '+', '−', '·', '^', '(', ')', 'a', 'b', '/', '.', '⌫', 'C'],
  };
  PM.r_input = (ex, host, ctl) => {
    const mode = ex.mode === 'num' ? 'num' : 'poly';
    const touch = matchMedia('(pointer:coarse)').matches;
    const box = $(`<div><div class="ansbox"><label>Одговор:</label><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ${touch ? 'inputmode="none"' : ''} placeholder="${mode === 'num' ? 'број' : 'нпр. x^2 + 3x - 1'}"></div><div class="preview"></div><div class="keypad"></div></div>`);
    const ab = box.querySelector('.ansbox'), inp = box.querySelector('input'), pv = box.querySelector('.preview'), kp = box.querySelector('.keypad');
    kp.style.gridTemplateColumns = `repeat(${mode === 'num' ? 6 : 6}, 1fr)`;
    KEYS[mode].forEach(k => {
      const b = $(`<button class="key ${/[xyab]/.test(k) ? 'var' : ''} ${'⌫C'.includes(k) ? 'fn' : ''}">${k === '^' ? 'xⁿ' : k}</button>`);
      b.onmousedown = (e) => e.preventDefault();
      b.onclick = () => {
        PM.sfx.tap();
        if (k === '⌫') { const s = inp.selectionStart, e = inp.selectionEnd; if (s !== e) inp.setRangeText('', s, e, 'end'); else if (s > 0) inp.setRangeText('', s - 1, s, 'end'); }
        else if (k === 'C') inp.value = '';
        else { const t = k === '−' ? '-' : k === '·' ? '*' : k; inp.setRangeText(t, inp.selectionStart, inp.selectionEnd, 'end'); }
        if (!touch) inp.focus();
        upd();
      };
      kp.appendChild(b);
    });
    const upd = () => { pv.innerHTML = inp.value.trim() ? fmt(inp.value) : ''; ctl.onReady(inp.value.trim().length > 0); };
    inp.addEventListener('input', upd);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ctl.onEnter && ctl.onEnter(); } });
    host.appendChild(box); if (!touch) setTimeout(() => inp.focus(), 60);
    return {
      ready: () => inp.value.trim().length > 0,
      check() {
        const v = inp.value; let ok = false;
        if (ex.mode === 'num') { const n = numVal(v), a = parseFloat(ex.ans); ok = n !== null && Math.abs(n - a) < 1e-6; }
        else {
          const u = PM.tryParse(v), a = PM.tryParse(ex.ans);
          ok = !!(u && a && u.equals(a));
          if (ok && ex.mode === 'factor' && PM.topLevelSum(v)) ok = false;
        }
        inp.readOnly = true; ab.classList.add(ok ? 'right' : 'wrong'); kp.classList.add('hide');
        const hint = !ok && ex.mode === 'factor' && PM.tryParse(v) && PM.tryParse(ex.ans) && PM.tryParse(v).equals(PM.tryParse(ex.ans)) ? 'Израз није растављен на чиниоце (производ).' : '';
        return { ok, answer: ex.mode === 'num' ? ex.ans : fmt(ex.ans), hint };
      },
      destroy() { },
    };
  };

  /* ----- склапање ----- */
  PM.r_build = (ex, host, ctl) => {
    const line = $('<div class="slotline"></div>'), bank = $('<div class="bank"></div>');
    const toks = ex.tokens.map((t, i) => ({ t, i, used: false }));
    const draw = () => {
      line.innerHTML = ''; bank.innerHTML = '';
      const chosen = toks.filter(x => x.used).sort((a, b) => a.o - b.o);
      chosen.forEach(x => { const c = $(`<button class="chip pop">${fmt(x.t)}</button>`); c.onclick = () => { if (locked) return; x.used = false; PM.sfx.tap(); draw(); }; line.appendChild(c); });
      toks.forEach(x => { const c = $(`<button class="chip ${x.used ? 'ghost' : ''}">${fmt(x.t)}</button>`); c.onclick = () => { if (locked || x.used) return; x.used = true; x.o = ++n; PM.sfx.tap(); draw(); }; bank.appendChild(c); });
      ctl.onReady(chosen.length > 0);
    };
    let n = 0, locked = false;
    host.appendChild(line); host.appendChild(bank); draw();
    return {
      ready: () => toks.some(x => x.used),
      check() {
        locked = true;
        const v = toks.filter(x => x.used).sort((a, b) => a.o - b.o).map(x => x.t).join(' ');
        const u = PM.tryParse(v), a = PM.tryParse(ex.ans);
        const ok = !!(u && a && u.equals(a));
        line.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
        return { ok, answer: fmt(ex.ans) };
      },
      destroy() { },
    };
  };

  /* ----- повезивање ----- */
  PM.r_match = (ex, host, ctl) => {
    const n = ex.pairs.length; const lo = shuffle([...Array(n).keys()]); let ro = shuffle([...Array(n).keys()]);
    if (n > 2 && ro.every((v, i) => v === lo[i])) ro = ro.reverse();
    const wrap = $('<div class="match"><svg></svg><div class="col l"></div><div class="col r"></div></div>');
    const svg = wrap.querySelector('svg'), cl = wrap.querySelector('.col.l'), cr = wrap.querySelector('.col.r');
    const mk = (side, idx, col) => { const e = $(`<div class="mi" data-side="${side}" data-i="${idx}"><span>${ex.pairs[idx][side === 'l' ? 0 : 1]}</span><i class="dot"></i></div>`); col.appendChild(e); return e; };
    const L = lo.map(i => mk('l', i, cl)), Rr = ro.map(i => mk('r', i, cr));
    const all = [...L, ...Rr];
    host.appendChild($('<div class="hint-line">Додирни (или повуци) један појам, па његов пар са друге стране.</div>'));
    host.appendChild(wrap);
    let sel = null, drag = null, temp = null, mistakes = 0, doneN = 0; const links = [];
    const ns = 'http://www.w3.org/2000/svg';
    const dotPos = (el) => { const r = el.querySelector('.dot').getBoundingClientRect(), w = wrap.getBoundingClientRect(); return [r.left + r.width / 2 - w.left, r.top + r.height / 2 - w.top]; };
    const mkLine = (a, b, color) => { const l = document.createElementNS(ns, 'line'); l.setAttribute('stroke', color); l.setAttribute('stroke-width', '6'); l.setAttribute('stroke-linecap', 'round'); setLine(l, a, b); svg.appendChild(l); return l; };
    const setLine = (l, p, q) => { l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', q[0]); l.setAttribute('y2', q[1]); };
    const redraw = () => links.forEach(k => setLine(k.line, dotPos(k.a), dotPos(k.b)));
    const onResize = () => redraw(); addEventListener('resize', onResize);
    const clearSel = () => { all.forEach(x => x.classList.remove('sel')); sel = null; };
    const attempt = (x, y) => {
      if (x.dataset.side === y.dataset.side) return;
      const a = x.dataset.side === 'l' ? x : y, b = x.dataset.side === 'l' ? y : x;
      clearSel();
      if (a.dataset.i === b.dataset.i) {
        a.classList.add('done'); b.classList.add('done'); doneN++; PM.sfx.pair();
        const line = mkLine(dotPos(a), dotPos(b), '#58cc02'); links.push({ a, b, line });
        ctl.onMascot && ctl.onMascot('happy', 900);
        if (doneN === n) setTimeout(() => ctl.onComplete && ctl.onComplete(), 450);
      } else {
        mistakes++; a.classList.add('bad'); b.classList.add('bad'); PM.sfx.bad(); PM.vibrate(60);
        const line = mkLine(dotPos(a), dotPos(b), '#ff4b4b'); setTimeout(() => { line.remove(); a.classList.remove('bad'); b.classList.remove('bad'); }, 550);
        ctl.onMistake && ctl.onMistake();
      }
    };
    const down = (e) => {
      const el = e.target.closest('.mi'); if (!el || el.classList.contains('done')) return;
      e.preventDefault();
      if (sel && sel.dataset.side !== el.dataset.side) { attempt(sel, el); return; }
      clearSel(); sel = el; el.classList.add('sel'); PM.sfx.tap();
      drag = { el, moved: false };
      temp = mkLine(dotPos(el), dotPos(el), '#1cb0f6');
    };
    const move = (e) => {
      if (!drag) return; const w = wrap.getBoundingClientRect();
      const p = [e.clientX - w.left, e.clientY - w.top]; const s = dotPos(drag.el);
      if (Math.hypot(p[0] - s[0], p[1] - s[1]) > 8) drag.moved = true; setLine(temp, s, p);
    };
    const up = (e) => {
      if (!drag) return; const t = document.elementFromPoint(e.clientX, e.clientY); const tg = t && t.closest && t.closest('.mi');
      const d = drag; drag = null; if (temp) { temp.remove(); temp = null; }
      if (d.moved) { if (tg && !tg.classList.contains('done') && tg.dataset.side !== d.el.dataset.side) attempt(d.el, tg); else clearSel(); }
    };
    wrap.addEventListener('pointerdown', down); document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
    return {
      ready: () => doneN === n,
      check() { return { ok: true, perfect: mistakes === 0, noHeart: true, answer: '' }; },
      destroy() { removeEventListener('resize', onResize); document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); },
    };
  };
})(globalThis);
