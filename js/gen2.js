/* Задаци: јединице 4–6 (формуле, кубови, растављање) */
(function (G) {
  const PM = G.PM; const { P, R, pick, shuffle, nz, fmt, rp, choice, input, match, build, distract, pw } = PM;
  const L = (l, f) => ({ l, f });
  const X = P.v('x');
  const lin = (a, b) => X.scale(a).add(P.c(b));
  const sg = (b) => (b < 0 ? ' - ' : ' + ') + Math.abs(b);
  const co = (a) => (a === 1 ? '' : a === -1 ? '-' : a);
  // n јединствених парова (леви и десни различити)
  const U = (gen, n) => { const out = [], L1 = new Set(), R1 = new Set(); let t = 0; while (out.length < n && t++ < 200) { const [a, b] = gen(); if (!L1.has(a) && !R1.has(b)) { L1.add(a); R1.add(b); out.push([a, b]); } } return out; };

  /* ---------- 4. Квадрат бинома, разлика квадрата ---------- */
  PM.gen.formule = [
    L(1, () => choice('Чему је једнак <b>квадрат бинома</b> (a + b)²?', 'a^2 + 2ab + b^2', ['a^2 + b^2', 'a^2 + ab + b^2', 'a^2 - 2ab + b^2'], 'Средњи члан је двоструки производ: 2ab. Не заборави га!')),
    L(1, () => choice('Чему је једнака <b>разлика квадрата</b> a² − b²?', '(a - b)(a + b)', ['(a - b)^2', '(a + b)^2', '(a - b)(a - b)'], 'a² − b² = (a − b)(a + b).')),
    L(1, () => choice('Чему је једнак (a − b)²?', 'a^2 - 2ab + b^2', ['a^2 - b^2', 'a^2 + 2ab + b^2', 'a^2 - 2ab - b^2'], 'Квадрат разлике: прва на квадрат, минус двоструки производ, плус друга на квадрат.')),
    L(1, () => { const b = nz(1, 7), s = pick([1, -1]); const p = lin(1, s * b); return input(`Развиј: ${pw('(x' + sg(s * b) + ')^2')}`, p.pow(2).toString(), 'poly', `x² ${s > 0 ? '+' : '−'} ${2 * b}x + ${b * b}`); }),
    L(1, () => { const b = R(1, 9); return input(`Развиј: ${pw('(x - ' + b + ')(x + ' + b + ')')}`, `x^2 - ${b * b}`, 'poly', '(a − b)(a + b) = a² − b²'); }),
    L(1, () => { const rows = U(() => { const b = R(1, 8), s = pick([1, -1]); return [`(x${sg(s * b)})^2`, lin(1, s * b).pow(2).toString()]; }, 4); return match('Повежи квадрат бинома са развијеним обликом.', rows, 'Користи (a ± b)² = a² ± 2ab + b².'); }),
    L(2, () => { const a = R(2, 4), b = nz(-5, 5); const p = lin(a, b); return input(`Развиј: ${pw('(' + p + ')^2')}`, p.pow(2).toString(), 'poly', `(${a}x)² ${b > 0 ? '+' : '−'} 2·${a}x·${Math.abs(b)} + ${b * b}`); }),
    L(2, () => { const a = R(2, 5), b = R(1, 6); const p = lin(a, -b).mul(lin(a, b)); return input(`Развиј: ${pw('(' + lin(a, -b) + ')(' + lin(a, b) + ')')}`, p.toString(), 'poly', `(${a}x)² − ${b}² = ${p}`); }),
    L(2, () => { const rows = U(() => { const a = R(1, 4), b = R(1, 6); return [`(${lin(a, -b)})(${lin(a, b)})`, lin(a, -b).mul(lin(a, b)).toString()]; }, 4); return match('Повежи производ са резултатом (разлика квадрата).', rows, ''); }),
    L(2, () => { const b = R(2, 9); return input(`Допуни да буде потпун квадрат: ${pw('x^2 + ' + 2 * b + 'x + ?')}. Шта је уместо ?`, b * b, 'num', `Половина од ${2 * b} је ${b}, па је тражени број ${b}² = ${b * b}.`); }),
    L(2, () => { const b = R(2, 9), s = pick([1, -1]); const p = lin(1, s * b).pow(2); return input(`Растави на чиниоце: ${pw(p.toString())}`, `(x${sg(s * b)})^2`, 'factor', 'Препознај потпун квадрат: a² ± 2ab + b² = (a ± b)².'); }),
    L(2, () => { const a = R(2, 9); return input(`Растави на чиниоце: ${pw('x^2 - ' + a * a)}`, `(x - ${a})(x + ${a})`, 'factor', `x² − ${a}² = (x − ${a})(x + ${a})`); }),
    L(3, () => { const a = R(1, 3), b = R(1, 3); const c = X.scale(a).add(P.v('y').scale(b)); return input(`Развиј: ${pw('(' + c + ')^2')}`, c.pow(2).toString(), 'poly', 'Променљиве могу бити две – формула важи исто.'); }),
    L(3, () => { const n = pick([101, 99, 102, 98, 103, 49, 51, 21, 19]); const r = n * n; const alt = n > 60 ? 100 : (n > 40 ? 50 : 20); return input(`Помоћу формуле израчунај: ${n}² (Савет: (${alt} ${n > alt ? '+' : '−'} ${Math.abs(n - alt)})²)`, r, 'num', ''); }),
    L(3, () => { const k = R(2, 8); return input(`Без калкулатора: ${(50 - k)}·${(50 + k)} = ?`, 2500 - k * k, 'num', `(50 − ${k})(50 + ${k}) = 50² − ${k}² = ${2500 - k * k}`); }),
    L(3, () => { const b = R(1, 6), c = R(1, 6); const p = lin(1, b).pow(2).sub(lin(1, -c).pow(2)); return input(`Упрости: ${pw('(x + ' + b + ')^2 - (x - ' + c + ')^2')}`, p.toString(), 'poly', 'Развиј оба квадрата, па одузми.'); }),
  ];

  /* ---------- 5. Кубови ---------- */
  PM.gen.kubovi = [
    L(1, () => choice('Чему је једнак (a + b)³?', 'a^3 + 3a^2b + 3ab^2 + b^3', ['a^3 + b^3', 'a^3 + 2a^2b + 2ab^2 + b^3', 'a^3 + 3ab + b^3'], 'Коефицијенти су 1, 3, 3, 1.')),
    L(1, () => choice('Чему је једнак збир кубова a³ + b³?', '(a + b)(a^2 - ab + b^2)', ['(a + b)(a^2 + ab + b^2)', '(a + b)^3', '(a - b)(a^2 + ab + b^2)'], 'Збир кубова: (a + b)(a² − ab + b²).')),
    L(1, () => choice('Чему је једнака разлика кубова a³ − b³?', '(a - b)(a^2 + ab + b^2)', ['(a - b)(a^2 - ab + b^2)', '(a - b)^3', '(a + b)(a^2 - ab + b^2)'], 'Разлика кубова: (a − b)(a² + ab + b²).')),
    L(1, () => { const b = R(1, 4), s = pick([1, -1]); const p = lin(1, s * b).pow(3); return input(`Развиј: ${pw('(x' + sg(s * b) + ')^3')}`, p.toString(), 'poly', 'x³ ± 3·x²·b + 3·x·b² ± b³'); }),
    L(1, () => { const rows = U(() => { const b = R(1, 3), s = pick([1, -1]); return [`(x${sg(s * b)})^3`, lin(1, s * b).pow(3).toString()]; }, 3); return match('Повежи куб бинома са развијеним обликом.', rows, ''); }),
    L(1, () => { const rows = [['(a + b)^3', 'a^3 + 3a^2b + 3ab^2 + b^3'], ['(a - b)^3', 'a^3 - 3a^2b + 3ab^2 - b^3'], ['a^3 + b^3', '(a + b)(a^2 - ab + b^2)'], ['a^3 - b^3', '(a - b)(a^2 + ab + b^2)']]; return match('Повежи формулу са њеним развијеним (или растављеним) обликом.', rows, ''); }),
    L(2, () => { const b = R(1, 5); const p = P.v('x', 3).add(P.c(b * b * b)); return input(`Растави на чиниоце: ${pw(p.toString())}`, `(x + ${b})(x^2 - ${b}x + ${b * b})`, 'factor', `x³ + ${b}³ = (x + ${b})(x² − ${b}x + ${b * b})`); }),
    L(2, () => { const b = R(1, 5); const p = P.v('x', 3).sub(P.c(b * b * b)); return input(`Растави на чиниоце: ${pw(p.toString())}`, `(x - ${b})(x^2 + ${b}x + ${b * b})`, 'factor', `x³ − ${b}³ = (x − ${b})(x² + ${b}x + ${b * b})`); }),
    L(2, () => { const b = R(1, 4); const q = P.from([1, -b, b * b]); const p = lin(1, b).mul(q); return input(`Развиј: ${pw('(x + ' + b + ')(' + q + ')')}`, p.toString(), 'poly', 'То је формула за збир кубова.'); }),
    L(2, () => { const b = R(1, 4); const q = P.from([1, b, b * b]); const p = lin(1, -b).mul(q); return input(`Развиј: ${pw('(x - ' + b + ')(' + q + ')')}`, p.toString(), 'poly', 'То је формула за разлику кубова.'); }),
    L(2, () => { const a = R(2, 3), b = R(1, 3); const p = lin(a, b).pow(3); return input(`Развиј: ${pw('(' + lin(a, b) + ')^3')}`, p.toString(), 'poly', ''); }),
    L(3, () => { const a = R(2, 3), b = R(1, 3); const p = P.v('x', 3).scale(a * a * a).add(P.c(b * b * b)); return input(`Растави на чиниоце: ${pw(p.toString())}`, `(${a}x + ${b})(${a * a}x^2 - ${a * b}x + ${b * b})`, 'factor', `(${a}x)³ + ${b}³`); }),
    L(3, () => { const b = R(1, 4); const p = lin(1, b).pow(3).sub(P.v('x', 3)); return input(`Упрости: ${pw('(x + ' + b + ')^3 - x^3')}`, p.toString(), 'poly', ''); }),
    L(3, () => { const r = pick([[10, 1], [20, 1], [30, 1]]); return input(`Израчунај помоћу куба бинома: ${r[0] + r[1]}³ = ?`, Math.pow(r[0] + r[1], 3), 'num', `(${r[0]} + 1)³ = ${Math.pow(r[0] + 1, 3)}`); }),
  ];

  /* ---------- 6. Растављање на чиниоце ---------- */
  PM.gen.cinioci = [
    L(1, () => { const c = R(2, 5), a = R(1, 3), b = nz(-5, 5); const p = P.v('x').scale(c * a).add(P.c(c * b)); return input(`Извуци заједнички чинилац: ${pw(p.toString())}`, `${c}(${lin(a, b)})`, 'factor', `Заједнички чинилац је ${c}.`); }),
    L(1, () => { const a = nz(1, 4), b = nz(-4, 4), k = R(1, 2); const p = P.v('x', 2 + k - 1).scale(a).add(P.v('x', k).scale(b)); const g = `x^${k}`; return input(`Извуци заједнички чинилац: ${pw(p.toString())}`, `${g}(${P.v('x', 1).scale(a).add(P.c(b))})`, 'factor', `Најмањи степен x је x^${k} – он иде испред заграде.`); }),
    L(1, () => { const rows = U(() => { const c = R(2, 6), a = R(1, 3), b = nz(-4, 4); return [P.v('x').scale(c * a).add(P.c(c * b)).toString(), `${c}(${lin(a, b)})`]; }, 4); return match('Повежи полином са растављеним обликом.', rows, 'Изврши множење и провери.'); }),
    L(1, () => { const c = R(2, 6); const q = nz(1, 4); const p = lin(1, q).scale(c); const wrong = [`${c}(${lin(1, q)})`, `(${lin(1, q)})`, `${c}x(${lin(1, q)})`, `(${lin(c, 0)})(${lin(1, 0)})`]; return choice(`Који је тачан растављени облик израза ${pw(p.toString())}?`, wrong[0], [wrong[2], `${c}(${lin(1, q + 1)})`, `${c}(${lin(1, -q)})`], 'Помножи да провериш.'); }),
    L(2, () => { const a = R(1, 3), b = R(1, 4), c = R(1, 3); const p = P.from([1, a, b, a * b]); /* x^3 + a x^2 + b x + ab = (x+a)(x^2+b) */ return input(`Растави груписањем: ${pw(p.toString())}`, `(x + ${a})(x^2 + ${b})`, 'factor', `Групиши: x²(x + ${a}) + ${b}(x + ${a}) = (x + ${a})(x² + ${b})`); }),
    L(2, () => { const p = R(1, 6), q = R(1, 6); const t = lin(1, p).mul(lin(1, q)); return input(`Растави на чиниоце: ${pw(t.toString())}`, `(x + ${p})(x + ${q})`, 'factor', `Тражимо два броја чији је производ ${p * q}, а збир ${p + q}.`); }),
    L(2, () => { const p = R(1, 6), q = R(1, 6); const t = lin(1, -p).mul(lin(1, -q)); return input(`Растави на чиниоце: ${pw(t.toString())}`, `(x - ${p})(x - ${q})`, 'factor', `Два броја: производ ${p * q}, збир ${p + q} (оба негативна).`); }),
    L(2, () => { let p = nz(-6, 6), q = nz(-6, 6); if (p === q) q = p + 1 || 2; if (!q) q = 3; const t = lin(1, p).mul(lin(1, q)); return input(`Растави на чиниоце: ${pw(t.toString())}`, `(x${sg(p)})(x${sg(q)})`, 'factor', `Производ ${p * q}, збир ${p + q}.`); }),
    L(2, () => { const rows = U(() => { const p = nz(-6, 6), q = nz(-6, 6); return [lin(1, p).mul(lin(1, q)).toString(), `(x${sg(p)})(x${sg(q)})`]; }, 4); return match('Повежи квадратни трином са растављеним обликом.', rows, ''); }),
    L(2, () => { const a = R(2, 9); const t = lin(1, -a).mul(lin(1, a)); return input(`Растави на чиниоце: ${pw(t.toString())}`, `(x - ${a})(x + ${a})`, 'factor', ''); }),
    L(3, () => { const c = R(2, 4), p = R(1, 5), q = R(1, 5); const t = lin(1, p).mul(lin(1, q)).scale(c); return input(`Растави на чиниоце до краја: ${pw(t.toString())}`, `${c}(x + ${p})(x + ${q})`, 'factor', `Прво извуци ${c}, па растави трином.`); }),
    L(3, () => { const a = R(2, 4), b = R(1, 4); const t = P.v('x', 4).sub(P.c(Math.pow(a, 4))); return input(`Растави на чиниоце до краја: ${pw(t.toString())}`, `(x - ${a})(x + ${a})(x^2 + ${a * a})`, 'factor', `x⁴ − ${a ** 4} = (x² − ${a * a})(x² + ${a * a}) = (x − ${a})(x + ${a})(x² + ${a * a})`); }),
    L(3, () => { const b = R(1, 4); const t = P.v('x', 3).scale(1).sub(P.v('x', 1).scale(b * b)); return input(`Растави на чиниоце до краја: ${pw(t.toString())}`, `x(x - ${b})(x + ${b})`, 'factor', 'Прво извуци x, па разлика квадрата.'); }),
    L(3, () => { const a = R(2, 5); const t = lin(1, -a).mul(lin(1, a)).add(P.c(0)); return input(`Скрати: колики је количник ${pw('(' + P.from([1, 0, -a * a]) + ') : (x - ' + a + ')')}?`, `x + ${a}`, 'poly', 'x² − a² = (x − a)(x + a).'); }),
  ];
})(globalThis);
