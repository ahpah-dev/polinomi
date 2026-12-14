/* Задаци: јединице 1–3 (основе, сабирање, множење) */
(function (G) {
  const PM = G.PM; const { P, R, pick, shuffle, nz, fmt, rp, choice, input, match, build, distract, pw } = PM;
  const L = (l, f) => ({ l, f });
  const ordn = { 0: 'слободног члана', 1: 'уз x', 2: 'уз x²', 3: 'уз x³', 4: 'уз x⁴' };

  /* ---------- 1. Шта је полином ---------- */
  PM.gen.osnove = [
    L(1, () => {
      const items = [['3x^2 - 5x + 1', true], ['x^3 + 7', true], ['4', true], ['-2x', true],
        ['x^(-2) + 1', false], ['2/x + 3', false], ['√x + 1', false], ['x^(1/2)', false], ['3^x + 2', false], ['1/x^2', false]];
      const t = pick(items.filter(i => i[1])), f = shuffle(items.filter(i => !i[1])).slice(0, 3);
      return choice('Који од израза <b>јесте</b> полином?', t[0], f.map(x => x[0]), 'Полином има само целе, ненегативне изложиоце променљиве и нема променљиву у имениоцу или под кореном.');
    }),
    L(1, () => {
      const p = rp(R(2, 4), 6, true), d = p.degree();
      return choice(`Који је степен полинома ${pw(p.toString())}?`, String(d), [d + 1, d - 1, d + 2].map(String), 'Степен је највећи изложилац променљиве уз коефицијент различит од нуле.', true);
    }),
    L(1, () => {
      const p = rp(R(2, 4), 7, true), e = R(0, p.degree());
      return input(`Колики је коефицијент ${ordn[e]} у полиному ${pw(p.toString())}?`, p.coef(e), 'num', 'Погледај члан са тим изложиоцем и узми његов број (са знаком).');
    }),
    L(1, () => {
      const p = rp(3, 7, true);
      return input(`Који је <b>водећи коефицијент</b> полинома ${pw(p.toString())}?`, p.coef(3), 'num', 'Водећи коефицијент стоји уз члан највишег степена.');
    }),
    L(1, () => {
      const p = rp(2, 5, true), a = R(-3, 3);
      return input(`Израчунај вредност полинома ${pw('p(x) = ' + p.toString())} за ${pw('x = ' + a)}.`, p.eval({ x: a }), 'num', `Замени x са ${a}: p(${a}) = ${p.eval({ x: a })}.`);
    }),
    L(1, () => {
      const rows = shuffle([['3x^2 + x', '2'], ['x^3 - 4', '3'], ['5x - 7', '1'], ['x^4 + x^2', '4'], ['9', '0'], ['2x^5 - x', '5']]).slice(0, 4);
      return match('Повежи полином са његовим <b>степеном</b>.', rows.map(r => [r[0], r[1]]), 'Степен је највећи изложилац.');
    }),
    L(2, () => {
      const a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5);
      const rows = [[`${a}x^2`, `коеф. ${a}`], [`${b}x`, `коеф. ${b}`], [String(c), `слободан члан`]].filter((x, i, arr) => new Set(arr.map(y => y[1])).size === arr.length);
      const p = P.from([a, b, c]);
      return match(`Полином је ${pw(p.toString())}. Повежи члан са називом.`, [[`${a}x^2`, 'члан са x²'], [`${b}x`, 'члан са x'], [String(c), 'слободан члан']].map(([x, y]) => [x.replace(/^1x/, 'x'), y]), 'Коефицијент је број уз променљиву, слободан члан нема променљиву.');
    }),
    L(2, () => {
      const a = R(1, 4), b = R(1, 4), c = R(1, 4), d = R(1, 4);
      const e = `${a}x^2 + ${b}x - ${c}x^2 + ${d}x`;
      const p = P.from([a - c, b + d, 0]);
      return input(`Упрости (сабери сличне чланове): ${pw(e)}`, p.toString(), 'poly', 'Слични чланови имају исту променљиву са истим изложиоцем – сабирају се само коефицијенти.');
    }),
    L(2, () => {
      const p = rp(2, 4, true), q = P.from([p.coef(2), nz(-4, 4), nz(-4, 4)]);
      const m = q.coef(1) - p.coef(1) === 0 ? 1 : 0;
      return choice(`Да ли су полиноми ${pw(p.toString())} и ${pw(q.toString())} једнаки?`, p.equals(q) ? 'Да' : 'Не', [p.equals(q) ? 'Не' : 'Да'], 'Два полинома су једнака када су им коефицијенти уз исте степене једнаки.', true);
    }),
    L(3, () => {
      const a = nz(1, 4), b = nz(-4, 4), c = nz(-4, 4);
      const q = P.from([a, b, c]);
      return input(`Одреди m ако су полиноми једнаки: ${pw(`${a}x^2 + ${b}x + ${c}`)} и ${pw(`${a}x^2 + (m + 1)x + ${c}`)}.`, b - 1, 'num', `Изједначи коефицијенте уз x: m + 1 = ${b}, па је m = ${b - 1}.`);
    }),
    L(3, () => {
      const a = nz(-3, 3), b = nz(-3, 3), c = nz(-3, 3);
      return input(`Дато је ${pw('p(x) = ' + P.from([a, b, c]).toString())}. Колико је <b>p(1)</b>?`, a + b + c, 'num', 'p(1) је збир свих коефицијената.');
    }),
  ];

  /* ---------- 2. Сабирање и одузимање ---------- */
  PM.gen.zbir = [
    L(1, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true);
      return input(`Израчунај: ${pw('(' + p + ') + (' + q + ')')}`, p.add(q).toString(), 'poly', 'Сабери коефицијенте уз исте степене.');
    }),
    L(1, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true), r = p.add(q);
      return choice(`Колико је ${pw('(' + p + ') + (' + q + ')')}?`, r.toString(), distract(r), 'Сабирај само сличне чланове.');
    }),
    L(1, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true);
      return input(`Израчунај: ${pw('(' + p + ') - (' + q + ')')}`, p.sub(q).toString(), 'poly', 'Минус испред заграде мења знак сваком члану у загради.');
    }),
    L(1, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true), r = p.sub(q);
      return choice(`Колико је ${pw('(' + p + ') - (' + q + ')')}?`, r.toString(), distract(r), 'Одузимање = сабирање супротног полинома.');
    }),
    L(2, () => {
      const rows = [], base = [];
      for (let i = 0; i < 4; i++) { const p = rp(2, 4, true), q = rp(1, 4, true); rows.push([`(${p}) + (${q})`, p.add(q).toString()]); }
      return match('Повежи збир са његовим резултатом.', rows, 'Рачунај члан по члан.');
    }),
    L(2, () => {
      const rows = [];
      for (let i = 0; i < 4; i++) { const p = rp(2, 4, true), q = rp(2, 4, true); rows.push([`(${p}) - (${q})`, p.sub(q).toString()]); }
      return match('Повежи разлику са њеним резултатом.', rows, 'Промени знаке члановима другог полинома.');
    }),
    L(2, () => {
      const p = rp(3, 4, true), q = rp(3, 4, true), r = rp(2, 4, true);
      return input(`Израчунај: ${pw('(' + p + ') + (' + q + ') - (' + r + ')')}`, p.add(q).sub(r).toString(), 'poly', 'Прво уклони заграде (пази на знак), па сабери сличне чланове.');
    }),
    L(2, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true), s = p.add(q);
      return input(`Ако је ${pw('A = ' + p)} и ${pw('B = ' + q)}, одреди ${pw('A + B')}.`, s.toString(), 'poly', '');
    }),
    L(3, () => {
      const a = rp(2, 4, true), b = rp(2, 4, true), r = a.sub(b);
      return input(`Који полином треба додати полиному ${pw(b.toString())} да се добије ${pw(a.toString())}?`, r.toString(), 'poly', `Тражени је разлика: (${a}) − (${b}).`);
    }),
    L(3, () => {
      const p = rp(3, 4, true), q = rp(3, 4, true);
      return input(`Колики је степен полинома ${pw('(' + p + ') - (' + q + ')')}?`, p.sub(q).degree(), 'num', 'Прво одузми, па погледај највиши преостали степен (водећи чланови се могу поништити).');
    }),
    L(3, () => {
      const p = rp(2, 5, true), q = rp(2, 5, true), x = R(-2, 2);
      return input(`Дато је ${pw('A(x) = ' + p)} и ${pw('B(x) = ' + q)}. Колико је ${pw('(A + B)(' + x + ')')}?`, p.add(q).eval({ x }), 'num', 'Могуће је и A(' + x + ') + B(' + x + ').');
    }),
  ];

  /* ---------- 3. Множење ---------- */
  const mono = () => { const c = nz(-4, 4), e = R(1, 2); return P.v('x', e, c); };
  PM.gen.mnozenje = [
    L(1, () => {
      const a = mono(), b = mono(), r = a.mul(b);
      return input(`Помножи: ${pw('(' + a + ')·(' + b + ')')}`, r.toString(), 'poly', 'Множи коефицијенте, а изложиоце исте променљиве сабери: xᵐ·xⁿ = xᵐ⁺ⁿ.');
    }),
    L(1, () => {
      const pool = [['x^2 * x^3', 'x^5'], ['(x^2)^3', 'x^6'], ['x^3 * x^4', 'x^7'], ['(x^4)^2', 'x^8'], ['x * x', 'x^2'], ['x^2 * x', 'x^3'], ['(x^2)^2', 'x^4'], ['x^4 * x^5', 'x^9']];
      return match('Повежи производ (или степен) са резултатом.', shuffle(pool).slice(0, 4), 'xᵐ·xⁿ = xᵐ⁺ⁿ, (xᵐ)ⁿ = xᵐⁿ.');
    }),
    L(1, () => {
      const m = nz(-4, 4), p = rp(2, 4, true), r = p.scale(m);
      return input(`Помножи: ${pw(m + '(' + p + ')')}`, r.toString(), 'poly', 'Помножи сваки члан у загради бројем испред.');
    }),
    L(1, () => {
      const a = mono(), p = rp(2, 4, true), r = a.mul(p);
      return choice(`Колико је ${pw('(' + a + ')(' + p + ')')}?`, r.toString(), distract(r), 'Распоређивање: помножи моном са сваким чланом полинома.');
    }),
    L(2, () => {
      const a = PM.binom(5), b = PM.binom(5), r = a.mul(b);
      return input(`Помножи и среди: ${pw('(' + a + ')(' + b + ')')}`, r.toString(), 'poly', 'Сваки члан првог са сваким чланом другог, па сабери сличне.');
    }),
    L(2, () => {
      const a = PM.binom(5), b = PM.binom(5), r = a.mul(b);
      return choice(`Колико је ${pw('(' + a + ')(' + b + ')')}?`, r.toString(), distract(r), '');
    }),
    L(2, () => {
      const rows = [];
      for (let i = 0; i < 4; i++) { const a = PM.binom(4), b = PM.binom(4); rows.push([`(${a})(${b})`, a.mul(b).toString()]); }
      return match('Повежи производ са његовим развијеним обликом.', rows, 'Користи распоређивање.');
    }),
    L(2, () => {
      const a = PM.binom(4), t = rp(2, 3, true), r = a.mul(t);
      return input(`Помножи: ${pw('(' + a + ')(' + t + ')')}`, r.toString(), 'poly', '');
    }),
    L(3, () => {
      const a = rp(2, 3, true), b = PM.binom(3), r = a.mul(b);
      return input(`Колики је степен производа ${pw('(' + a + ')(' + b + ')')}?`, r.degree(), 'num', 'Степен производа једнак је збиру степена.');
    }),
    L(3, () => {
      const a = PM.binom(3), b = PM.binom(3), c = PM.binom(3), r = a.mul(b).mul(c);
      return input(`Помножи: ${pw('(' + a + ')(' + b + ')(' + c + ')')}`, r.toString(), 'poly', 'Помножи прва два, па резултат са трећим.');
    }),
    L(3, () => {
      const a = rp(2, 3, true), b = rp(2, 3, true), r = a.mul(b);
      return input(`Колики је водећи коефицијент производа ${pw('(' + a + ')(' + b + ')')}?`, r.coef(r.degree()), 'num', 'Водећи коефицијент производа = производ водећих коефицијената.');
    }),
  ];
})(globalThis);
