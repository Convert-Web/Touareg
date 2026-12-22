/* =====================================================================
   LE TOUAREG · Moteur du site
   Affiche du haut, carte en planches, fiche produit, panier, commande
   WhatsApp, horaires. Aucune dépendance, aucun cookie : le panier reste dans le
   navigateur.
   ===================================================================== */
(function () {
  'use strict';

  const T = window.TOUAREG;
  const R = T.reglages;
  const apercu = !!R.apercu && !/[?&]essai\b/.test(location.search);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const parId = Object.fromEntries(T.produits.map(p => [p.id, p]));
  const catParId = Object.fromEntries(T.categories.map(c => [c.id, c]));
  const CLE_PANIER = 'touareg.panier.v1';
  const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Utilitaires ---------- */
  const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  const euros = n => fmt.format(n);
  const arrondi = n => Math.round(n * 100) / 100;
  const prixDe = (p, formule) => arrondi(((formule === 'menu' ? p.menu : p.prix) || 0) / (R.diviseurPrix || 1));
  /* Supplément « gratiné » (tacos) : prix affiché comme les plats */
  const prixGratine = p => arrondi((p.gratine || 0) / (R.diviseurPrix || 1));
  const prixUnitaire = (p, formule, gratine) => arrondi(prixDe(p, formule) + (gratine ? prixGratine(p) : 0));
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const icone = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const lire = (cle, defaut) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const suivre = nom => { if (window.mesure) window.mesure(nom); };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* Plats détourés (fond transparent) : assets/img/cut/<cle>-420.webp et -840.webp */
  const DETOUR = { sandwich: 'kebab', hero: 'kebab', 'burger-dark': 'burger-double', margherita: 'pizza' };
  const detourDe = cle => DETOUR[cle] || cle;
  const detourPlat = p => PLATS[p.id] ? 'p:' + p.id : detourDe(p.photo || catParId[p.cat].photo);
  /* Dimensions (version 420 px) de chaque plat détouré, pour réserver la place avant le chargement */
  const DIMS = {"americain":[420,119],"assiette":[420,171],"boisson":[352,420],"bucket":[420,311],"burger-2":[420,233],"burger":[420,347],"burger-double":[320,420],"cheese":[283,235],"croque":[420,287],"dessert":[420,236],"frites":[414,420],"kebab":[420,225],"panini":[420,244],"pide":[420,420],"pizza-2":[345,420],"pizza":[420,252],"salade":[420,388],"tacos":[420,366],"texmex":[420,360]};
  /* Photos propres à chaque plat (assets/img/plats/<id>-420.webp…) : utilisées en priorité */
  const PLATS = {"agneau":[420,205],"americain":[420,265],"assiette-classique":[420,301],"assiette-mixte":[420,270],"big-burger":[420,348],"boursin":[420,220],"bucket-chicken":[420,197],"bucket-frites":[357,420],"bucket-kebab":[368,420],"burger-maison":[420,366],"burger-vege":[420,385],"camembert":[420,231],"cheese":[420,306],"chevre-miel":[420,277],"chicken-burger":[420,321],"chicken-curry":[420,218],"coca":[229,420],"combine":[420,307],"cordon-bleu":[420,218],"croque-monsieur":[420,294],"double-big-burger":[420,386],"double-big-plus":[379,420],"double-cheese":[420,350],"double-croc":[420,253],"fish-burger":[420,321],"forma":[420,230],"jalapenos":[420,275],"kebab":[420,223],"kefta":[420,219],"lipton":[229,420],"margherita":[420,263],"mixte":[420,232],"nuggets":[420,288],"onion-rings":[420,375],"orientale":[420,276],"panini-bolognaise":[420,204],"panini-fromage":[420,235],"panini-saumon":[420,260],"panini-thon":[420,230],"panini-viande":[420,223],"paprika":[420,202],"pepsi":[214,420],"pizza-3-viandes":[420,297],"pizza-chicken":[420,304],"pizza-saumon":[420,298],"pizza-thon":[420,280],"pizza-touareg":[420,283],"pizza-turque":[420,270],"pizza-vege":[420,300],"saisons":[420,320],"salade-cesar":[420,310],"salade-mixte":[420,308],"salade-nicoise":[420,299],"shempa":[420,223],"special":[420,232],"tacos-l":[420,213],"tacos-xl":[420,263],"tarte-daim":[420,313],"tenders":[420,244],"tiramisu":[420,360],"touareg":[420,275],"zinger-burger":[420,268],"zinger-rolo":[420,230]};
  function detour(cle, { alt = '', lazy = true, cls = '', sizes = '(min-width: 768px) 240px, 45vw' } = {}) {
    const c = detourDe(cle);
    const plat = c.startsWith('p:') ? c.slice(2) : null;
    const base = plat ? `assets/img/plats/${plat}` : `assets/img/cut/${c}`;
    const [w, h] = (plat ? PLATS[plat] : DIMS[c]) || [420, 420];
    return `<img class="${cls}" src="${base}-420.webp" srcset="${base}-160.webp 160w, ${base}-420.webp 420w, ${base}-600.webp 600w, ${base}-840.webp 840w" sizes="${sizes}" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }

  /* Petits mots écrits à la main à côté du nom du plat (champ « tags » de donnees.js) */
  const NOTES = { n1: 'n° 1 des ventes', populaire: 'populaire', maison: 'signature maison', vege: 'végétarien' };

  /* ---------- Horaires (heure de Paris) ---------- */
  function maintenantParis() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    return { date: d, jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
  const enMinutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const enHeure = min => { const h = Math.floor(min / 60) % 24, m = min % 60; return `${h}h${String(m).padStart(2, '0')}`; };
  const creneaux = jour => (R.horaires[jour] || []).map(([a, b]) => [enMinutes(a), enMinutes(b)]);

  function statut() {
    const { jour, minutes } = maintenantParis();
    for (const [a, b] of creneaux(jour)) if (minutes >= a && minutes < b) return { ouvert: true, fermeA: b };
    for (let i = 0; i < 8; i++) {
      const j = (jour + i) % 7;
      for (const [a] of creneaux(j)) if (i > 0 || a > minutes) return { ouvert: false, jourOffset: i, jour: j, ouvreA: a };
    }
    return { ouvert: false };
  }
  function texteStatut(s) {
    if (s.ouvert) return `Ouvert · jusqu’à ${enHeure(s.fermeA)}`;
    if (s.ouvreA == null) return 'Fermé';
    const quand = s.jourOffset === 0 ? '' : s.jourOffset === 1 ? 'demain ' : JOURS[s.jour].toLowerCase() + ' ';
    return `Fermé · ouvre ${quand}à ${enHeure(s.ouvreA)}`;
  }
  function majStatut() {
    const s = statut();
    $$('[data-statut]').forEach(el => { el.textContent = texteStatut(s); el.classList.toggle('ouvert', s.ouvert); el.classList.toggle('ferme', !s.ouvert); });
    const delai = R.delaiPreparation || 20;
    $$('[data-delai]').forEach(el => { el.textContent = s.ouvert && statutPermetImmediat(s, delai) ? `Prêt en ${delai} min environ` : 'Commandez pour plus tard'; });
    return s;
  }

  const statutPermetImmediat = (s, delai) => s.ouvert && maintenantParis().minutes + delai <= s.fermeA;

  /* Créneaux de retrait proposés */
  function creneauxRetrait() {
    const s = statut();
    const { jour, minutes } = maintenantParis();
    const pas = 15, delai = R.delaiPreparation || 20;
    const liste = [];
    const ajouterJour = (offset, j, depuis) => {
      for (const [a, b] of creneaux(j)) {
        let t = Math.max(a + delai, depuis + delai);
        t = Math.ceil(t / pas) * pas;
        for (; t <= b; t += pas) {
          const prefixe = offset === 0 ? '' : offset === 1 ? 'Demain ' : JOURS[j] + ' ';
          liste.push(prefixe + enHeure(t));
        }
      }
    };
    // Retrait immédiat possible seulement si la commande est prête avant la fermeture
    const immediat = s.ouvert && minutes + delai <= s.fermeA;
    if (immediat) {
      liste.push(`Dès que possible (vers ${enHeure(Math.ceil((minutes + delai) / 5) * 5)})`);
      ajouterJour(0, jour, minutes + 10);
    } else {
      for (let i = 0; i < 8 && !liste.length; i++) ajouterJour(i, (jour + i) % 7, i === 0 ? minutes : 0);
    }
    const resultat = liste.slice(0, 40);
    resultat.differe = !immediat;
    return resultat;
  }

  /* ---------- Affiche du haut : un mot géant, un plat, un prix ---------- */
  /* Largeur des capitales Anton (en em) : le mot remplit toute la largeur dès le premier affichage */
  const CHASSE = { A: .485, B: .479, C: .474, D: .493, E: .412, F: .399, G: .485, H: .499, I: .227, J: .466, K: .472, L: .397, M: .746, N: .498, O: .486, P: .472, Q: .494, R: .477, S: .461, T: .396, U: .474, V: .469, W: .712, X: .484, Y: .446, Z: .41, ' ': .234 };
  const largeurMot = mot => [...mot].reduce((s, c) => s + (CHASSE[c] || .494), 0).toFixed(3);

  function rendreAffiche() {
    const plats = T.diaporama.filter(d => parId[d.id]);
    const zone = $('[data-affiche]'), onglets = $('[data-onglets]');
    /* Le premier plat est déjà écrit dans index.html (affichage immédiat) : on ne le réécrit que s'il a changé */
    const dejaLa = zone.firstElementChild && zone.firstElementChild.dataset.affichePlat === plats[0].id;
    if (dejaLa) $('.affiche-prix', zone).textContent = euros(prixDe(parId[plats[0].id], plats[0].formule));
    else zone.innerHTML = '';
    zone.insertAdjacentHTML('beforeend', plats.map((d, i) => {
      if (i === 0 && dejaLa) return '';
      const p = parId[d.id];
      return `<div class="plat-affiche" id="affiche-${i}" data-affiche-plat="${p.id}" role="tabpanel" aria-labelledby="onglet-${i}"${i ? ' hidden' : ''}>
        <span class="mot use" style="--l:${largeurMot(d.mot)}" aria-hidden="true">${echap(d.mot)}</span>
        ${detour(detourPlat(p), { alt: p.nom, lazy: i > 0, cls: 'affiche-photo', sizes: '(min-width: 900px) 640px, 92vw' })}
        <p class="affiche-note main">${echap(d.surtitre)}</p>
        <div class="affiche-texte"><h2>${echap(d.titre)}</h2><p>${echap(d.texte)}</p></div>
        <div class="affiche-achat">
          <p class="affiche-prix main prix">${euros(prixDe(p, d.formule))}</p>
          <button class="btn btn-jaune" type="button" data-plat="${p.id}" data-formule="${d.formule}">Commander</button>
        </div>
      </div>`;
    }).join(''));
    onglets.innerHTML = plats.map((d, i) =>
      `<button type="button" role="tab" id="onglet-${i}" aria-controls="affiche-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-onglet="${i}">${echap(d.mot[0] + d.mot.slice(1).toLowerCase())}</button>`).join('');
    const aller = (i, focus) => {
      const n = (i + plats.length) % plats.length;
      zone.classList.add('change');
      $$('.plat-affiche', zone).forEach((el, k) => { el.hidden = k !== n; });
      $$('[data-onglet]', onglets).forEach((b, k) => { b.setAttribute('aria-selected', String(k === n)); b.tabIndex = k === n ? 0 : -1; if (focus && k === n) b.focus(); });
    };
    const courant = () => $$('[data-onglet]', onglets).findIndex(b => b.getAttribute('aria-selected') === 'true');
    onglets.addEventListener('click', e => { const b = e.target.closest('[data-onglet]'); if (b) aller(Number(b.dataset.onglet)); });
    onglets.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); aller(courant() + (e.key === 'ArrowRight' ? 1 : -1), true); } });
    /* glisser du doigt */
    let x0 = null, y0 = null;
    zone.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    zone.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(courant() + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- La carte : on touche une photo, on arrive sur la bonne bande de couleur ---------- */
  let recherche = '';
  const platsDe = id => T.produits.filter(p => p.cat === id);

  /* Dans le rayon « Sandwichs », on écrit « Kebab » : le mot du rayon n'est pas répété à chaque ligne */
  const nomCourt = p => {
    const n = p.cat === 'pizza-turque' ? p.nom : p.nom.replace(/^(Sandwich|Pizza|Panini|Salade|Bucket|Assiette)\s+/, '');
    return n.charAt(0).toUpperCase() + n.slice(1);
  };
  /* Plat sans question à poser : il part directement dans la commande */
  const ajoutDirect = p => !p.menu && !p.choix && !p.base;
  /* Tous les plats du rayon au même prix : ce prix s'écrit aussi en grand à côté du titre */
  function prixCommun(id) {
    const l = platsDe(id), p = l[0];
    return l.length > 2 && l.every(x => x.prix === p.prix && x.menu === p.menu) ? p : null;
  }

  /* Un seul bouton par plat, posé sur toute la carte du plat : où qu'on touche, on l'ajoute */
  function boutonPlat(p, texte) {
    const prix = p.menu ? `${euros(prixDe(p))}, ou ${euros(prixDe(p, 'menu'))} en menu` : euros(prixDe(p));
    return `<button class="toucher" type="button" ${ajoutDirect(p) ? 'data-ajout-direct' : 'data-plat'}="${p.id}" aria-label="Ajouter : ${echap(p.nom)}, ${prix}">${echap(texte)}</button>`;
  }
  const signePlus = grand => `<span class="plus${grand ? ' plus-grand' : ''}" aria-hidden="true">${icone('plus')}${grand ? 'Ajouter' : ''}</span>`;
  const lignePrix = p => `<p class="plat-prix"><b class="prix">${euros(prixDe(p))}</b>${p.menu ? ` <span>ou <span class="prix">${euros(prixDe(p, 'menu'))}</span> en menu</span>` : ''}</p>`;
  const noteMain = p => (p.tags || []).slice(0, 1).map(t => NOTES[t] ? `<span class="note-main main">${NOTES[t]}</span>` : '').join('');

  /* forme : 'ligne' (photo à côté) · 'tuile' (photo au-dessus) · 'vedette' (grand panneau) */
  function plat(p, forme, { complet = false, grand = false } = {}) {
    const tailles = { ligne: '112px', tuile: '(min-width: 900px) 280px, 44vw', vedette: '(min-width: 900px) 560px, 92vw' }[forme];
    return `<article class="plat plat-${forme}" data-plat-ligne="${p.id}">
      <div class="plat-photo">${detour(detourPlat(p), { alt: '', sizes: tailles })}</div>
      <div class="plat-texte">
        <h4>${boutonPlat(p, complet ? p.nom : nomCourt(p))}${noteMain(p)}</h4>
        ${p.desc ? `<p>${echap(p.desc)}</p>` : ''}
        ${lignePrix(p)}
      </div>
      ${signePlus(grand)}
    </article>`;
  }

  function teteRayon(c, commun) {
    const prix = commun ? `<p class="rayon-prix main"><span class="prix">${euros(prixDe(commun))}</span></p>` : '';
    return `<div class="rayon-tete"><h3 class="use" id="rayon-${c.id}" data-section="${c.id}" tabindex="-1">${echap(c.nom)}</h3>${c.accroche ? `<p class="rayon-accroche main">${echap(c.accroche)}</p>` : ''}${prix}</div>`;
  }

  function planche(pl) {
    const blocs = pl.rayons.filter(id => catParId[id] && platsDe(id).length).map(id => {
      const c = catParId[id], liste = platsDe(id);
      const vedette = liste.find(p => p.id === pl.vedette);
      let corps;
      if (pl.forme === 'liste') {
        corps = `<div class="liste-duo">${vedette ? plat(vedette, 'vedette', { complet: true, grand: true }) : ''}<div class="lignes-plats">${liste.filter(p => p !== vedette).map(p => plat(p, 'ligne')).join('')}</div></div>`;
      } else if (pl.forme === 'duo') {
        corps = `<div class="duo-plats">${liste.map(p => `<div class="duo-plat"><span class="taille use" aria-hidden="true">${echap(p.nom.split(' ').pop())}</span>${plat(p, 'tuile', { complet: true, grand: true })}</div>`).join('')}</div>`;
      } else {
        const ordre = vedette ? [vedette, ...liste.filter(p => p !== vedette)] : liste;
        const serre = pl.rayons.length < 2 ? '' : liste.length > 3 ? ' compacte' : liste.length > 2 ? ' compacte-tel' : '';
        corps = `<div class="grille${serre}" data-n="${liste.length}">${ordre.map(p => plat(p, 'tuile', { grand: p === vedette }).replace('plat-tuile', p === vedette ? 'plat-tuile plat-large' : 'plat-tuile')).join('')}</div>`;
      }
      return `<section class="rayon-bloc" style="--n:${liste.length}" aria-labelledby="rayon-${id}">${teteRayon(c, prixCommun(id))}${corps}</section>`;
    }).join('');
    return `<div class="planche ton-${pl.ton}"><div class="wrap planche-wrap planche-${pl.rayons.length}">${blocs}</div></div>`;
  }

  /* Les rayons en photos : en grand en haut de la carte, en petit dans la barre du haut */
  function rendreRayons() {
    const l = T.categories.filter(c => platsDe(c.id).length);
    const photo = (c, sizes) => detour(c.photo.startsWith('p:') ? c.photo : detourDe(c.photo), { alt: '', sizes });
    $('[data-cases]').innerHTML = l.map(c => `<a class="case ton-${c.ton || 'gris'}" href="#rayon-${c.id}" data-aller-rayon="${c.id}">${photo(c, '(min-width: 900px) 300px, 40vw')}<span>${echap(c.nom)}</span></a>`).join('');
    $('[data-rayons]').innerHTML = l.map(c => `<a class="rayon" href="#rayon-${c.id}" data-rayon="${c.id}">${photo(c, '64px')}<span>${echap(c.nom)}</span></a>`).join('');
  }

  /* La carte complète est écrite une fois ; une recherche s'affiche à sa place */
  function rendreCarte() {
    const zone = $('[data-carte]'), res = $('[data-resultats]');
    if (!zone.firstChild) zone.innerHTML = T.planches.map(planche).join('');
    zone.hidden = !!recherche;
    res.hidden = !recherche;
    if (recherche) {
      const liste = T.produits.filter(p => norm(p.nom + ' ' + p.desc + ' ' + catParId[p.cat].nom).includes(recherche));
      $('[data-resultats-titre]').textContent = liste.length ? `${liste.length} plat${liste.length > 1 ? 's' : ''} trouvé${liste.length > 1 ? 's' : ''}` : 'Aucun plat trouvé';
      $('[data-resultats-liste]').innerHTML = liste.length ? liste.map(p => plat(p, 'ligne', { complet: true })).join('') : '<p class="vide">Essayez un autre mot, par exemple « poulet » ou « tacos ».</p>';
    }
    majBarreRayons(true);
  }

  /* La barre du haut arrive quand les grandes photos sont passées ; le rayon regardé y est souligné */
  const barreRayons = $('.barre-rayons');
  let rayonActif = '', rayonVoulu = '';
  function majBarreRayons(force) {
    const finCarte = $('#carte').getBoundingClientRect().bottom;
    barreRayons.classList.toggle('visible', $('[data-cases]').getBoundingClientRect().bottom < 40 && finCarte > 160);
    let actif = '';
    if (!recherche) {
      const seuil = barreRayons.offsetHeight + 90;
      /* Sur ordinateur, deux rayons peuvent être côte à côte : on garde celui qui a été choisi, sinon le premier */
      let haut = -Infinity;
      $$('[data-section]').forEach(h => {
        const y = h.getBoundingClientRect().top;
        if (y > seuil) return;
        if (y > haut + 8 || h.dataset.section === rayonVoulu) { actif = h.dataset.section; haut = y; }
      });
    }
    if (actif === rayonActif && !force) return;
    rayonActif = actif;
    $$('[data-rayon]').forEach(b => { if (b.dataset.rayon === actif) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const lien = $(`[data-rayon="${actif}"]`), rail = $('[data-rayons]');
    if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: lien ? lien.offsetLeft - rail.clientWidth / 2 + lien.clientWidth / 2 : 0, behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  let rafRayon = 0;
  window.addEventListener('scroll', () => { if (!rafRayon) rafRayon = requestAnimationFrame(() => { rafRayon = 0; majBarreRayons(); }); }, { passive: true });
  window.addEventListener('resize', () => majBarreRayons(true));

  function finirRecherche() {
    recherche = '';
    $('[data-recherche]').value = '';
    rendreCarte();
  }
  function allerRayon(id) {
    if (!catParId[id]) return;
    rayonVoulu = id;
    finirRecherche();
    const titre = document.getElementById('rayon-' + id);
    if (titre) { titre.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' }); titre.focus({ preventScroll: true }); }
  }

  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { recherche = norm(champ.value.trim()); rendreCarte(); }, 120);
    });
    $('[data-recherche-form]').addEventListener('submit', e => { e.preventDefault(); champ.blur(); });
    document.addEventListener('click', e => {
      if (e.target.closest('[data-toute-la-carte]')) { e.preventDefault(); finirRecherche(); return $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' }); }
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 });
        annoncerAjout(p, 1);
      }
    });
    $('[data-pied-carte]').innerHTML = T.categories.map(c => `<li><a href="#rayon-${c.id}" data-aller-rayon="${c.id}">${c.nom}</a></li>`).join('');
  }

  /* ---------- Avis et horaires ---------- */
  /* Les plats les mieux notés (au moins 4 avis), 2 par rayon au maximum, hors boissons */
  function rendrePalmares() {
    const parRayon = {};
    const liste = T.produits.filter(p => p.avis && p.avis[1] >= 4 && p.cat !== 'boissons')
      .sort((a, b) => b.avis[0] - a.avis[0] || b.avis[1] - a.avis[1])
      .filter(p => (parRayon[p.cat] = (parRayon[p.cat] || 0) + 1) <= 2)
      .slice(0, 5);
    $('[data-palmares]').innerHTML = liste.map(p => `<li class="plat">
      <span class="palmares-note">${p.avis[0]}&nbsp;%</span>
      <div class="palmares-texte"><h3>${boutonPlat(p, p.nom)}</h3><small>${p.avis[1]} avis sur Uber Eats</small></div>
      <b class="prix">${euros(prixDe(p))}</b>${signePlus()}
    </li>`).join('');
  }

  /* Mêmes heures toute la semaine : une seule ligne, en grand. Sinon le détail jour par jour. */
  function rendreHoraires() {
    const auj = maintenantParis().jour;
    const texte = j => creneaux(j).map(([a, b]) => `${enHeure(a).replace('h00', 'h')} – ${enHeure(b)}`).join(' et ') || 'Fermé';
    const jours = [1, 2, 3, 4, 5, 6, 0];
    $('[data-horaires]').innerHTML = jours.every(j => texte(j) === texte(1))
      ? `<p class="horaires-tous"><span>Tous les jours</span><b>${texte(1)}</b></p>`
      : `<table><caption class="sr">Horaires d’ouverture</caption><tbody>${jours.map(j => `<tr class="${j === auj ? 'aujourdhui' : ''}"><th scope="row">${JOURS[j]}</th><td>${texte(j)}</td></tr>`).join('')}</tbody></table>`;
    $$('[data-titres]').forEach(el => { el.textContent = R.titresRestaurant.join(', '); });
  }

  /* ---------- Choisir un plat : une seule question à la fois, on touche la réponse et ça avance ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  const listeViandes = p => ((T.listesViandes || {})[p.listeViandes] || []);
  const enPhrase = l => l.join(', ').replace(/, ([^,]+)$/, ' et $1');
  let ficheProduit = null, choix = null, etape = '';

  /* Les questions à poser pour ce plat, dans l'ordre. La boisson n'est demandée que pour un menu. */
  function questions(p, pourCompter) {
    const l = [];
    if (p.base) l.push('base');
    if (p.choix) l.push('viandes');
    if (p.gratine) l.push('gratine');
    if (p.menu) l.push('formule');
    if (p.menu && (choix.formule === 'menu' || (pourCompter && !choix.formule))) l.push('boisson');
    l.push('fin');
    return l;
  }

  function ouvrirFiche(id, formule) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    /* « menuVoulu » : le plat a été pris en menu depuis l'affiche, on ne repose pas la question */
    choix = { formule: formule === 'menu' && p.menu ? 'menu' : '', menuVoulu: formule === 'menu' && !!p.menu, boisson: '', base: '', viandes: [], gratine: null, note: '', qte: 1 };
    etape = questions(p).find(q => !(q === 'formule' && choix.menuVoulu));
    rendreFiche();
    ouvrirDialog(fiche);
    $('.question', ficheForm).focus({ preventScroll: true });
  }

  function allerEtape(sens) {
    const l = questions(ficheProduit);
    let i = l.indexOf(etape) + sens;
    if (sens > 0 && l[i] === 'formule' && choix.menuVoulu) i++;
    if (i < 0 || i >= l.length) return;
    etape = l[i];
    rendreFiche();
    $('.question', ficheForm).focus({ preventScroll: true });
  }

  /* Une réponse = un gros bouton. « prise » : la réponse déjà donnée quand on revient en arrière. */
  const reponse = (nom, valeur, contenu, prise, cls = '') => `<button class="reponse ${cls}" type="button" data-reponse="${nom}" data-valeur="${echap(valeur)}" aria-pressed="${prise}">${contenu}</button>`;
  const photoPlat = (p, sizes) => detour(detourPlat(p), { alt: '', lazy: false, sizes });
  const photoBoisson = nom => { const p = T.produits.find(x => x.nom === nom); return p ? photoPlat(p, '90px') : ''; };

  const QUESTIONS = {
    formule: p => ({
      titre: 'Avec des frites et une boisson ?',
      corps: `<div class="reponses">
        ${reponse('formule', 'menu', `<span class="reponse-photos">${photoPlat(p, '110px')}${detour('p:bucket-frites', { alt: '', lazy: false, sizes: '70px' })}${photoBoisson(T.boissonsMenu[0])}</span><span class="reponse-texte"><b>Oui, en menu</b><small>frites et boisson</small></span><span class="prix">${euros(prixUnitaire(p, 'menu', choix.gratine))}</span>`, choix.formule === 'menu', 'reponse-large')}
        ${reponse('formule', 'seul', `<span class="reponse-photos">${photoPlat(p, '110px')}</span><span class="reponse-texte"><b>Non, ${echap(catParId[p.cat].seul || 'juste le plat')}</b></span><span class="prix">${euros(prixUnitaire(p, 'seul', choix.gratine))}</span>`, choix.formule === 'seul', 'reponse-large')}
      </div>`,
    }),
    boisson: () => ({
      titre: 'Quelle boisson ?',
      corps: `<div class="reponses reponses-3">${T.boissonsMenu.map(b => reponse('boisson', b, `<span class="reponse-photo">${photoBoisson(b)}</span><b>${echap(b)}</b>`, choix.boisson === b, 'reponse-haute')).join('')}</div>`,
    }),
    base: () => ({
      titre: 'Quelle sauce sur la pizza ?',
      corps: `<div class="reponses reponses-2">${[['Tomate', 'Sauce tomate', 'tomate'], ['Crème fraîche', 'Crème fraîche', 'creme']].map(([v, t, c]) => reponse('base', v, `<span class="pate pate-${c}"></span><b>${t}</b>`, choix.base === v, 'reponse-haute')).join('')}</div>`,
    }),
    gratine: p => ({
      titre: 'Du fromage fondu dessus ?',
      corps: `<div class="reponses">
        ${reponse('gratine', 'oui', `<span class="reponse-texte"><b>Oui, gratiné</b></span><span class="prix">+ ${euros(prixGratine(p))}</span>`, choix.gratine === true, 'reponse-large')}
        ${reponse('gratine', 'non', '<span class="reponse-texte"><b>Non merci</b></span>', choix.gratine === false, 'reponse-large')}
      </div>`,
    }),
    viandes: p => {
      const titre = p.choix > 1 ? `Choisissez ${p.choix} viandes` : 'Quelle viande ?', l = listeViandes(p);
      if (l.length) return {
        titre,
        corps: `<div class="reponses reponses-2">${l.map(v => reponse('viande', v, `<b>${echap(v)}</b>${icone('check')}`, choix.viandes.includes(v), 'reponse-courte')).join('')}</div>`,
        /* En revenant en arrière, les viandes sont déjà choisies : un bouton pour repartir */
        pied: choix.viandes.length === p.choix ? '<button class="btn btn-plein" type="button" data-etape-suite>Continuer</button>' : p.choix > 1 ? '<p class="reste" role="status" data-reste></p>' : '',
      };
      /* Liste de viandes pas encore donnée par le restaurant : le client l'écrit */
      return {
        titre,
        corps: `<div class="champ"><label for="f-viandes">${p.choix > 1 ? `Écrivez vos ${p.choix} viandes` : 'Écrivez votre viande'}</label><input class="saisie" id="f-viandes" name="viandes" value="${echap(choix.viandes.join(', '))}" placeholder="${p.choix > 1 ? 'Ex. kebab et poulet' : 'Ex. kebab'}" maxlength="90" autocomplete="off" enterkeyhint="next" aria-describedby="err-viandes"><p class="erreur" id="err-viandes" hidden>${p.choix > 1 ? `Écrivez vos ${p.choix} viandes pour continuer.` : 'Écrivez votre viande pour continuer.'}</p></div>`,
        pied: '<button class="btn btn-plein" type="submit">Continuer</button>',
      };
    },
    fin: p => {
      const pris = [];
      if (choix.base) pris.push(choix.base === 'Tomate' ? 'Sauce tomate' : choix.base);
      if (choix.viandes.length) pris.push(enPhrase(choix.viandes));
      if (choix.gratine) pris.push('Gratiné');
      if (choix.formule === 'menu') pris.push('Frites', choix.boisson);
      if (choix.formule === 'seul') { const t = catParId[p.cat].seul || 'juste le plat'; pris.push(t.charAt(0).toUpperCase() + t.slice(1)); }
      return {
        titre: 'C’est bon ?',
        corps: `${pris.length ? `<ul class="pris">${pris.map(t => `<li>${icone('check')}${echap(t)}</li>`).join('')}</ul>` : ''}
          <div class="champ"><label for="f-note">Une sauce ? Sans oignons ? <small>(si vous voulez)</small></label><input class="saisie" id="f-note" name="note" maxlength="160" autocomplete="off" value="${echap(choix.note)}" placeholder="Ex. sauce blanche, sans tomates"></div>
          <div class="combien"><span id="combien">Combien ?</span><div class="quantite" role="group" aria-labelledby="combien">
            <button type="button" data-qte="-1" aria-label="Un de moins">−</button><output name="qte" aria-live="polite">${choix.qte}</output><button type="button" data-qte="1" aria-label="Un de plus">+</button>
          </div></div>`,
        pied: `<button class="btn btn-plein btn-ajout" type="submit"><span>Ajouter à ma commande</span><span class="prix" data-fiche-total></span></button>`,
      };
    },
  };

  function rendreFiche() {
    const p = ficheProduit, q = QUESTIONS[etape](p), l = questions(p, true), premiere = questions(p)[0] === etape;
    ficheForm.innerHTML = `
      <div class="fiche-plat">
        <div class="fiche-haut">
          ${premiere ? '<span></span>' : `<button class="fiche-retour" type="button" data-etape-retour>${icone('retour')}Retour</button>`}
          <button class="rond" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
        </div>
        ${photoPlat(p, '(min-width: 700px) 320px, 45vw')}
        <h2 id="fiche-titre">${echap(p.nom)}</h2>
        <div class="avance" aria-hidden="true"><span style="width:${Math.round((l.indexOf(etape) + 1) / l.length * 100)}%"></span></div>
      </div>
      <div class="fiche-corps"><h3 class="question" tabindex="-1">${q.titre}</h3>${q.corps}</div>
      ${q.pied ? `<div class="fiche-pied">${q.pied}</div>` : ''}`;
    majFiche();
  }

  function majFiche() {
    const total = $('[data-fiche-total]', ficheForm), reste = $('[data-reste]', ficheForm);
    if (total) {
      total.textContent = euros(prixUnitaire(ficheProduit, choix.formule || 'seul', choix.gratine) * choix.qte);
      $('output', ficheForm).textContent = choix.qte;
      $('[data-qte="-1"]', ficheForm).disabled = choix.qte <= 1;
    }
    if (reste) { const n = ficheProduit.choix - choix.viandes.length; reste.textContent = n > 0 ? `Encore ${n} viande${n > 1 ? 's' : ''}` : 'C’est tout bon'; }
  }

  ficheForm.addEventListener('click', e => {
    if (e.target.closest('[data-fermer-fiche]')) return fermerDialog(fiche);
    if (e.target.closest('[data-etape-retour]')) return allerEtape(-1);
    if (e.target.closest('[data-etape-suite]')) return allerEtape(1);
    const q = e.target.closest('[data-qte]');
    if (q) { choix.qte = Math.min(20, Math.max(1, choix.qte + Number(q.dataset.qte))); return majFiche(); }
    const r = e.target.closest('[data-reponse]');
    if (!r || ficheForm.dataset.attend) return;
    const { reponse: nom, valeur } = r.dataset;
    let fini = true;
    if (nom === 'viande') {
      const n = ficheProduit.choix;
      if (n === 1) choix.viandes = [valeur];
      else if (choix.viandes.includes(valeur)) choix.viandes = choix.viandes.filter(v => v !== valeur);
      else choix.viandes = [...choix.viandes, valeur].slice(-n);
      fini = choix.viandes.length === n;
    } else if (nom === 'gratine') choix.gratine = valeur === 'oui';
    else choix[nom] = valeur;
    if (nom === 'formule') { choix.menuVoulu = false; if (valeur === 'seul') choix.boisson = ''; }
    /* La réponse s'allume un court instant, puis la question suivante arrive */
    $$('[data-reponse]', ficheForm).forEach(b => b.setAttribute('aria-pressed', String(nom === 'viande' ? choix.viandes.includes(b.dataset.valeur) : b === r)));
    majFiche();
    if (!fini) return;
    ficheForm.dataset.attend = '1';
    setTimeout(() => { delete ficheForm.dataset.attend; if (fiche.open) allerEtape(1); }, 240);
  });
  ficheForm.addEventListener('input', e => {
    if (e.target.name === 'note') choix.note = e.target.value.trim();
    if (e.target.name === 'viandes' && e.target.value.trim()) verifierChamp(e.target, true);
  });

  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    const msg = document.getElementById(champ.getAttribute('aria-describedby'));
    if (valide) champ.removeAttribute('aria-invalid'); else champ.setAttribute('aria-invalid', 'true');
    if (msg) msg.hidden = valide;
    return valide;
  }

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    if (etape === 'viandes') {
      const champ = $('#f-viandes');
      if (!champ) return;
      const texte = champ.value.trim();
      if (!verifierChamp(champ, texte.length > 1)) return champ.focus();
      choix.viandes = [texte];
      return allerEtape(1);
    }
    if (etape !== 'fin') return;
    ajouterAuPanier(ficheProduit.id, { ...choix, formule: choix.formule || 'seul', gratine: !!choix.gratine, viandes: choix.viandes.join(', ') });
    fermerDialog(fiche);
    annoncerAjout(ficheProduit, choix.qte);
  });

  /* ---------- Fenêtres ---------- */
  let dernierFocus = null;
  function ouvrirDialog(d) {
    dernierFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.classList.add('verrou');
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) document.body.classList.remove('verrou');
      if (dernierFocus && document.contains(dernierFocus)) dernierFocus.focus({ preventScroll: true });
    });
    d.addEventListener('click', e => { if (e.target === d) fermerDialog(d); });
  });

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  const debutVisite = Date.now();

  const cleLigne = (id, o) => [id, o.formule, o.boisson, o.base, o.viandes, o.gratine ? 'g' : '', o.note].join('|');
  function ajouterAuPanier(id, o) {
    const k = cleLigne(id, o);
    const existante = panier.find(l => l.k === k);
    if (existante) existante.qte = Math.min(20, existante.qte + o.qte);
    else panier.push({ k, id, formule: o.formule, boisson: o.boisson, base: o.base, viandes: o.viandes, gratine: !!o.gratine, note: o.note, qte: o.qte });
    ecran = 'plats';
    suivre('ajout-panier');
    sauver();
  }
  const prixLigne = l => prixUnitaire(parId[l.id], l.formule, l.gratine) * l.qte;
  const totalPanier = () => arrondi(panier.reduce((s, l) => s + prixLigne(l), 0));
  const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);

  function sauver() { ecrire(CLE_PANIER, panier); majCompteurs(); rendrePanier(); rendreReprise(); }

  let nbAvant = nbArticles();
  function majCompteurs() {
    const n = nbArticles();
    $$('[data-compteur]').forEach(el => {
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    $$('[data-total]').forEach(el => { el.textContent = euros(totalPanier()); });
    $$('[data-nb-articles]').forEach(el => { el.textContent = `${n} plat${n > 1 ? 's' : ''}`; });
    const barre = $('[data-barre]'), bouton = $('.barre-panier');
    if (n > nbAvant) { bouton.classList.remove('saut'); void bouton.offsetWidth; bouton.classList.add('saut'); }
    nbAvant = n;
    barre.classList.toggle('pleine', n > 0);
  }

  function detailLigne(l) {
    const d = [];
    if (l.formule === 'menu') d.push(`Menu${l.boisson ? ' · ' + l.boisson : ''}`);
    if (l.base) d.push('Base : ' + l.base);
    if (l.viandes) d.push((l.viandes.includes(',') ? 'Viandes : ' : 'Viande : ') + l.viandes);
    if (l.gratine) d.push('Gratiné');
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  /* ---------- Ma commande : un écran pour vérifier, un écran pour le prénom et l'heure ---------- */
  const client = lire('touareg.client.v1', {});
  const reponses = { nom: client.nom || '', plusTard: false, heure: '' };
  let ecran = 'plats';                          // 'plats' · 'client' · 'envoyee'

  function rendrePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (!panier.length && ecran !== 'envoyee') ecran = 'plats';
    $('[data-panier-retour]').hidden = ecran !== 'client';
    if (ecran === 'envoyee') return rendreEnvoyee(corps, pied);
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><img src="assets/img/plats/kebab-420.webp" width="420" height="223" alt="" loading="lazy"><strong>Rien pour l’instant</strong><p>Touchez un plat, il arrive ici.</p><a class="btn" href="#carte" data-toute-la-carte data-fermer-panier>Voir tous les plats</a></div>`;
      pied.innerHTML = '';
      return;
    }
    const total = `<div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>`;
    if (ecran === 'client') return rendreClient(corps, pied, total);
    corps.innerHTML = `
      <ul class="lignes">${panier.map((l, i) => {
        const p = parId[l.id];
        return `<li class="ligne">
          <span class="ligne-img">${detour(detourPlat(p), { alt: '', sizes: '84px' })}</span>
          <div><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
          <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
          <div class="ligne-actions">
            <div class="quantite petite" role="group" aria-label="Combien de ${echap(p.nom)}">
              <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="Un de moins">−</button>
              <output>${l.qte}</output>
              <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Un de plus">+</button>
            </div>
            <button class="lien-discret" type="button" data-ligne-suppr="${i}" aria-label="Enlever ${echap(p.nom)}">Enlever</button>
          </div>
        </li>`;
      }).join('')}</ul>
      ${suggestions()}`;
    const gain = economie() > 0 ? `<p class="economie">${icone('check')}Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : '';
    /* APERÇU : tant que le gérant n'a pas signé, pas de commande en ligne, seulement par téléphone
       (sauf avec ?essai dans l'adresse, pour la démonstration au gérant) */
    pied.innerHTML = apercu
      ? `${total}<p class="apercu-panier">Ce site est un aperçu. Pour commander, appelez le restaurant.</p>
        <a class="btn btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Appeler le ${R.telephone}</a>`
      : `${total}${gain}<button class="btn btn-plein" type="button" data-continuer>Continuer</button>`;
  }

  function rendreClient(corps, pied, total) {
    const s = statut(), options = creneauxRetrait();
    /* « Dès que possible » d'abord ; fermé, il ne reste qu'une heure à choisir */
    const vite = options.differe ? '' : options[0];
    const heures = options.differe ? options : options.slice(1);
    if (!heures.length) reponses.plusTard = false;
    const plusTard = !vite || reponses.plusTard;
    if (!heures.includes(reponses.heure)) reponses.heure = heures[0] || '';
    corps.innerHTML = `<form class="commande" data-commande novalidate>
      <div class="champ"><label for="c-nom">Votre prénom ?</label><input class="saisie saisie-grande" id="c-nom" name="nom" autocomplete="given-name" required maxlength="40" value="${echap(reponses.nom)}" enterkeyhint="done" aria-describedby="err-nom"><p class="erreur" id="err-nom" hidden>Écrivez votre prénom.</p></div>
      <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
      <fieldset class="champ"><legend>Vous venez quand ?</legend>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'C’est trop tard pour ce soir.' : 'C’est fermé pour l’instant.'} Choisissez une heure pour la suite.</p>` : `<div class="quand">
          <label class="option"><input type="radio" name="quand" value="vite"${plusTard ? '' : ' checked'}><span><b>Le plus vite possible</b><small>${echap(vite.replace(/^.*\((.*)\)$/, '$1'))}</small></span></label>
          ${heures.length ? `<label class="option"><input type="radio" name="quand" value="tard"${plusTard ? ' checked' : ''}><span><b>Plus tard</b><small>je choisis l’heure</small></span></label>` : ''}
        </div>`}
        <div data-heure${plusTard ? '' : ' hidden'}><label class="sr" for="c-retrait">Heure</label><select class="saisie saisie-grande" id="c-retrait" name="retrait">${heures.map(o => `<option${o === reponses.heure ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select></div>
      </fieldset>
      <p class="ou">C’est à venir chercher au <b>${R.adresse}</b>. Vous payez sur place.</p>
      <p class="erreur" id="err-envoi" role="alert" hidden></p>
    </form>`;
    pied.innerHTML = `${total}
      <button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer sur WhatsApp</button>
      <p class="petit-texte">Pas de WhatsApp ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>`;
  }

  function rendreEnvoyee(corps, pied) {
    corps.innerHTML = `<div class="envoye">
        <strong>Il reste un geste</strong>
        <p>WhatsApp s’ouvre, votre commande est déjà écrite. Touchez ce bouton dans WhatsApp :</p>
        <span class="envoye-icone" role="img" aria-label="Bouton vert Envoyer de WhatsApp, avec un avion en papier">${icone('envoi')}</span>
        <p>Rien ne s’ouvre ? Appelez le <a href="tel:${R.telephoneIntl}"><b>${R.telephone}</b></a>.</p>
      </div>`;
    pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est envoyé</button>
      <button class="lien-discret" type="button" data-retour style="justify-self:center">Revenir à ma commande</button>`;
  }

  function changerEcran(e) {
    ecran = e;
    rendrePanier();
    $('[data-panier-corps]').scrollTop = 0;
    $('#panier-titre').focus({ preventScroll: true });
  }
  function ouvrirPanier() {
    if (ecran === 'client') ecran = 'plats';
    rendrePanier();
    ouvrirDialog(panierDlg);
    $('[data-panier-corps]').scrollTop = 0;
  }

  /* Suggestions selon ce qu'il manque à la commande : boisson, dessert */
  const SUGGESTIONS = { boisson: ['coca', 'lipton', 'pepsi'], dessert: ['tiramisu', 'tarte-daim'] };
  function suggestions() {
    const rayons = new Set(panier.map(l => parId[l.id].cat));
    const type = !rayons.has('boissons') && !panier.some(l => l.formule === 'menu') ? 'boisson' : !rayons.has('desserts') ? 'dessert' : '';
    const liste = type ? SUGGESTIONS[type].filter(id => parId[id]) : [];
    if (!liste.length) return '';
    return `<div class="suggestions"><h3>${type === 'boisson' ? 'Une boisson avec ça ?' : 'Un petit dessert ?'}</h3><div class="suggestions-liste">${liste.map(id => {
      const p = parId[id];
      return `<button class="suggestion" type="button" data-suggestion="${id}">
        ${detour(detourPlat(p), { alt: '', sizes: '48px' })}<span><span class="sr">Ajouter </span>${echap(p.nom)}</span><b class="prix">${euros(prixDe(p))}</b>${signePlus()}</button>`;
    }).join('')}</div></div>`;
  }

  /* Économie par rapport à Uber Eats : seulement quand le site affiche les prix comptoir (diviseurPrix > 1) */
  const economie = () => (R.diviseurPrix || 1) > 1
    ? arrondi(panier.reduce((s, l) => s + (((l.formule === 'menu' ? parId[l.id].menu : parId[l.id].prix) || 0) + (l.gratine ? parId[l.id].gratine || 0 : 0)) * l.qte, 0) - totalPanier())
    : 0;

  /* ---------- « Comme la dernière fois » : la dernière commande envoyée, à recommander en un geste ---------- */
  const CLE_DERNIERE = 'touareg.derniere-commande.v1';
  const derniereCommande = () => {
    const d = lire(CLE_DERNIERE, null);
    if (!d || !Array.isArray(d.lignes)) return null;
    const lignes = d.lignes.filter(l => parId[l.id] && l.qte > 0);
    return lignes.length ? { date: d.date, lignes } : null;
  };
  function blocReprise(ou) {
    const d = derniereCommande();
    if (!d) return '';
    const total = arrondi(d.lignes.reduce((s, l) => s + prixLigne(l), 0));
    const noms = d.lignes.map(l => `${l.qte} × ${parId[l.id].nom}${l.formule === 'menu' ? ' (menu)' : ''}`);
    const resume = noms.slice(0, 2).join(', ') + (noms.length > 2 ? ` et ${noms.length - 2} autre${noms.length > 3 ? 's' : ''}` : '');
    return `<div class="reprise reprise-${ou}">
      <span class="reprise-img">${detour(detourPlat(parId[d.lignes[0].id]), { alt: '', sizes: '64px' })}</span>
      <div class="reprise-texte"><b>La même chose que la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
      <button class="btn btn-faim reprise-btn" type="button" data-recommander>Oui, la même chose</button>
    </div>`;
  }
  function rendreReprise() {
    const zone = $('[data-reprise]');
    if (!zone) return;
    const html = panier.length ? '' : blocReprise('carte');
    zone.innerHTML = html;
    zone.hidden = !html;
  }
  function recommander() {
    const d = derniereCommande();
    if (!d) return;
    d.lignes.forEach(l => ajouterAuPanier(l.id, { formule: l.formule, boisson: l.boisson || '', base: l.base || '', viandes: l.viandes || '', gratine: !!l.gratine, note: l.note || '', qte: l.qte }));
    suivre('recommander');
    if (panierDlg.open) changerEcran('plats'); else ouvrirPanier();
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-recommander]')) recommander(); });

  function messageWhatsApp(f) {
    const lignes = panier.map(l => {
      const p = parId[l.id];
      const d = detailLigne(l);
      return `• ${l.qte} × ${p.nom} — ${euros(prixLigne(l))}${d.length ? '\n   ' + d.join('\n   ') : ''}`;
    });
    return [
      'Bonjour Le Touareg, je souhaite commander à emporter :',
      '',
      ...lignes,
      '',
      `Total : ${euros(totalPanier())}`,
      `Retrait : ${f.retrait}`,
      `Prénom : ${f.nom}`,
      '',
      'Paiement au comptoir. Merci !',
    ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  panierDlg.addEventListener('click', e => {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte += Number(q.dataset.delta);
      if (l.qte <= 0) panier.splice(i, 1);
      return sauver();
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) { const p = parId[sug.dataset.suggestion]; ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 }); return annoncerAjout(p, 1); }
    const s = e.target.closest('[data-ligne-suppr]');
    if (s) { panier.splice(Number(s.dataset.ligneSuppr), 1); return sauver(); }
    if (e.target.closest('[data-fermer-panier]')) return fermerDialog(panierDlg);
    if (e.target.closest('[data-continuer]')) return changerEcran('client');
    if (e.target.closest('[data-panier-retour]') || e.target.closest('[data-retour]')) return changerEcran('plats');
    if (e.target.closest('[data-vider]')) { panier = []; ecran = 'plats'; sauver(); fermerDialog(panierDlg); return toast('Merci, à tout de suite !'); }
    if (e.target.closest('[data-envoyer]')) envoyer();
  });

  function envoyer() {
    const form = $('[data-commande]', panierDlg), errEnvoi = $('#err-envoi', panierDlg);
    const refuser = texte => { errEnvoi.textContent = texte; errEnvoi.hidden = false; };
    errEnvoi.hidden = true;
    const nom = form.nom.value.trim().replace(/\s+/g, ' ');
    if (!verifierChamp(form.nom, /^[\p{L}][\p{L}' -]{1,39}$/u.test(nom))) return form.nom.focus();
    // Anti-robot : le champ piège doit rester vide, et personne ne commande moins de 3 s après être arrivé sur le site
    if (form.site.value || Date.now() - debutVisite < 3000) return refuser('Encore une seconde, puis touchez à nouveau « Envoyer ».');
    // Une commande par minute au maximum
    const attente = Math.ceil((60000 - (Date.now() - Number(lire('touareg.dernier-envoi.v1', 0)))) / 1000);
    if (attente > 0) return refuser(`Une commande vient de partir. Attendez ${attente} s pour en envoyer une autre, ou appelez-nous.`);
    const options = creneauxRetrait();
    const retrait = options.differe || reponses.plusTard ? form.retrait.value : options[0];
    ecrire('touareg.dernier-envoi.v1', Date.now());
    window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp({ nom, retrait }))}`, '_blank', 'noopener');
    suivre('commande-whatsapp');
    ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, formule, boisson, base, viandes, gratine, note, qte }) => ({ id, formule, boisson, base, viandes, gratine, note, qte })) });
    changerEcran('envoyee');
  }

  panierDlg.addEventListener('submit', e => e.preventDefault());
  panierDlg.addEventListener('input', e => {
    if (e.target.name === 'nom') {
      reponses.nom = e.target.value;
      if (e.target.value.trim().length >= 2) verifierChamp(e.target, true);
      ecrire('touareg.client.v1', { nom: reponses.nom });
    }
    if (e.target.name === 'quand') { reponses.plusTard = e.target.value === 'tard'; $('[data-heure]', panierDlg).hidden = !reponses.plusTard; }
    if (e.target.name === 'retrait') reponses.heure = e.target.value;
  });

  /* ---------- Petit message : « C'est ajouté ! » ---------- */
  let minuteurToast;
  function toast(html) {
    const t = $('[data-toast]');
    /* Une fenêtre ouverte passe devant tout le reste : le message se pose dedans */
    (panierDlg.open ? panierDlg : document.body).appendChild(t);
    t.innerHTML = html;
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), 2600);
  }
  function annoncerAjout(p, qte) {
    toast(`${detour(detourPlat(p), { alt: '', lazy: false, sizes: '56px' })}<span><b class="main">C’est ajouté !</b>${qte > 1 ? qte + ' × ' : ''}${echap(p.nom)}</span>`);
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    const r = e.target.closest('[data-rayon], [data-aller-rayon]');
    if (r) { e.preventDefault(); return allerRayon(r.dataset.rayon || r.dataset.allerRayon); }
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); return ouvrirPanier(); }
  });

  /* ---------- Démarrage ---------- */
  rendreAffiche();
  rendreRayons();
  rendreCarte();
  rendrePalmares();
  rendreHoraires();
  majStatut();
  majCompteurs();
  rendrePanier();
  rendreReprise();
  brancherCarte();
  /* Suivi des contacts : appel, itinéraire, livraison */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) suivre('appel');
    else if (a.href.includes('ubereats.com')) suivre('uber-eats');
    else if (a.href.includes('google.com/maps')) suivre(a.dataset.suivi || 'itineraire');
  });
  setInterval(majStatut, 60 * 1000);

  /* Pour les tests */
  window.__touareg = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();
