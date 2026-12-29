{
const $ = i => document.getElementById(i), tous = (s, r = document) => [...r.querySelectorAll(s)];
let mode = 'jour';
const credit = k => { const [a, l, u] = CREDITS[k]; return `<a href="${u}" target="_blank" rel="noopener">${a}, ${l}</a>`; };
const lien = ([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`;
const liens = L => L.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('');
const T = fin;
// numérotation des références dans l'ordre d'apparition
const REFS = []; for (const c of CHAPITRES) { const o = []; for (const m of [c.accroche, ...c.avant, ...c.apres, ...(c.fin || [])].join(' ').matchAll(/\^(\d(?:,\d)*)/g)) for (const n of m[1].split(',')) if (!o.includes(+n)) o.push(+n); c.src.forEach((_, i) => o.includes(i + 1) || o.push(i + 1)); c.num = {}; for (const n of o) { REFS.push(c.src[n - 1]); c.num[n] = REFS.length; } }
const cite = (s, c) => T(s).replace(/([ \u00a0]?)([^ \u00a0]+)\^(\d(?:,\d)*)([.,;:]?)/g, (_, e, mot, l, p) => `${e}<span class="nb">${mot}<sup>${l.split(',').map(n => `<button class="ref" data-r="${c.num[n]}" aria-label="Référence ${c.num[n]}">${c.num[n]}</button>`).join(',')}</sup>${p}</span>`);
const P = (a, c) => a.map(t => `<p>${cite(t, c)}</p>`).join('');

// ── chapitres
const essais = `<figure class="essais"><figcaption>Mortalité des oiseaux sous les éoliennes à pale contrastée, par rapport aux machines témoins</figcaption><ul>${ESSAIS.map(([a, b, v, n]) => `<li><div>${a}<small>${b}</small></div><span><i style="--l:${Math.abs(v) * .62}%"></i>${v ? '− ' + -v + ' %' : 'Aucun effet détecté'}${n ? `<small>${n}</small>` : ''}</span></li>`).join('')}</ul></figure>`;
const TOILES = new Set(['peinture', 'tondeuse', 'bulles', 'quadrillage', 'uv']); // jeux dessinés sur un canvas
const avant = c => `<div class="col">${P(c.avant, c)}</div>`;
const jeu = (c, i) => `<div class="jouet"><div class="cadre" data-j="${c.jeu}" data-id="${c.id}"><p class="consigne">${c.consigne}</p><div class="scene ${c.jeu}">${TOILES.has(c.jeu) ? `<canvas role="img" aria-label="${c.consigne}"></canvas><div class="grand"></div>` : ''}</div><div class="bas"><div class="commandes"></div><p class="lecture" aria-live="polite"></p></div></div><p class="legende"><b>Figure ${i + 1}.</b> ${T(c.fig)}. <span>Photographie${PHOTOS_JEU[c.jeu].length > 1 ? 's' : ''} : ${PHOTOS_JEU[c.jeu].map(credit).join(' ; ')}</span></p></div>`;
$('histoires').innerHTML = CHAPITRES.map((c, i) => `<article class="chap${c.plein ? ' plein' : ''} ${c.mode}-seul" id="${c.id}" data-k="${c.mode}${CHAPITRES.filter(z => z.mode === c.mode).indexOf(c)}">
<figure class="photo"><img src="img/${c.img}.webp" alt="${c.nom}" loading="lazy" style="object-position:${c.pos}"><figcaption class="credit">${credit(c.img)}</figcaption></figure>
<div class="tete"><p class="ui">${c.nom}, <i>${c.lat}</i>. ${c.sec}</p><h2>${c.titre}</h2><p class="accroche">${c.accroche}</p></div>
${c.plein ? jeu(c, i) + avant(c) : avant(c) + jeu(c, i)}
<div class="col">${P(c.apres, c)}${c.extra ? essais : ''}${c.fin ? P(c.fin, c) : ''}
<dl class="bilan"><div><dt>Établi</dt><dd>${c.sait}</dd></div><div><dt>Incertain</dt><dd>${c.ignore}</dd></div><div><dt>Mesure de protection</dt><dd>${c.remede}</dd></div><div><dt>Niveau de preuve</dt><dd><b>${c.force}.</b> ${c.preuve}</dd></div></dl>
<details><summary>${c.src.length > 1 ? c.src.length + ' références' : 'Référence'}</summary><ol class="biblio">${Object.entries(c.num).sort((a, b) => a[1] - b[1]).map(([n, k]) => `<li value="${k}">${lien(c.src[n - 1])}</li>`).join('')}</ol></details></div></article>`).join('');

tous('.cadre').forEach(p => JOUETS[p.dataset.j](p));

// ── quiz d'ouverture
function quiz() {
  const n = mode === 'nuit', bon = n ? 3 : 5; $('quiz').innerHTML = `<div class="boite"><h2>${n ? 'Combien de chauves-souris' : 'Combien d’oiseaux'} une éolienne française tue-t-elle pendant une saison de suivi ?</h2><div class="gros">50</div><input type="range" min="0" max="200" value="50" aria-label="Votre estimation"><button>Comparer à la mesure</button><div class="rep" hidden></div></div>`;
  const b = $('quiz'), r = b.querySelector('input'), g = b.querySelector('.gros'), k = b.querySelector('button'), z = b.querySelector('.rep'); r.oninput = () => g.textContent = r.value;
  k.onclick = () => { const v = +r.value, t0 = performance.now(), pas = m => { const f = calme ? 1 : Math.min(1, (m - t0) / 900); r.value = v + (bon - v) * f; g.textContent = Math.round(v + (bon - v) * f); if (f < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); r.disabled = true; k.hidden = true; z.hidden = false;
    const e = Math.abs(v - bon); z.innerHTML = T(`<p><b>${e < 2 ? 'Votre estimation est exacte.' : v < bon ? 'La médiane est un peu plus élevée.' : v <= 20 ? `Votre estimation, ${v}, est proche.` : `Votre estimation était de ${v}. La médiane est bien plus basse.`}</b></p><p>${n ? 'La médiane est de 3 chauves-souris par éolienne, d’après 158 suivis menés dans 104 parcs (Symbioses n° 42, 2026). Selon les sites, l’estimation varie de 0 à 22. Une noctule n’élève qu’un ou deux petits par an : pour elle, un petit nombre compte.' : 'La médiane est de 5 oiseaux par éolienne, d’après 158 suivis menés dans 104 parcs (Symbioses n° 42, 2026). Selon les sites, l’estimation varie de 0 à 19. L’enjeu dépend surtout des espèces touchées : perdre cinq mésanges ou cinq aigles n’a pas le même effet.'}</p>`); };
}

// ── les quatre suspects
{ const L = [['Les immeubles et leurs vitres', 599, '365 à 988 millions d’oiseaux par an'], ['Les voitures', 214.5, '89 à 340 millions d’oiseaux par an'], ['Les lignes électriques', 38, '12 à 64 millions d’oiseaux par an'], ['Les éoliennes', .234, '140 000 à 328 000 oiseaux par an (parc de 2012)']]; const ordre = [2, 3, 0, 1], choix = [];
  $('suspects').innerHTML = ordre.map(i => `<button data-i="${i}"><em></em>${L[i][0]}</button>`).join(''); $('verdict').textContent = 'Commencez par la cause la plus meurtrière';
  $('suspects').onclick = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('pris') || choix.length > 3) return; choix.push(+b.dataset.i); b.classList.add('pris'); b.querySelector('em').textContent = choix.length;
    if (choix.length === 4) { const j = choix.filter((v, i) => v === i).length; $('verdict').innerHTML = `<b>${j === 4 ? 'Classement exact.' : j + ' sur 4 bien placé' + (j > 1 ? 's' : '') + '.'}</b> Estimations annuelles pour les États-Unis, par la même équipe (Loss et al., 2013 et 2014). Les barres sont à l’échelle, y compris la dernière.`; $('suite').hidden = false; $('suspects').outerHTML = `<ul class="barres">${L.map(([n, v, t]) => `<li><b>${n}</b> ${t}<i style="--l:${v / 5.99}%"></i></li>`).join('')}</ul>`; } else $('verdict').textContent = ['', 'Et la deuxième ?', 'La troisième ?', 'Et la dernière ?'][choix.length]; }; }

// ── thermostat
{ const T = [['1,5', 14], ['2', 18], ['3', 29], ['4', 39], ['5', 48]]; $('cent').innerHTML = '<i></i>'.repeat(100); const I = [...$('cent').children], O = I.map((_, i) => i).sort((a, b) => Math.sin(a * 99.7) - Math.sin(b * 99.7));
  const f = () => { const [d, m] = T[$('therm').value]; $('deg').textContent = '+ ' + d + ' °C'; O.forEach((k, i) => I[k].className = i < 3 ? 'm' : i < m ? 'p' : ''); $('gl').innerHTML = `<b>De 3 à ${m} %</b> des espèces terrestres étudiées. En rouge, l’estimation basse. En jaune, l’étendue de l’incertitude jusqu’à l’estimation haute`; }; $('therm').oninput = f; f(); }

// ── l'autre édition
function autre() { const n = mode === 'jour'; $('autre').innerHTML = `<img src="img/${n ? 'noctule2' : 'pygargue'}.webp" alt="" loading="lazy"><div><h2>${n ? 'La nuit, d’autres espèces prennent le relais' : 'Au lever du jour, d’autres espèces prennent le relais'}</h2><p>${n ? 'Noctule, marsouin, rouge-gorge, éphémère, anguille et renne : six autres études de cas' : 'Pygargue, vautour, plongeon, myrtil, saumon et aigle ibérique : six autres études de cas'}</p><button class="fort gros" data-va="${n ? 'nuit' : 'jour'}" data-href="#histoires">Lire l’édition de ${n ? 'nuit' : 'jour'}</button></div>`; }

// ── atlas
let filtre = 'Tous', liste = [];
function atlas() { const A = ATLAS.filter(a => mode === 'nuit' ? a.a === 'n' : a.a === 'j'), S = ['Tous', ...new Set(A.map(a => a.s))]; if (A.some(a => a.e === 'plus')) S.push('Effets favorables'); if (!S.includes(filtre)) filtre = 'Tous';
  liste = A.filter(a => filtre === 'Tous' || a.s === filtre || (filtre === 'Effets favorables' && a.e === 'plus'));
  $('ditatlas').innerHTML = `${A.length} autres situations documentées dans le monde, limitées ici aux espèces ${mode === 'nuit' ? 'actives la nuit' : 'actives le jour'}. Les autres figurent dans <a href="#atlas" data-va="${mode === 'nuit' ? 'jour' : 'nuit'}">l’édition de ${mode === 'nuit' ? 'jour' : 'nuit'}</a>.`;
  $('filtres').innerHTML = S.map(s => `<button data-f="${s}" aria-pressed="${s === filtre}">${s}</button>`).join('');
  $('cartes').innerHTML = liste.map((a, i) => `<button data-i="${i}"><span class="im"><img src="img/${a.p}.webp" alt="" loading="lazy"></span><strong>${a.n}</strong><small><b>${a.c}</b> ${a.u}</small></button>`).join(''); }
$('filtres').onclick = e => { const b = e.target.closest('button'); if (b) { filtre = b.dataset.f; const x = $('filtres').scrollLeft; atlas(); $('filtres').scrollLeft = x; } };
let ici = 0; const fiche = i => { ici = (i + liste.length) % liste.length; const a = liste[ici], d = $('fiche'); d.innerHTML = `<div class="fi"><div class="im"><img src="img/${a.p}.webp" alt="${a.ph || a.n}"></div><div class="tx"><p class="ui">${a.s}. ${a.l}</p><h3 id="fn">${a.n}</h3><p class="gros">${T(a.c)}</p><p class="leg">${a.u}</p><p>${T(a.t)}</p><p><b>Mesure de protection.</b> ${T(a.r)}.</p><details><summary>Sources</summary><ul>${liens(a.src)}</ul></details><p class="credit">${a.ph ? a.ph + '. ' : ''}${credit(a.p)}</p><div class="nav"><button data-n="-1" aria-label="Précédent">←</button><button data-n="1" aria-label="Suivant">→</button><button data-x>Fermer</button></div></div></div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };
$('cartes').onclick = e => { const b = e.target.closest('button'); if (b) fiche(+b.dataset.i); };
$('fiche').onclick = e => { if (e.target === $('fiche') || e.target.closest('[data-x]')) return $('fiche').close(); const n = e.target.closest('[data-n]'); if (n) fiche(ici + +n.dataset.n); };
$('fiche').onkeydown = e => { if (e.key === 'ArrowRight') fiche(ici + 1); if (e.key === 'ArrowLeft') fiche(ici - 1); };

// ── sources
$('biblio').innerHTML = `<details><summary>Études de cas, ${REFS.length} références</summary><ol class="biblio">${REFS.map(r => `<li>${lien(r)}</li>`).join('')}</ol></details><details><summary>Atlas, ${ATLAS.length} cas</summary><ul>${ATLAS.map(a => `<li><b>${a.n}</b></li>` + liens(a.src)).join('')}</ul></details><details><summary>Chiffres d’ensemble</summary><ul>${liens([['Mortalité en France, 158 suivis, Symbioses n° 42, mars 2026', 'https://www.echosciences-centre-valdeloire.fr/uploads/attachment/attached_file/23348987/Symbioses_N42-complet.pdf'], ['LPO, le parc éolien français et ses impacts sur l’avifaune', 'https://www.lpo.fr/la-lpo-en-actions/developpement-durable/energie/eolien/impact-sur-la-biodiversite'], ['GIEC, 2022, groupe II, résumé pour décideurs, B.4.1', 'https://www.ipcc.ch/report/ar6/wg2/downloads/report/IPCC_AR6_WGII_SummaryForPolicymakers.pdf'], ['Voitures : Loss et al., 2014, Journal of Wildlife Management', doi('10.1002/jwmg.721')], ['Bâtiments : Loss et al., 2014, The Condor', doi('10.1650/condor-13-090.1')], ['Lignes électriques : Loss et al., 2014, PLoS ONE', doi('10.1371/journal.pone.0101565')], ['Éoliennes : Loss et al., 2013, Biological Conservation', doi('10.1016/j.biocon.2013.10.007')]])}</ul></details><details><summary>Crédits des photographies</summary><ul>${Object.entries(CREDITS).map(([k, [t, l, u]]) => `<li><a href="${u}" target="_blank" rel="noopener">${NOMS_PHOTO[k] || CHAPITRES.find(c => c.img === k)?.nom || ATLAS.find(z => z.p === k)?.n}, ${t}, ${l}</a></li>`).join('')}</ul></details>`;

// ── jour et nuit
function applique(m) { mode = m; document.body.className = m; tous('.bascule button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); quiz(); autre(); atlas(); }
function change(m, cible) { if (m === mode && !cible) return;
  // changer d'édition ramène à l'ouverture ; seul le lien de l'atlas garde sa cible
  applique(m); if (location.hash) history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: cible === 'atlas' ? scrollY + $('atlas').getBoundingClientRect().top - 56 : 0, behavior: 'instant' }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) return change(b.dataset.mode); const a = e.target.closest('[data-va]'); if (a) { e.preventDefault(); const c = (a.dataset.href || a.getAttribute('href')).slice(1); if (a.dataset.va === mode) $(c).scrollIntoView(); else change(a.dataset.va, c); } });
// on arrive toujours sur l'édition de jour, sauf lien direct vers la nuit
const ancre = CHAPITRES.find(c => '#' + c.id === location.hash); applique(ancre ? ancre.mode : location.hash === '#nuit' ? 'nuit' : 'jour'); if (ancre) $(ancre.id).scrollIntoView();

// ── références au fil du texte, progression de lecture
{ const n = $('note'); const cache = () => { n.hidden = true; }; document.addEventListener('click', e => { const b = e.target.closest('.ref'); if (!b) { if (!e.target.closest('#note')) cache(); return; } const k = +b.dataset.r, r = b.getBoundingClientRect(); n.innerHTML = `<b>${k}</b><span>${lien(REFS[k - 1])}</span>`; n.hidden = false; const w = n.offsetWidth, h = n.offsetHeight; n.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left - w / 2)) + 'px'; n.style.top = (r.top - h - 10 > 62 ? r.top - h - 10 : r.bottom + 10) + 'px'; });
  const a = document.querySelector('.avance'); let en = false; addEventListener('scroll', () => { if (!n.hidden) cache(); if (en) return; en = true; requestAnimationFrame(() => { en = false; a.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; }); }, { passive: true }); addEventListener('keydown', e => e.key === 'Escape' && cache()); }

