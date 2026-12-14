/* Полиноми – мала алгебарска библиотека (више променљивих, цели/децимални коефицијенти) */
(function (G) {
  const PM = (G.PM = G.PM || {});
  const EPS = 1e-9;

  const mkKey = (o) => Object.keys(o).filter(v => o[v] > 0).sort().map(v => v + o[v]).join('');
  const parseKey = (k) => { const o = {}; (k.match(/[a-z]\d+/g) || []).forEach(t => o[t[0]] = +t.slice(1)); return o; };

  class P {
    constructor(m) { this.m = new Map(); if (m) for (const [k, c] of m) if (Math.abs(c) > EPS) this.m.set(k, c); }
    static c(n) { return new P(new Map([['', n]])); }
    static v(name, e = 1, c = 1) { return new P(new Map([[name + e, c]])); }
    static from(arr, v = 'x') { // arr: коефицијенти од највећег степена, нпр [1,0,-4]
      const m = new Map(); const n = arr.length - 1;
      arr.forEach((c, i) => { const e = n - i; const k = e === 0 ? '' : v + e; m.set(k, (m.get(k) || 0) + c); });
      return new P(m);
    }
    add(o) { const m = new Map(this.m); for (const [k, c] of o.m) m.set(k, (m.get(k) || 0) + c); return new P(m); }
    neg() { return this.scale(-1); }
    sub(o) { return this.add(o.neg()); }
    scale(s) { const m = new Map(); for (const [k, c] of this.m) m.set(k, c * s); return new P(m); }
    mul(o) {
      const m = new Map();
      for (const [k1, c1] of this.m) for (const [k2, c2] of o.m) {
        const a = parseKey(k1), b = parseKey(k2);
        for (const v in b) a[v] = (a[v] || 0) + b[v];
        const k = mkKey(a); m.set(k, (m.get(k) || 0) + c1 * c2);
      }
      return new P(m);
    }
    pow(n) { let r = P.c(1); for (let i = 0; i < n; i++) r = r.mul(this); return r; }
    equals(o) { return this.sub(o).m.size === 0; }
    isZero() { return this.m.size === 0; }
    degree(v) {
      let d = 0;
      for (const k of this.m.keys()) { const o = parseKey(k); const e = v ? (o[v] || 0) : Object.values(o).reduce((a, b) => a + b, 0); d = Math.max(d, e); }
      return d;
    }
    coef(e, v = 'x') { return this.m.get(e === 0 ? '' : v + e) || 0; }
    terms() { // сортирано: по укупном степену опадајуће, затим азбучно
      const arr = [...this.m].map(([k, c]) => ({ o: parseKey(k), c }));
      const deg = (o) => Object.values(o).reduce((a, b) => a + b, 0);
      arr.sort((p, q) => deg(q.o) - deg(p.o) || mkKey(p.o).localeCompare(mkKey(q.o)));
      return arr;
    }
    eval(vals) {
      let s = 0;
      for (const [k, c] of this.m) { const o = parseKey(k); let t = c; for (const v in o) t *= Math.pow(vals[v] === undefined ? 0 : vals[v], o[v]); s += t; }
      return s;
    }
    toString() {
      const t = this.terms(); if (!t.length) return '0';
      let out = '';
      t.forEach((x, i) => {
        const mono = Object.keys(x.o).sort().map(v => v + (x.o[v] > 1 ? '^' + x.o[v] : '')).join('');
        const a = Math.abs(x.c); const r = +a.toFixed(6);
        let body = mono ? (r === 1 ? mono : r + mono) : String(r);
        if (i === 0) out += (x.c < 0 ? '-' : '') + body; else out += (x.c < 0 ? ' - ' : ' + ') + body;
      });
      return out;
    }
  }

  /* ---------- Парсер израза ---------- */
  function tokenize(s) {
    s = s.replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/[·×∙]/g, '*').replace(/÷/g, ':').replace(/,/g, '.')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4');
    const t = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[0-9.]/.test(ch)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; t.push({ t: 'n', v: parseFloat(s.slice(i, j)) }); i = j; }
      else if (/[a-z]/i.test(ch)) { t.push({ t: 'v', v: ch.toLowerCase() }); i++; }
      else if ('+-*^()/'.includes(ch)) { t.push({ t: ch }); i++; }
      else throw new Error('Непознат знак: ' + ch);
    }
    return t;
  }
  function parse(str) {
    const tk = tokenize(str); let p = 0;
    const peek = () => tk[p]; const next = () => tk[p++];
    function expr() {
      let r = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) { const op = next().t; const b = term(); r = op === '+' ? r.add(b) : r.sub(b); }
      return r;
    }
    function term() {
      let r = unary();
      for (;;) {
        const k = peek(); if (!k) break;
        if (k.t === '*') { next(); r = r.mul(unary()); }
        else if (k.t === '/') { next(); const d = unary(); if (d.m.size !== 1 || !d.m.has('')) throw new Error('Дељење само бројем'); r = r.scale(1 / d.m.get('')); }
        else if (k.t === 'n' || k.t === 'v' || k.t === '(') r = r.mul(power());
        else break;
      }
      return r;
    }
    function unary() { const k = peek(); if (k && k.t === '-') { next(); return unary().neg(); } if (k && k.t === '+') { next(); return unary(); } return power(); }
    function power() {
      let b = atom();
      if (peek() && peek().t === '^') {
        next(); let neg = false; if (peek() && peek().t === '-') { next(); neg = true; }
        const e = atom(); if (neg || e.m.size !== 1 || !e.m.has('') || e.m.get('') < 0 || e.m.get('') % 1) throw new Error('Лош изложилац');
        b = b.pow(e.m.get(''));
      }
      return b;
    }
    function atom() {
      const k = next(); if (!k) throw new Error('Непотпун израз');
      if (k.t === 'n') return P.c(k.v);
      if (k.t === 'v') return P.v(k.v);
      if (k.t === '(') { const r = expr(); if (!next() || tk[p - 1].t !== ')') throw new Error('Заграда'); return r; }
      throw new Error('Неочекивано');
    }
    const r = expr(); if (p < tk.length) throw new Error('Вишак знакова'); return r;
  }
  const tryParse = (s) => { try { return parse(s); } catch (e) { return null; } };
  // да ли је израз на највишем нивоу збир/разлика (нерастављен)?
  function topLevelSum(s) {
    s = s.replace(/\s+/g, '').replace(/[−–—]/g, '-'); let d = 0;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if ((c === '+' || c === '-') && d === 0 && i > 0 && s[i - 1] !== '^' && s[i - 1] !== '*') return true; }
    return false;
  }

  /* ---------- Приказ (HTML) ---------- */
  function fmt(s) {
    s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    s = s.replace(/\^\(([^)]*)\)/g, '<sup>$1</sup>').replace(/\^(-?\w+)/g, '<sup>$1</sup>');
    s = s.replace(/ - /g, ' − ').replace(/(^|\()-/g, '$1−').replace(/\*/g, '·').replace(/:/g, ' : ');
    return s;
  }

  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nz = (a, b) => { let r; do r = R(a, b); while (r === 0); return r; };

  Object.assign(PM, { P, parse, tryParse, topLevelSum, fmt, R, pick, shuffle, nz });
})(globalThis);
