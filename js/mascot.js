/* Маскота „Поли“ – анимирани SVG */
(function (G) {
  const PM = G.PM;
  const svg = `
<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" class="poli-svg" aria-hidden="true">
  <defs>
    <radialGradient id="gBody" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#c9a6ff"/><stop offset="0.6" stop-color="#9a5cff"/><stop offset="1" stop-color="#7a3ee0"/></radialGradient>
    <radialGradient id="gBelly" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eadcff"/></radialGradient>
  </defs>
  <ellipse class="p-shadow" cx="100" cy="218" rx="52" ry="8" fill="rgba(0,0,0,.14)"/>
  <g class="p-body-all">
    <g class="p-feet"><ellipse cx="72" cy="206" rx="22" ry="11" fill="#ffa62b"/><ellipse cx="128" cy="206" rx="22" ry="11" fill="#ffa62b"/></g>
    <g class="p-arm p-arm-l"><path d="M40 128 Q14 138 18 164" stroke="#8a4ff0" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="18" cy="166" r="9" fill="#a56dff"/></g>
    <g class="p-arm p-arm-r"><path d="M160 128 Q186 138 182 164" stroke="#8a4ff0" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="182" cy="166" r="9" fill="#a56dff"/></g>
    <path class="p-body" d="M100 52 C150 52 172 92 172 138 C172 186 142 212 100 212 C58 212 28 186 28 138 C28 92 50 52 100 52 Z" fill="url(#gBody)"/>
    <ellipse cx="100" cy="162" rx="44" ry="42" fill="url(#gBelly)"/>
    <text x="100" y="176" text-anchor="middle" font-family="Nunito, Arial" font-weight="900" font-size="38" fill="#7a3ee0">x²</text>
    <g class="p-cheeks"><ellipse cx="55" cy="122" rx="11" ry="7" fill="#ff8fb8" opacity=".75"/><ellipse cx="145" cy="122" rx="11" ry="7" fill="#ff8fb8" opacity=".75"/></g>
    <g class="p-eyes">
      <g class="p-eye p-eye-l"><ellipse cx="76" cy="104" rx="17" ry="19" fill="#fff"/><g class="p-pupil"><circle cx="78" cy="106" r="9.5" fill="#2b1b4d"/><circle cx="82" cy="101" r="3.4" fill="#fff"/></g></g>
      <g class="p-eye p-eye-r"><ellipse cx="124" cy="104" rx="17" ry="19" fill="#fff"/><g class="p-pupil"><circle cx="122" cy="106" r="9.5" fill="#2b1b4d"/><circle cx="126" cy="101" r="3.4" fill="#fff"/></g></g>
    </g>
    <g class="p-brows"><path d="M60 78 Q76 70 92 78" stroke="#4a2a8f" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M108 78 Q124 70 140 78" stroke="#4a2a8f" stroke-width="5" stroke-linecap="round" fill="none"/></g>
    <g class="p-mouths">
      <path class="mo mo-idle" d="M84 132 Q100 146 116 132" stroke="#4a2a8f" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g class="mo mo-open"><path d="M80 128 Q100 160 120 128 Z" fill="#4a1f7a"/><path d="M90 143 Q100 135 110 143 Q100 152 90 143Z" fill="#ff7aa8"/></g>
      <path class="mo mo-sad" d="M86 144 Q100 128 114 144" stroke="#4a2a8f" stroke-width="5" stroke-linecap="round" fill="none"/>
      <ellipse class="mo mo-o" cx="100" cy="140" rx="7" ry="9" fill="#4a1f7a"/>
    </g>
    <g class="p-cap">
      <path d="M62 62 L62 76 Q100 92 138 76 L138 62 Z" fill="#33305e"/>
      <path d="M30 56 L100 30 L170 56 L100 82 Z" fill="#403c78"/><path d="M30 56 L100 82 L100 86 L30 60Z" fill="#2c2952" opacity=".6"/>
      <circle cx="100" cy="56" r="5" fill="#ffc800"/>
      <path d="M100 56 L162 62 L162 92" stroke="#ffc800" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="162" cy="96" r="6" fill="#ffc800"/>
    </g>
  </g>
  <g class="p-fx p-fx-spark"><path d="M20 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#ffc800"/><path d="M178 60 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#ff86d0"/><path d="M168 20 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#1cb0f6"/></g>
  <g class="p-fx p-fx-drop"><path d="M60 118 q-7 12 0 18 q7 -6 0 -18z" fill="#6ec8ff"/></g>
  <g class="p-fx p-fx-think"><circle cx="164" cy="56" r="14" fill="#fff" stroke="#c9b6f0" stroke-width="3"/><text x="164" y="63" text-anchor="middle" font-family="Nunito, Arial" font-weight="900" font-size="20" fill="#7a3ee0">?</text></g>
</svg>`;

  PM.mascot = (mood = 'idle', cls = '') => `<div class="mascot mood-${mood} ${cls}" data-mood="${mood}">${svg}</div>`;
  PM.setMood = (el, mood, ms) => {
    if (!el) return;
    const prev = el.dataset.mood;
    el.classList.remove('mood-' + prev); el.classList.add('mood-' + mood); el.dataset.mood = mood;
    if (ms) { clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('mood-' + mood); el.classList.add('mood-' + (el.dataset.base || 'idle')); el.dataset.mood = el.dataset.base || 'idle'; }, ms); }
  };
})(globalThis);