// ── ouvert depuis le portfolio : bouton pour y revenir
if (new URLSearchParams(location.search).has('portfolio') && parent !== window) { const f = () => parent.postMessage({ type: 'vivant:close' }, location.origin); $('fermer').hidden = false; $('fermer').onclick = f; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('fiche').open && $('note').hidden) f(); }); }

// ── visite guidée du portfolio : un seul jouet à l'écran (?seul=pygargue)
{ const seul = new URLSearchParams(location.search).get('seul'); if (seul && $(seul)) { applique('jour'); document.body.classList.add('seul'); document.body.dataset.seul = seul; $(seul).classList.add('choisi'); } }

// ── la lampe de l'ouverture : posée sur la tête du grand-duc, elle suit le pointeur puis y revient
{ const u = document.querySelector('.une'), n = u.querySelector('.noir'), ph = u.querySelector('.nuit-seul .ph'), haut = matchMedia('(max-aspect-ratio:1/1)');
  let pris = -1e9, x = 0, y = 0, la = true;
  const met = (a, b) => { x = a; y = b; n.style.setProperty('--lx', a + 'px'); n.style.setProperty('--ly', b + 'px'); };
  // position de la tête à l'écran : taille de la photo, place de la tête dedans, recadrage « cover »
  const tete = () => { const [W, Hh, tx, ty] = haut.matches ? [1080, 2160, .86, .52] : [2400, 1400, .884, .773], w = u.clientWidth, h = u.clientHeight, k = Math.max(w / W, h / Hh), [px, py] = getComputedStyle(ph).objectPosition.split(' ').map(v => parseFloat(v) / 100); return [(w - W * k) * px + W * k * tx, (h - Hh * k) * py + Hh * k * ty]; };
  const pose = () => { pris = -1e9; met(...tete()); };
  pose(); addEventListener('resize', pose); new MutationObserver(pose).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  for (const v of ['pointermove', 'pointerdown']) u.addEventListener(v, e => { pris = performance.now(); const r = u.getBoundingClientRect(); met(e.clientX - r.left, e.clientY - r.top); });
  new IntersectionObserver(([e]) => la = e.isIntersecting).observe(u);
  requestAnimationFrame(function f(t) { if (la && mode === 'nuit' && t - pris > 2500) { const [a, b] = tete(), d = calme ? 1 : .06; if (Math.hypot(a - x, b - y) > .5) met(x + (a - x) * d, y + (b - y) * d); } requestAnimationFrame(f); }); }
}
