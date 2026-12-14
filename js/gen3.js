/* Задаци: јединице 7–8 (дељење, Хорнер/Безу) + валидација */
(function (G) {
  const PM = G.PM; const { P, R, pick, shuffle, nz, fmt, rp, choice, input, match, build, distract, pw } = PM;
  const L = (l, f) => ({ l, f });
  const X = P.v('x');
  const lin = (a, b) => X.scale(a).add(P.c(b));
  const sg = (b) => (b < 0 ? ' - ' : ' + ') + Math.abs(b);
  const U = (gen, n) => { const out = [], L1 = new Set(), R1 = new Set(); let t = 0; while (out.length < n && t++ < 200) { const [a, b] = gen(); if (!L1.has(a) && !R1.has(b)) { L1.add(a); R1.add(b); out.push([a, b]); } } return out; };
  // дељење полинома A са B (B вођеног коефицијента ±1 или целобројно) → {q, r}
  const divide = (A, B) => {
    let r = A, q = P.c(0); const db = B.degree(), lb = B.coef(db);
    while (!r.isZero() && r.degree() >= db) {
      const d = r.degree() - db, c = r.coef(r.degree()) / lb; const t = P.v('x', d, c); const tt = d === 0 ? P.c(c) : t;
      q = q.add(tt); r = r.sub(tt.mul(B));
    }
    return { q, r };
  };
  PM.divide = divide;

  /* ---------- 7. Дељење ---------- */
  PM.gen.deljenje = [
    L(1, () => choice('Како гласи веза између дељеника A, делиоца B, количника Q и остатка R?', 'A = B · Q + R', ['A = B + Q + R', 'A = Q : B + R', 'B = A · Q + R'], 'Исто као код бројева: 17 = 5·3 + 2.')),
    L(1, () => { const a = nz(1, 5), n = R(2, 4); const q = P.v('x', n, a), d = R(1, n - 1 || 1); return input(`Подели моном: ${pw(P.v('x', n + d, a * 2) + ' : ' + P.v('x', d, 2))}`, P.v('x', n, a).toString(), 'poly', 'Подели коефицијенте, а изложиоце одузми.'); }),
    L(1, () => { const q = lin(1, nz(-5, 5)), r = lin(nz(1, 2), nz(-4, 4)), A = q.mul(r); return input(`Подели (без остатка): ${pw('(' + A + ') : (' + q + ')')}`, r.toString(), 'poly', `Провери множењем: (${q})·(${r}) = ${A}.`); }),
    L(1, () => { const rows = U(() => { const q = lin(1, nz(-5, 5)), r = lin(1, nz(-5, 5)); return [`(${q.mul(r)}) : (${q})`, r.toString()]; }, 4); return match('Повежи дељење са количником (остатак је 0).', rows, 'Провери множењем делиоца и количника.'); }),
    L(1, () => { const a = R(2, 5), n = R(3, 6), m = R(1, 2); return input(`Колики је степен количника када полином степена ${n + 1} делимо полиномом степена ${m}?`, n + 1 - m, 'num', 'Степен количника = степен дељеника − степен делиоца.'); }),
    L(2, () => { const a = nz(-5, 5), Q = lin(nz(1, 2), nz(-4, 4)), B = lin(1, a), rem = nz(-6, 6), A = B.mul(Q).add(P.c(rem)); return input(`Подели ${pw('(' + A + ') : (' + B + ')')}. Колики је <b>количник</b>?`, Q.toString(), 'poly', `A = B·Q + R, остатак је ${rem}.`); }),
    L(2, () => { const a = nz(-5, 5), Q = lin(nz(1, 2), nz(-4, 4)), B = lin(1, a), rem = nz(-6, 6), A = B.mul(Q).add(P.c(rem)); return input(`Подели ${pw('(' + A + ') : (' + B + ')')}. Колики је <b>остатак</b>?`, rem, 'num', `Количник је ${Q}, остатак ${rem}.`); }),
    L(2, () => { const a = nz(-4, 4), Q = P.from([1, nz(-3, 3), nz(-3, 3)]), B = lin(1, a), A = B.mul(Q); return input(`Подели: ${pw('(' + A + ') : (' + B + ')')}`, Q.toString(), 'poly', ''); }),
    L(2, () => { const Q = PM.rp(1, 4, true), B = P.from([1, nz(-3, 3), nz(-3, 3)]), A = B.mul(Q); return input(`Подели: ${pw('(' + A + ') : (' + B + ')')}`, Q.toString(), 'poly', 'Дели водећи члан водећим чланом, помножи, одузми, понови.'); }),
    L(2, () => { const a = nz(-4, 4), Q = lin(1, nz(-4, 4)), B = lin(1, a), rem = nz(-5, 5), A = B.mul(Q).add(P.c(rem)); const tk = Q.toString().split(' '); return build(`Састави количник дељења ${pw('(' + A + ') : (' + B + ')')} (остатак је ${rem}).`, tk.concat(['x^2', String(rem)]), Q.toString(), `Количник је ${Q}.`); }),
    L(3, () => { const B = P.from([1, nz(-3, 3), nz(-3, 3)]), Q = P.from([nz(1, 2), nz(-3, 3), nz(-3, 3)]), rem = lin(nz(-3, 3), nz(-4, 4)), A = B.mul(Q).add(rem); const d = divide(A, B); return input(`Одреди остатак при дељењу ${pw('(' + A + ') : (' + B + ')')} (остатак је полином степена мањег од 1 – унеси га као израз).`, d.r.toString(), 'poly', ''); }),
    L(3, () => { const a = nz(-3, 3), B = lin(1, a), m = nz(-4, 4), A = P.from([1, m, nz(-3, 3), nz(-4, 4)]); const d = divide(A, B); return input(`Колики је количник при дељењу ${pw('(' + A + ') : (' + B + ')')}?`, d.q.toString(), 'poly', `Остатак је ${d.r}.`); }),
    L(3, () => { const a = nz(-3, 3), B = lin(1, a), A = P.from([1, nz(-3, 3), nz(-3, 3), nz(-4, 4)]); const d = divide(A, B); return input(`Колики је остатак при дељењу ${pw('(' + A + ') : (' + B + ')')}?`, d.r.eval({}), 'num', 'Остатак је константа јер је делилац степена 1.'); }),
    L(3, () => { const k = nz(-4, 4), a = nz(1, 3), Q = lin(1, nz(-3, 3)), B = lin(1, a), A = B.mul(Q); return input(`Одреди тако да ${pw('x' + sg(a))} дели ${pw(A.toString())}: који је количник?`, Q.toString(), 'poly', ''); }),
  ];
  PM.gen.deljenje.pop();

  /* ---------- 8. Хорнерова шема, Безуова теорема, нуле ---------- */
  const cubic = () => { const r = [nz(-4, 4), nz(-4, 4), nz(-4, 4)]; const p = lin(1, -r[0]).mul(lin(1, -r[1])).mul(lin(1, -r[2])); return { r, p }; };
  PM.gen.horner = [
    L(1, () => choice('Безуова теорема: остатак при дељењу полинома p(x) са (x − a) једнак је:', 'p(a)', ['p(−a)', 'a', 'p(0)'], 'Остатак при дељењу са x − a је вредност полинома у a.')),
    L(1, () => choice('Број a је <b>нула</b> полинома p(x) ако је:', 'p(a) = 0', ['p(0) = a', 'p(a) = 1', 'p(x) = a'], 'Нула полинома је број за који је вредност полинома 0.')),
    L(1, () => { const p = rp(2, 4, true), a = nz(-3, 3); return input(`Колики је остатак при дељењу ${pw(p.toString())} са ${pw('x' + sg(-a))}?`, p.eval({ x: a }), 'num', `Безу: остатак је p(${a}) = ${p.eval({ x: a })}.`); }),
    L(1, () => { const a = nz(-4, 4), c = nz(-5, 5); const p = lin(1, -a).mul(lin(1, c)); const z = p.eval({ x: a }); return choice(`Да ли је ${pw('x = ' + a)} нула полинома ${pw(p.toString())}?`, 'Да', ['Не'], `p(${a}) = 0.`, true); }),
    L(1, () => { const rows = U(() => { const a = nz(-5, 5), b = nz(-5, 5); return [lin(1, -a).mul(lin(1, -b)).toString(), `x = ${a}`]; }, 4); return match('Повежи полином са једном од његових нула.', rows, 'Нула је корен једног од чинилаца (x − a).'); }),
    L(2, () => { const { r, p } = cubic(); const wrong = []; let t = 0; while (wrong.length < 3 && t++ < 50) { const v = nz(-6, 6); if (p.eval({ x: v }) !== 0 && !wrong.includes(v)) wrong.push(v); } return choice(`Која од понуђених вредности је нула полинома ${pw(p.toString())}?`, String(r[0]), wrong.map(String), `Провери: p(${r[0]}) = 0.`, true); }),
    L(2, () => { const a = nz(-3, 3), q = P.from([1, nz(-3, 3), nz(-3, 3)]), p = lin(1, -a).mul(q); return input(`Хорнеровом шемом подели ${pw('(' + p + ') : (x' + sg(-a) + ')')}. Колики је количник?`, q.toString(), 'poly', 'Хорнер: спусти водећи коефицијент, па множи са a и сабирај.'); }),
    L(2, () => { const { r, p } = cubic(); return input(`Једна нула полинома ${pw(p.toString())} је ${r[0]}. Колики је збир <b>свих</b> нула?`, r[0] + r[1] + r[2], 'num', `Нуле су ${r.join(', ')}.`); }),
    L(2, () => { const a = nz(-3, 3), c = nz(-4, 4), m = nz(-4, 4), d = -(a * a * a + m * a * a + c * a); const s = `x^3 + m*x^2${c < 0 ? ' - ' : ' + '}${Math.abs(c)}x${d < 0 ? ' - ' : ' + '}${Math.abs(d)}`; return input(`Одреди m тако да је полином ${pw(s)} дељив са ${pw('x' + sg(-a))}.`, m, 'num', `Мора бити p(${a}) = 0.`); }),
    L(3, () => { const { r, p } = cubic(); return input(`Растави на чиниоце: ${pw(p.toString())}`, r.map(v => `(x${sg(-v)})`).join(''), 'factor', `Пробај делиоце слободног члана ${p.coef(0)} и користи Хорнер.`); }),
    L(3, () => { const { r, p } = cubic(); return input(`Колики је производ свих нула полинома ${pw(p.toString())}?`, r[0] * r[1] * r[2], 'num', 'Може и: производ нула = −слободан члан.'); }),
    L(3, () => { const a = nz(-3, 3), b = nz(-3, 3); const p = lin(1, -a).mul(lin(1, -b)).mul(P.c(1)); const k = nz(-3, 3); const p2 = p.mul(lin(1, k)); return input(`Остатак при дељењу ${pw(p2.toString())} са ${pw('x' + sg(-a))} је…`, 0, 'num', `x = ${a} је нула, па је остатак 0.`); }),
    L(3, () => { const a = nz(-3, 3); const p = rp(3, 3, true); const d = PM.divide(p, lin(1, -a)); return input(`Подели ${pw('(' + p + ') : (x' + sg(-a) + ')')}. Колики је количник?`, d.q.toString(), 'poly', `Остатак је ${d.r} (= p(${a})).`); }),
  ];

  // додатни задаци склапања (build) за формуле
  PM.gen.formule.push(L(2, () => {
    const b = R(1, 7), s = pick([1, -1]); const p = lin(1, s * b).pow(2);
    const tokens = p.toString().split(' ');
    const extra = [String(b), `${b * 2}x`, `${b * b + 1}`].filter(t => !tokens.includes(t));
    return PM.build(`Састави развијени облик израза ${pw('(x' + sg(s * b) + ')^2')}.`, tokens.concat(extra.slice(0, 2)), p.toString(), 'Квадрат бинома.');
  }));
  PM.gen.cinioci.push(L(2, () => {
    const p = R(1, 6), q = R(1, 6); const t = lin(1, -p).mul(lin(1, q));
    const toks = ['(x', `- ${p})`, `(x`, `+ ${q})`, `+ ${p})`, `- ${q})`];
    return PM.build(`Састави растављени облик израза ${pw(t.toString())}.`, ['(x', `- ${p})`, '(x', `+ ${q})`, `+ ${p})`, `- ${q})`].map(x => x), `(x - ${p})(x + ${q})`, '');
  }));

  /* ---------- Валидација генерисаних задатака ---------- */
  PM.valid = (x) => {
    if (!x) return false;
    if (x.type === 'match') { const l = x.pairs.map(p => p[0]), r = x.pairs.map(p => p[1]); return new Set(l).size === l.length && new Set(r).size === r.length && l.length >= 3; }
    if (x.type === 'choice') return new Set(x.opts).size === x.opts.length;
    if (x.type === 'input') return x.mode === 'num' ? !isNaN(+x.ans) : !!PM.tryParse(x.ans);
    return true;
  };
  PM.make = (unit, level) => {
    const pool = PM.gen[unit].filter(e => e.l <= level + 0 && e.l >= Math.max(1, level - 1));
    for (let i = 0; i < 40; i++) { try { const x = pick(pool).f(); if (PM.valid(x)) return x; } catch (e) { } }
    return pick(PM.gen[unit]).f();
  };
})(globalThis);
