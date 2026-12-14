/* Стање апликације (localStorage) */
(function (G) {
  const PM = G.PM; const KEY = 'poli-v1';
  const def = { xp: 0, streak: 0, last: '', done: {}, stars: {}, ok: 0, bad: 0, sound: true, unlockAll: false, practiced: 0, best: {}, theory: {} };
  let S = Object.assign({}, def);
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const day = () => new Date().toISOString().slice(0, 10);
  PM.S = S; PM.soundOn = S.sound;
  PM.save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  PM.touchStreak = () => {
    const t = day(); if (S.last === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak = S.last === y ? S.streak + 1 : 1; S.last = t; PM.save();
  };
  PM.checkStreak = () => { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); if (S.last && S.last !== day() && S.last !== y) { S.streak = 0; PM.save(); } };
  PM.lessonsDone = (u) => S.done[u] || 0;
  PM.unitDone = (u) => PM.lessonsDone(u.id) >= u.lessons;
  PM.unitOpen = (i) => S.unlockAll || i === 0 || PM.unitDone(PM.units[i - 1]) || PM.lessonsDone(PM.units[i - 1].id) >= 1 && false;
  PM.lessonOpen = (ui, li) => PM.unitOpen(ui) && (S.unlockAll || li <= PM.lessonsDone(PM.units[ui].id));
  PM.crowns = () => PM.units.reduce((a, u) => a + PM.lessonsDone(u.id), 0);
  PM.totalLessons = () => PM.units.reduce((a, u) => a + u.lessons, 0);
  PM.level = () => 1 + Math.floor(S.xp / 100);
  PM.addXp = (n) => { S.xp += n; PM.save(); };
  PM.reset = () => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(JSON.stringify(def))); PM.save(); };
  PM.checkStreak();
})(globalThis);
