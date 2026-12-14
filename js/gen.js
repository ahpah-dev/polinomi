/* Заједнички помоћници за генерисање задатака */
(function (G) {
  const PM = G.PM; const { P, R, pick, shuffle, nz, fmt } = PM;
  PM.gen = {};

  // насумичан полином по x, степена deg, коефицијената из [-r,r]
  PM.rp = (deg, r = 5, full = false) => {
    const a = [];
    for (let i = 0; i <= deg; i++) a.push(i === 0 ? nz(-r, r) : (full ? nz(-r, r) : (Math.random() < 0.25 ? 0 : R(-r, r))));
    return P.from(a);
  };
  PM.binom = (r = 4, v = 'x') => P.v(v).scale(nz(1, 2) * pick([1, 1, -1])).add(P.c(nz(-r, r)));
  const S = (p) => p.toString();

  // слични нетачни одговори (као стрингови)
  PM.distract = (p, n = 3) => {
    const set = new Set([S(p)]); const out = [];
    const terms = p.terms(); let tries = 0;
    while (out.length < n && tries++ < 80) {
      let q = new P(p.m);
      const t = pick(terms.length ? terms : [{ o: {}, c: 1 }]); const k = Object.keys(t.o).sort().map(v => v + t.o[v]).join('');
      const kind = R(0, 3);
      if (kind === 0) q = q.add(new P(new Map([[k, pick([-2, -1, 1, 2])]])));
      else if (kind === 1) q = q.add(new P(new Map([[k, -2 * t.c]])));          // погрешан знак члана
      else if (kind === 2) q = q.sub(new P(new Map([[k, t.c]])));              // изостављен члан
      else q = q.add(P.c(pick([-3, -2, 2, 3])));
      const s = S(q); if (!set.has(s) && !q.isZero()) { set.add(s); out.push(s); }
    }
    while (out.length < n) out.push(S(p.add(P.c(out.length + 7))));
    return out;
  };

  // питање са избором: ans и wrong су стрингови израза (аутоматски fmt)
  PM.choice = (q, ans, wrong, explain, raw = false) => {
    const opts = shuffle([ans, ...wrong]);
    const f = raw ? (x) => x : fmt;
    return { type: 'choice', q, opts: opts.map(f), ans: opts.indexOf(ans), explain };
  };
  PM.input = (q, ans, mode, explain, extra) => Object.assign({ type: 'input', q, ans: String(ans), mode, explain }, extra || {});
  PM.match = (q, pairs, explain) => ({ type: 'match', q, pairs: pairs.map(([a, b]) => [fmt(a), fmt(b)]), explain });
  PM.build = (q, tokens, ans, explain) => ({ type: 'build', q, tokens: shuffle(tokens), ans, explain });
  PM.rawPair = (q, pairs, explain) => ({ type: 'match', q, pairs, explain });
  PM.pw = (s) => '<span class="m">' + fmt(s) + '</span>';   // инлајн математика
  PM.sup = { 2: '²', 3: '³', 4: '⁴' };
})(globalThis);
